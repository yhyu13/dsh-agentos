"""Black-box check of the installed DSH Web conversation, without an LLM."""

import argparse
import hashlib
import json
import os
from pathlib import Path
import re
import struct
from time import monotonic
from urllib.parse import urlsplit
from uuid import uuid4

from playwright.sync_api import expect, sync_playwright


GOAL = 'Fix the duplicate transaction IDs in the CSV exporter. Keep the columns unchanged. Do not push.'
RESULT = re.compile(r'^(?:IDLE|BLOCKED|AWAITING APPROVAL|ACCEPTED|RUNNING|CHECKING|Current task status|STOPPED|VERIFIED)\b')
OFFER_CODE = re.compile(r'/agentos-approve ([0-9a-f]{12})')
VERIFIED = 'VERIFIED \u00b7 AgentOS local fixture (no model)'
OWNER_PENDING = 'AWAITING APPROVAL \u00b7 Native owner decision'
NO_FIXTURE_TOOLS = 'Visible fixture tools: 0'
OWNER_STATUS = '\n'.join((OWNER_PENDING + '; no fixture has started.', NO_FIXTURE_TOOLS))
OWNER_DENIED = 'BLOCKED \u00b7 Native owner approval denied or unavailable. No fixture started.'
OWNER_EXPIRED = 'EXPIRED \u00b7 Native owner approval expired. No fixture started.'
LEGACY_BLOCKED = 'BLOCKED: only the native owner approval can authorize this fixture. No task started.'
ADMISSION_VERIFIED = 'VERIFIED \u00b7 Native approval to local request sink (no provider)'
TERMINALS = {
    'timeout': ('EXPIRED', 'execution deadline exceeded', [1, 'aborted'], 2),
    'verifier-failure': ('BLOCKED', 'protected verifier did not produce a valid passing receipt', [1, 1], 2),
    'native-refusal': ('BLOCKED', 'native dispatch refused', [1], 0),
}


