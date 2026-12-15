"""Validate the on-disk Spec 003 snapshot (not an A1 test)."""

import argparse
from html.parser import HTMLParser
import json
from pathlib import Path
import re
from urllib.parse import unquote, urlsplit


ROOT = Path(__file__).resolve().parent


class Ledger(HTMLParser):
    def __init__(self):
        super().__init__()
        self.rows = []
        self.status = None
        self.read_id = False
        self.links = []
        self.on_gate = False
        self.gate = ""

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "tr":
            self.status = attrs.get("data-status")
        if tag == "a" and "href" in attrs:
            self.links.append(attrs["href"])
        if tag == "strong" and attrs.get("id") == "gate":
            self.on_gate = True
        if tag == "th" and self.status and attrs.get("scope") == "row":
            self.read_id = True

    def handle_endtag(self, tag):
        if tag == "th":
            self.read_id = False
        if tag == "tr":
            self.status = None
        if tag == "strong":
            self.on_gate = False

    def handle_data(self, text):
        if self.read_id:
            self.rows.append((text.strip(), self.status))
        if self.on_gate:
            self.gate += text


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--expect", default=8, type=int)
    args = parser.parse_args()
    contents = {}
    files = {"spec.md": "A1.5", "plan.md": "```mermaid", "tasks.md": "T08", "fixture.md": "exporter.ts",
             "council.md": "C01", "workbench.html": '<meta charset="utf-8">', "evidence.md": "A1.1",
             "dsh-test-agent-prompt.md": "DSH-W03",
             "../../HANDOFF.md": "003-native-delegation", "../../USER_MANUAL.md": "003-native-delegation",
             "../../TECHNICAL_MANUAL.md": "003-native-delegation"}
    for name, marker in files.items():
        path = ROOT / name
        raw = path.read_bytes()
        text = raw.decode("utf-8")
        assert marker in text, f"{name}: missing {marker}"
        contents[name] = text
        print(json.dumps({"id": "TEXT", "status": "pass", "detail": {"bytes": len(raw),
              "lines": len(text.splitlines()), "encoding": "UTF-8", "marker": marker}, "evidence": str(path)}))
    statuses = {"Done": "done", "Pending": "open", "In progress": "open", "Blocked": "blocked"}
    rows = [(task, statuses[status]) for task, status in re.findall(
        r"^\| (T\d+) \|[^\n]*\| (Done|Pending|In progress|Blocked) \|$", contents["tasks.md"], re.M)]
    ledger = Ledger()
    ledger.feed(contents["workbench.html"])
    assert len(rows) == args.expect, f"expected {args.expect} tasks, got {len(rows)}"
    assert ledger.rows == rows, f"different workbench snapshot: {ledger.rows} != {rows}"
    assert len(set(task for task, _ in rows)) == len(rows), "duplicate task ID"
    gates = re.findall(r"^\| V1 \| (A1\.[1-5]) \|[^|]*\| ([^|]*)\|", contents["evidence.md"], re.M)
    assert [gate for gate, _ in gates] == [f"A1.{n}" for n in range(1, 6)], "missing/duplicate A1 gate rows"
    passed = sum(state.strip() == "Pass" for _, state in gates)
    assert ledger.gate.strip() == f"{passed} / {len(gates)}", "A1 metric does not match evidence ledger"
    all_edges = []
    diagrams = re.findall(r"```mermaid\n(.*?)```", contents["plan.md"], re.S)
    assert diagrams, "missing Mermaid source"
    for diagram in diagrams:
        edges = re.findall(r"^[ \t]*(\w+)(?:\[[^\]\n]+\]|\{[^}\n]+\})?[ \t]*-->[ \t]*(?:\|[^|\n]+\|[ \t]*)?(\w+)", diagram, re.M)
        incoming = {node: set() for edge in edges for node in edge}
        for parent, child in edges:
            incoming[child].add(parent)
        assert len(edges) >= 8, "incomplete dependency diagram"
        while incoming:
            ready = {node for node, parents in incoming.items() if not parents}
            assert ready, "cycle in the Mermaid dependency diagram"
            incoming = {node: parents - ready for node, parents in incoming.items() if node not in ready}
        all_edges.append(edges)
    for name, text in contents.items():
        links = ledger.links if name.endswith(".html") else re.findall(r"\]\(([^)\s]+)\)", text)
        for link in links:
            parsed = urlsplit(link)
            if not parsed.scheme and parsed.path:
                assert ((ROOT / name).parent / unquote(parsed.path)).exists(), f"{name}: unresolved {link}"
    print(json.dumps({"id": "DOC-SYNC", "status": "pass", "detail": rows, "evidence": str(ROOT)}))
    print(json.dumps({"id": "DAG", "status": "pass", "detail": all_edges, "evidence": str(ROOT / "plan.md")}))


if __name__ == "__main__":
    main()
