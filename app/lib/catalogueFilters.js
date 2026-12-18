const DRAFT_PATTERN = /\b(testing|test\s*upload|dummy|lorem\s*ipsum|draft\s*only|sample\s*draft|asdf)\b/i;

export function isDraftOrFiller(...fields) {
  const combined = fields.filter(Boolean).join(" ").trim();
  if (!combined) return false;
  return DRAFT_PATTERN.test(combined);
}

export function standardizeProgrammeTitle(title = "") {
  return String(title)
    .replace(/\bB\.?\s*Des\b/gi, "B.Des")
    .replace(/\bM\.?\s*Des\b/gi, "M.Des")
    .replace(/\bB\.?\s*F\.?\s*Tech\b/gi, "B.F.Tech")
    .replace(/\bM\.?\s*F\.?\s*Tech\b/gi, "M.F.Tech")
    .replace(/\bM\.?\s*F\.?\s*M\b/gi, "MFM")
    .replace(/\bB\.?\s*Arch\b/gi, "B.Arch")
    .replace(/\s+/g, " ")
    .trim();
}

export function deduplicateByKey(items, keyFn) {
  const seen = new Set();
  const out = [];
  for (const item of items) {
    const key = keyFn(item);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }
  return out;
}

export function classifyPaperKind(title = "") {
  const t = String(title).toLowerCase();
  if (/\bmock\b/.test(t)) return "Mock";
  if (/\b(recalled|reconstruction|memory)\b/.test(t)) return "Reconstruction";
  return "Previous-year paper";
}
