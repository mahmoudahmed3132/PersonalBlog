"use client";

import { Check, Copy } from "lucide-react";
import { ComponentPropsWithoutRef, isValidElement, useRef, useState } from "react";

/** Friendly names for the query languages these posts use; anything else shows as written. */
const LANGUAGES: Record<string, string> = {
  logscale: "LogScale",
  cql: "LogScale",
  esql: "ES|QL",
  eql: "EQL",
  kql: "KQL",
  spl: "SPL",
  sigma: "Sigma",
  yaml: "YAML",
  yml: "YAML",
  json: "JSON",
  sh: "Shell",
  bash: "Bash",
  shell: "Shell",
  powershell: "PowerShell",
  ps1: "PowerShell",
  py: "Python",
  python: "Python",
  sql: "SQL",
  ts: "TypeScript",
  js: "JavaScript",
};

function languageOf(children: React.ReactNode) {
  if (!isValidElement<{ className?: string }>(children)) return null;
  const match = /language-([\w-]+)/.exec(children.props.className ?? "");
  if (!match) return null;
  return LANGUAGES[match[1].toLowerCase()] ?? match[1];
}

export function CodeBlock(props: ComponentPropsWithoutRef<"pre">) {
  const ref = useRef<HTMLPreElement>(null);
  const [copied, setCopied] = useState(false);
  const language = languageOf(props.children);

  async function copy() {
    const text = ref.current?.innerText ?? "";
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1400);
    } catch {
      // Clipboard can be blocked (insecure context, permissions); leave the text selectable.
    }
  }

  return (
    <div className="code-block">
      <div className="code-block-bar">
        <span>{language ?? "Code"}</span>
        <button
          type="button"
          onClick={copy}
          className="inline-flex items-center gap-1.5 px-2 py-1 transition-colors hover:text-foreground"
          aria-label={copied ? "Copied" : "Copy code"}
        >
          {copied ? <Check className="size-3.5" aria-hidden /> : <Copy className="size-3.5" aria-hidden />}
          <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
        </button>
      </div>
      <pre ref={ref} {...props} />
    </div>
  );
}
