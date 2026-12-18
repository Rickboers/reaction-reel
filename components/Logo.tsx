import { site } from "@/site.config";

// Swap this mark (and app/icon.svg) for your own.
export default function Logo() {
  return (
    <a href="/" className="logo" aria-label={site.name}>
      <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="10" fill="#16ad66" /><path d="M6 8h.01M14 8h.01" stroke="#04140b" strokeWidth="2.4" strokeLinecap="round" /><circle cx="10" cy="13" r="2.4" fill="#04140b" /></svg>
      <span>{site.name}</span>
    </a>
  );
}
