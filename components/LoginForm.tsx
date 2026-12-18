"use client";
import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";

export default function LoginForm() {
  const [state, setState] = useState<"" | "busy" | "sent">("");
  const [err, setErr] = useState("");
  async function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("busy");
    setErr("");
    const email = String(new FormData(e.currentTarget).get("email"));
    const { error } = await supabaseBrowser().auth.signInWithOtp({ email, options: { emailRedirectTo: `${location.origin}/auth/callback` } });
    if (error) setErr(error.message);
    setState(error ? "" : "sent");
  }
  if (state === "sent") return <p className="ok">Check your inbox and open the link on this device.</p>;
  return (
    <form className="field" onSubmit={send}>
      <label htmlFor="email">The email you paid with</label>
      <div><input id="email" name="email" type="email" required autoComplete="email" placeholder="you@example.com" /><button className="btn solid big" disabled={state === "busy"}>{state === "busy" ? "Sending…" : "Send link"}</button></div>
      {err && <p className="bad" role="alert">{err}</p>}
    </form>
  );
}
