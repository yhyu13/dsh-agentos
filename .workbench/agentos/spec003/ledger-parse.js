// Parse the Spec 003 ledger (markdown tables) into structured rows.
// This is the single source of truth for the workbench task list: no hard-coded rows.

export function parseTaskTable(markdown) {
  const rows = [];
  const re = /^\|\s*(T\d{2})\s*\|([^|]*)\|([^|]*)\|([^|]*)\|\s*([^|]*?)\s*\|\s*$/gm;
  let m;
  while ((m = re.exec(markdown))) {
    const raw = m[5].trim();
    const status = /^done$/i.test(raw) ? 'done'
      : /^in progress$/i.test(raw) ? 'open'
      : /^blocked$/i.test(raw) ? 'blocked'
      : 'open';
    rows.push({
      id: m[1].trim(),
      name: m[2].trim(),
      deps: m[3].trim(),
      evidence: m[4].trim(),
      status,
      rawStatus: raw,
    });
  }
  return rows;
}

export function summarize(rows) {
  return {
    total: rows.length,
    done: rows.filter(r => r.status === 'done').length,
    open: rows.filter(r => r.status === 'open').length,
    blocked: rows.filter(r => r.status === 'blocked').length,
  };
}
