"use client";
import { useState } from "react";

export default function BuyButton({ label, className = "btn primary" }: { label: string; className?: string }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  async function buy() {
    setBusy(true);
    setErr("");
    const r = await fetch("/api/checkout", { method: "POST" }).catch(() => null);
    const j = await r?.json().catch(() => ({}));
    if (j?.url) window.location.href = j.url;
    else {
      setErr(j?.error || "Checkout did not open. Try again in a minute.");
      setBusy(false);
    }
  }
  return (
    <span className="buy">
      <button className={className} onClick={buy} disabled={busy}>{busy ? "Opening checkout…" : label}</button>
      {err && <span className="buy-err" role="alert">{err}</span>}
    </span>
  );
}
