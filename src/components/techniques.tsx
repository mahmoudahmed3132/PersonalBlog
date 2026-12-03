import { techniqueName, techniqueUrl } from "@/lib/attack";

/** ATT&CK technique chips linking to the MITRE page. */
export function TechniqueList({ ids }: { ids: readonly string[] }) {
  if (!ids.length) return null;
  return (
    <ul className="flex flex-wrap gap-2" aria-label="MITRE ATT&CK techniques">
      {ids.map((id) => (
        <li key={id}>
          <a href={techniqueUrl(id)} className="technique" title={`${id} on MITRE ATT&CK`}>
            <span className="technique-id">{id}</span>
            <span>{techniqueName(id).split(": ").pop()}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
