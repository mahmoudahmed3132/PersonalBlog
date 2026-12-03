/**
 * MITRE ATT&CK techniques referenced by posts (frontmatter `attack:`).
 * Names are the Enterprise matrix names; add an entry here when a post cites a new ID,
 * the build fails on unknown IDs so a typo can't ship as a dead link.
 */
export const TECHNIQUES: Record<string, string> = {
  "T1003.001": "OS Credential Dumping: LSASS Memory",
  "T1059.001": "Command and Scripting Interpreter: PowerShell",
  "T1059.004": "Command and Scripting Interpreter: Unix Shell",
};

const ID = /^T\d{4}(\.\d{3})?$/;

export function assertTechnique(id: string, file: string) {
  if (!ID.test(id) || !(id in TECHNIQUES)) {
    throw new Error(`Unknown ATT&CK technique "${id}" in ${file}. Add it to src/lib/attack.ts.`);
  }
  return id;
}

export function techniqueName(id: string) {
  return TECHNIQUES[id] ?? id;
}

/** T1059.001 → https://attack.mitre.org/techniques/T1059/001/ */
export function techniqueUrl(id: string) {
  return `https://attack.mitre.org/techniques/${id.replace(".", "/")}/`;
}