def main():
    cli = argparse.ArgumentParser()
    variants = cli.add_mutually_exclusive_group()
    variants.add_argument('--bad-expectation', action='store_true')
    variants.add_argument('--active-stop', action='store_true')
    variants.add_argument('--terminal', choices=TERMINALS)
    variants.add_argument('--native-approval', action='store_true')
    variants.add_argument('--approval-admission', action='store_true')
    flags = cli.parse_args()
    screenshot = os.environ.get('AGENTOS_DSH_WEB_SCREENSHOT')
    if flags.terminal and not screenshot:
        cli.error('--terminal requires AGENTOS_DSH_WEB_SCREENSHOT')
    approval_mode = 'approval-admission' if flags.approval_admission else 'native-approval' if flags.native_approval else None
    if approval_mode:
        fixture_temp = os.environ.get('AGENTOS_DSH_WEB_FIXTURE_TEMP')
        decision = os.environ.get('AGENTOS_DSH_WEB_NATIVE_DECISION')
        if not screenshot or not fixture_temp or not Path(fixture_temp).is_dir():
            cli.error(f'--{approval_mode} requires an evidence screenshot and the isolated host temp directory')
        if decision not in ('allow', 'deny', 'expire'):
            cli.error(f'--{approval_mode} requires AGENTOS_DSH_WEB_NATIVE_DECISION=allow, deny, or expire')
    url = os.environ['AGENTOS_DSH_BROWSER_URL']
    parsed = urlsplit(url)
    assert parsed.scheme == 'http' and parsed.hostname == '127.0.0.1' and parsed.port
    origin = f'http://127.0.0.1:{parsed.port}'
    requests = set()
    rpc_ids = set()
    command_ids = set()
    session = None
    detail = {'origin': origin, 'noModel': True}
    command_url = origin + '/api/commands/execute'
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch()
        context = browser.new_context(viewport={'width': 1440, 'height': 1080}, service_workers='block')
        context.route('**/*', lambda route: route.continue_()
                      if urlsplit(route.request.url).netloc == parsed.netloc else route.abort())
        context.route_web_socket(lambda target: urlsplit(target).netloc != parsed.netloc, lambda socket: socket.close())
        page = context.new_page()
        page.set_default_timeout(3_000)
        page.on('request', lambda request: requests.add(urlsplit(request.url).netloc))
        page.on('websocket', lambda socket: requests.add(urlsplit(socket.url).netloc))
        page.goto(url)
        editor = page.locator('[contenteditable="true"][role="textbox"], [contenteditable="true"].tiptap').first
        expect(editor).to_be_visible(timeout=15_000)

        def command_result(request, reply, ok):
            nonlocal session
            args = request['payload']['args']
            name = args['line'].split()[0]
            rpc_id = request['rpcId']
            assert (ok and reply['type'] == 'server-response' and reply['rpcId'] == rpc_id
                    and rpc_id not in rpc_ids and reply['result']['ok'] is True), f'Missing fresh native reply: {name}'
            rpc_ids.add(rpc_id)
            agent_id = args['agentId']
            assert agent_id and (session is None or session == agent_id), f'Composer changed session: {name}'
            session = agent_id
            execution = reply['result']['value']
            command_id = execution['commandId']
            assert command_id and command_id not in command_ids, f'Stale command completion: {name}'
            command_ids.add(command_id)
            return execution['result'], command_id

        def line(command, evidence=None, *, timeout=3_000, polling=False, require_visible=True):
            name, _, args = command.partition(' ')
            prior = {' '.join(text.split()) for text in page.get_by_text(RESULT).filter(visible=True).all_inner_texts()}

            def submitted(response):
                request = response.request
                if response.url != command_url or request.method != 'POST':
                    return False
                return request.post_data_json['payload']['args']['line'] == command

            expect(editor).to_be_editable(timeout=timeout)
            editor.click()
            editor.press('Control+a')
            editor.press('Backspace')
            # Lexical's trigger tracking acts on ordinary keyboard input.
            editor.press_sequentially(name)
            option = page.get_by_role('option').filter(has_text=name.lstrip('/')).first
            expect(option).to_be_visible(timeout=timeout)
            with page.expect_response(submitted, timeout=timeout) as pending:
                option.click()
                if args:
                    page.keyboard.insert_text(args)
                    editor.press('Enter')
            response = pending.value
            result, command_id = command_result(response.request.post_data_json, response.json(), response.ok)
            text = result['text']
            if evidence:
                assert evidence in text, f'Native reply for {name} did not contain {evidence}'
            normalized = ' '.join(text.split())
            fresh = normalized not in prior
            if not fresh:
                # Repeated status text may keep polling, but is not evidence of a transition.
                assert polling, f'Old visible result: {name}'
            elif require_visible:
                try:
                    expect(page.get_by_text(text, exact=True).filter(visible=True)).to_be_visible(timeout=timeout)
                except AssertionError:
                    if flags.approval_admission and command == '/agentos-status':
                        raise AssertionError(f'Missing fresh visible native status ({command_id}): {text!r}') from None
                    raise AssertionError(f'Missing fresh visible native result: {name} ({text.split()[0]})') from None
            return text, result['kind'], fresh, command_id

        def poll_status(target, seconds, required=None, *, settling='STOPPED', intermediate=('RUNNING', 'CHECKING'),
                        require_visible=True):
            deadline = monotonic() + seconds
            while monotonic() < deadline:
                remaining = max(1, int((deadline - monotonic()) * 1_000))
                text, _, fresh, command_id = line('/agentos-status', timeout=min(3_000, remaining), polling=True,
                                                  require_visible=require_visible)
                if flags.terminal:
                    assert 'VERIFIED' not in text, 'Unexpected VERIFIED verdict in terminal scenario'
                if text.startswith(target):
                    if required is None or required in text.splitlines():
                        assert fresh and monotonic() < deadline, f'No fresh {target} within {seconds} seconds'
                        return text, command_id
                    assert settling in text and 'VERIFIED' not in text, 'Unexpected status while waiting for terminal evidence'
                else:
                    assert text.startswith(intermediate), f'Unexpected task phase: {text.split()[0]}'
                page.wait_for_timeout(100)
            raise AssertionError(f'No fresh {target} within {seconds} seconds')

        def capture(label=None):
            if not screenshot:
                return
            output = Path(screenshot)
            if label:
                output = output.with_name(f'{output.stem}-{label}{output.suffix}')
            assert output.parent.is_dir()
            assert not page.get_by_text(OFFER_CODE).filter(visible=True).count(), 'Offer code still visible in evidence'
            png = page.screenshot(full_page=True, **({} if label else {'path': str(output)}))
            width, height = struct.unpack('>II', png[16:24])
            assert width == 1440 and height >= 1080 and len(png) >= 20_000
            if label:
                with output.open('xb') as stream:
                    stream.write(png)
            evidence = {'path': str(output), 'width': width, 'height': height, 'bytes': len(png)}
            if not label:
                detail['screenshot'] = evidence
            return evidence

        if approval_mode:
            zero_admission = ['Native request gates allowed: 0', 'Local sink entries: 0'] if flags.approval_admission else []
            admission_allow = flags.approval_admission and decision == 'allow'
            expected_pending = '\n'.join([OWNER_STATUS, *zero_admission])
            question = ('Allow the AgentOS local request-admission probe?' if flags.approval_admission
                        else 'Allow the AgentOS local CSV fixture?')

            def fixture_dirs():
                return {p.name for p in Path(fixture_temp).glob('dsh-v1-fixture-*')}

            def pending_command(command):
                if editor.is_visible() and editor.is_editable():
                    text, kind, _, command_id = line(command, polling=True)
                    return text, kind, command_id, 'composer'
                # The stock DSH question displaces the editor. Check the same
                # owner's ordinary command endpoint, not the question channel.
                assert session is not None
                request = {'type': 'client-request', 'rpcId': str(uuid4()), 'method': 'commands/execute',
                           'payload': {'args': {'agentId': session, 'line': command, 'submittedAttachments': []}}}
                response = page.request.post(command_url, data=request, headers={'Origin': origin},
                                             timeout=3_000, max_redirects=0)
                result, command_id = command_result(request, response.json(), response.ok)
                return result['text'], result['kind'], command_id, 'authenticated same-browser RPC (composer replaced)'

            assert not fixture_dirs(), 'Native approval requires a fresh host temp directory'
            line('/agentos-status', 'IDLE \u00b7 No AgentOS task')
            delegate = f'/agentos-delegate {GOAL}'
            if decision == 'expire':
                delegate_requests = []
                answer_rpc_requests = 0

                def observe_request(request):
                    nonlocal answer_rpc_requests
                    if request.method != 'POST':
                        return
                    if request.url == command_url and request.post_data_json['payload']['args']['line'] == delegate:
                        delegate_requests.append(monotonic())
                    elif request.url == origin + '/api/userQuestions/answer':
                        answer_rpc_requests += 1

                page.on('request', observe_request)
            offer, kind, _, delegate_id = line(delegate, OWNER_PENDING, require_visible=False)
            assert kind == 'success' and offer.splitlines() == [OWNER_PENDING, 'No fixture has started.', NO_FIXTURE_TOOLS,
                                                                *zero_admission], offer
            assert not OFFER_CODE.search(offer)
            card = page.locator('[data-question-key]').filter(
                has=page.get_by_role('heading', name=question, exact=True))
            try:
                expect(card).to_be_visible(timeout=8_000)
            except AssertionError:
                observed, _, _, route = pending_command('/agentos-status')
                capture('missing-question')
                raise AssertionError(f'Native question did not appear; status via {route}: {observed}') from None
            if flags.approval_admission:
                expect(card.get_by_text('Admit one synthetic text request to an in-process sink. '
                                        'No external provider, network, spend or fixture writes.', exact=True)).to_be_visible()
            for label in ('Approve once', 'Deny'):
                expect(card.get_by_role('radio', name=label, exact=True)).to_be_visible()
            ack_visible = page.get_by_text(offer, exact=True).filter(visible=True).count() > 0
            pending, kind, status_before_id, status_route = pending_command('/agentos-status')
            assert kind == 'success' and pending == expected_pending and not fixture_dirs(), pending
            detail.update(id='DSH-W06' if flags.approval_admission else 'DSH-W05', pendingChecks=[status_before_id])
            if decision == 'expire':
                for label in ('Approve once', 'Deny'):
                    expect(card.get_by_role('radio', name=label, exact=True)).to_have_attribute('aria-checked', 'false')
                expect(card.get_by_role('textbox')).to_have_value('')
                expect(card.get_by_role('button', name='Submit', exact=True)).to_be_disabled()
                question_screenshot = capture('question')
                # Wait on the unmodified card; never select, submit or dismiss it.
                try:
                    expect(page.locator('[data-question-key]').filter(visible=True)).to_have_count(0, timeout=8_000)
                except AssertionError:
                    capture('question-still-open')
                    observed, _, _, route = pending_command('/agentos-status')
                    raise AssertionError(f'Unanswered native question did not close within 8 seconds of waiting; '
                                         f'fresh status via {route}: {observed}') from None
                assert len(delegate_requests) == 1, 'Expected one browser delegate request'
                closed_after_ms = round((monotonic() - delegate_requests[0]) * 1000)
                # The browser can observe the outgoing request slightly after host receipt.
                assert closed_after_ms >= 5_750, f'Native question disappeared before the 6-second host deadline: {closed_after_ms}ms'
                expect(editor).to_be_editable()
                receipt, kind, _, receipt_id = line('/agentos-status', OWNER_EXPIRED)
                assert kind == 'error', receipt
                option_name = 'Unanswered'
            else:
                blocked, kind, blocked_id, approve_route = pending_command('/agentos-approve no-offer')
                assert kind == 'error' and blocked == LEGACY_BLOCKED, blocked
                still_pending, kind, status_after_id, _ = pending_command('/agentos-status')
                assert kind == 'success' and still_pending == expected_pending and not fixture_dirs(), still_pending
                detail['pendingChecks'].append(status_after_id)
                option_name = 'Approve once' if decision == 'allow' else 'Deny'
                option = card.get_by_role('radio', name=option_name, exact=True)
                option.click()
                expect(option).to_have_attribute('aria-checked', 'true')
                question_screenshot = capture('question')
                card.get_by_role('button', name='Submit', exact=True).click()
                expect(card).not_to_be_visible(timeout=8_000)
                try:
                    receipt, receipt_id = poll_status('Current task status', 15,
                                                      intermediate=('RUNNING', 'CHECKING', OWNER_PENDING),
                                                      require_visible=not admission_allow)
                except AssertionError:
                    if flags.approval_admission:
                        capture('missing-terminal')
                    raise
            rows = receipt.splitlines()
            after = fixture_dirs()
            if admission_allow:
                assert rows == ['Current task status', ADMISSION_VERIFIED, 'Native request gates allowed: 1',
                                'Local sink entries: 1', 'Local sink output cap: 64',
                                'Native fixture handler entries: 0'], receipt
                assert not after, 'Approval admission created a native fixture directory'
                exits, entries = [], 0
                detail.update(nativeRequestGatesAllowed=1, localSinkEntries=1, localSinkOutputCap=64)
            elif decision == 'allow':
                assert rows[1] == VERIFIED and 'Protected verifier exits: 1 \u2192 0' in rows, receipt
                assert 'Native fixture handler entries: 2' in rows and len(after) == 1, receipt
                assert "-const strategy = 'none';" in rows and "+const strategy = 'transaction_id';" in rows
                exits, entries = [1, 0], 2
            else:
                verdict = OWNER_EXPIRED if decision == 'expire' else OWNER_DENIED
                assert rows == ['Current task status', verdict, 'Native fixture handler entries: 0', NO_FIXTURE_TOOLS,
                                *zero_admission], receipt
                assert not after, f'{decision} created a native fixture directory'
                exits, entries = [], 0
                if flags.approval_admission:
                    detail.update(nativeRequestGatesAllowed=0, localSinkEntries=0)
            if admission_allow:
                # The completed native turn makes the stock command transcript visible.
                row = page.locator('[data-variant="others"]').filter(has=page.get_by_text('agentos-status', exact=True))
                row = row.filter(has=page.get_by_text(receipt, exact=True))
                row.get_by_text(receipt, exact=True).click()
                receipt_view = row.locator('pre')
                expect(receipt_view).to_be_visible()
                assert receipt_view.inner_text() == receipt
            else:
                receipt_view = page.get_by_text(receipt, exact=True).filter(visible=True)
            # Playwright considers the transient error toast visible even at opacity 0.
            assert receipt_view.evaluate('''node => new Promise(resolve => {
                const deadline = performance.now() + 1000;
                const check = () => {
                    let opacity = 1;
                    for (let current = node; current; current = current.parentElement) {
                        opacity *= Number(getComputedStyle(current).opacity);
                    }
                    if (node.isConnected && opacity >= 0.9) resolve(true);
                    else if (performance.now() >= deadline) resolve(false);
                    else requestAnimationFrame(check);
                };
                requestAnimationFrame(check);
            })'''), 'Terminal receipt did not become opaque for screenshot'
            receipt_screenshot = capture('receipt')
            if decision == 'expire':
                blocked, kind, _, blocked_id = line('/agentos-approve no-offer', LEGACY_BLOCKED)
                assert kind == 'error' and blocked == LEGACY_BLOCKED, blocked
                approve_route = 'composer (after expiry)'
                # Require an independently rendered copy rather than the first toast.
                expect(receipt_view).to_have_count(0, timeout=10_000)
                repeated, kind, _, repeated_id = line('/agentos-status', OWNER_EXPIRED)
                assert kind == 'error' and repeated == receipt, 'Replayed approval changed the expiry receipt'
                expect(page.locator('[data-question-key]').filter(visible=True)).to_have_count(0)
                assert not fixture_dirs(), 'Replayed approval created a native fixture directory'
                assert answer_rpc_requests == 0, 'An answer RPC was submitted for the unanswered native question'
                detail.update(verdict='EXPIRED', terminalReason='Native owner approval expired',
                              questionClosedAfterMs=closed_after_ms, questionActionableAfterExpiry=False,
                              questionAnswerRpcRequests=answer_rpc_requests, repeatedStatusCommandId=repeated_id)
            assert requests <= {parsed.netloc}, f'Unexpected origins: {requests - {parsed.netloc}}'
            browser.close()
            print(json.dumps({'status': 'PASS', 'scenario': approval_mode, **detail,
                              'decision': option_name, 'agentId': session, 'delegateCommandId': delegate_id,
                              'delegateAck': offer, 'delegateAckVisible': ack_visible,
                              'pendingStatus': pending,
                              'statusRoute': status_route, 'legacyApprovalResult': blocked, 'legacyCommandId': blocked_id,
                              'legacyRoute': approve_route, 'terminalReceipt': receipt, 'terminalCommandId': receipt_id,
                              'verifierExits': exits, 'handlerEntries': entries, 'fixtureDirsBefore': 0,
                              'fixtureDirsAfter': len(after), 'questionScreenshot': question_screenshot,
                              'receiptScreenshot': receipt_screenshot}))
            return

        line('/agentos-status', 'IDLE · No AgentOS task')
        line('/agentos-delegate export and push', 'only the fixed local scope')
        line('/agentos-approve no-offer', 'missing a pending scope offer')
        offer, _, _, _ = line(f'/agentos-delegate {GOAL}', 'AWAITING APPROVAL \u00b7 AgentOS local fixture')
        code = OFFER_CODE.search(offer)[1]
        limit = 4 if flags.terminal == 'timeout' else 60
        assert 'No network or push' in offer and f'Run limit: {limit} seconds.' in offer and '/agentos-stop' in offer
        line('/agentos-approve wrong-code', 'mismatched scope-offer code')
        accepted, kind, _, approval_id = line(f'/agentos-approve {code}', 'ACCEPTED \u00b7 AgentOS local fixture')
        assert kind == 'success' and accepted.startswith('ACCEPTED') and 'VERIFIED' not in accepted
        detail.update(approval='ACCEPTED', approvalCommandId=approval_id)
        if flags.active_stop:
            _, checking_id = poll_status('CHECKING', 5)
            stopped, _, _, stop_id = line('/agentos-stop', 'STOPPED')
            assert stopped.startswith('STOPPED') and 'VERIFIED' not in stopped
            status, status_id = poll_status('Current task status', 5, 'Post-stop probe: STOPPED')
            denied, kind, _, replay_id = line(f'/agentos-approve {code}', 'BLOCKED:')
            assert kind == 'error' and denied.startswith('BLOCKED:')
            repeated, _, _, replay_status_id = line('/agentos-status', 'Current task status')
            task = re.search(r'Task: ([0-9a-f-]{36})', status)[1]
            for receipt in (status, repeated):
                assert 'STOPPED' in receipt and 'VERIFIED' not in receipt and f'Task: {task}' in receipt
                assert re.search(r'^Protected verifier exits: 1 \u2192 aborted$', receipt, re.MULTILINE)
                assert re.search(r'^Native fixture handler entries: 2$', receipt, re.MULTILINE)
                assert 'Post-stop probe: STOPPED' in receipt
            assert status == repeated, 'Replayed approval changed the stopped receipt'
            capture()
            evidence_id = 'DSH-W03'
            detail.update(task=task, observedPhase='CHECKING', verdict='STOPPED', attempt='aborted', handlerEntries=2,
                          postStopProbe='STOPPED', replayDenied=True, checkingCommandId=checking_id,
                          stopCommandId=stop_id, statusCommandId=status_id, replayCommandId=replay_id,
                          replayStatusCommandId=replay_status_id)
        elif flags.terminal:
            verdict, reason, exits, entries = TERMINALS[flags.terminal]
            exit_line = 'Protected verifier exits: ' + ' \u2192 '.join(map(str, exits))
            settling = 'Admitted work still settling: check'
            status, status_id = poll_status('Current task status', 15, exit_line, settling=settling)
            # The same text must be rendered twice, not matched against the first toast.
            expect(page.get_by_text(status, exact=True)).not_to_be_visible(timeout=10_000)
            repeated, kind, _, repeated_id = line('/agentos-status', 'Current task status')
            assert kind == 'error' and status == repeated, 'Fresh status changed the terminal receipt'
            rows = status.splitlines()
            assert rows[:2] == ['Current task status', f'{verdict} \u00b7 AgentOS local fixture (no model)'], status
            task = re.fullmatch(r'Task: ([0-9a-f-]{36}) \u00b7 Contract: v1-exporter-1', rows[2])[1]
            fields = {
                'Protected verifier exits:': exit_line,
                'Native fixture handler entries:': f'Native fixture handler entries: {entries}',
                'Terminal reason:': f'Terminal reason: {reason}',
            }
            if flags.terminal == 'native-refusal':
                denial = 'V1 test guard refused candidate edit'
                fields['Native denial:'] = f'Native denial: {denial}'
                detail['nativeDenial'] = denial
            if flags.terminal == 'verifier-failure':
                # Independent output oracle: the wrong key drops distinct IDs B and M4.
                header = 'transaction_id,date,amount\n'
                wrong_csv = [header + 'A,2026-12-01,8.00\n', header + 'K9,2027-01-09,71.20\nQ2,2027-01-03,0.25\n']
                output = (json.dumps(wrong_csv, separators=(',', ':')) + '\n').encode('utf-8')
                digest = hashlib.sha256(output).hexdigest()
                fields['Verifier output SHA-256:'] = f'Verifier output SHA-256: {digest}'
                assert "+const strategy = 'date_amount';" in rows
                detail['verifierOutputSha256'] = digest
            for prefix, expected in fields.items():
                assert [row for row in rows if row.startswith(prefix)] == [expected], f'Missing exact receipt line: {expected}\n{status}'
            assert settling not in status and 'VERIFIED' not in status
            expect(page.get_by_text(VERIFIED, exact=False).filter(visible=True)).to_have_count(0)
            capture()
            evidence_id = 'DSH-W04'
            detail.update(scenario=flags.terminal, agentId=session, task=task, verdict=verdict, terminalReason=reason,
                          verifierExits=exits, handlerEntries=entries, statusCommandId=status_id,
                          repeatedStatusCommandId=repeated_id, terminalReceipt=status)
        else:
            delivery, delivery_id = poll_status('Current task status', 15)
            assert VERIFIED in delivery and 'Contract: v1-exporter-1' in delivery
            assert 'Protected verifier exits: 1 \u2192 0' in delivery
            assert "-const strategy = 'none';" in delivery and "+const strategy = 'transaction_id';" in delivery
            task = re.search(r'Task: ([0-9a-f-]{36})', delivery)[1]
            candidate = re.search(r'Candidate SHA-256: ([0-9a-f]{64})', delivery)[1]
            verifier = re.search(r'Verifier SHA-256: ([0-9a-f]{64})', delivery)[1]
            if flags.bad_expectation:
                expect(page.get_by_text('Protected verifier exits: 0 \u2192 0', exact=False)).to_be_visible(timeout=1_200)
                raise AssertionError('DSH-N01: incorrect verifier exits unexpectedly appeared')
            expect(page.get_by_text('mismatched scope-offer code', exact=False)).not_to_be_visible(timeout=5_000)
            capture()
            line(f'/agentos-delegate {GOAL}', 'a scope decision already exists')
            status, _, _, status_id = line('/agentos-status', 'Current task status')
            completed, _, _, stop_id = line('/agentos-stop', VERIFIED)
            assert status == delivery and completed == status.partition('\n')[2], 'Status or stop rewrote verification'
            evidence_id = 'DSH-W02'
            detail.update(task=task, verdict='VERIFIED', verifierExits=[1, 0], candidateSha256=candidate,
                          verifierSha256=verifier, deliveryCommandId=delivery_id, statusCommandId=status_id,
                          stopCommandId=stop_id)
        assert requests <= {parsed.netloc}, f'Unexpected origins: {requests - {parsed.netloc}}'
        browser.close()
    print(json.dumps({'id': evidence_id, 'status': 'PASS', 'detail': detail,
                      'evidence': 'Installed native DSH Web composer and correlated host command RPCs'}))


if __name__ == '__main__':
    main()
