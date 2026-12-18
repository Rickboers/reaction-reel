import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { supabaseOn } from "@/lib/supabase/env";
import LoginForm from "@/components/LoginForm";

export const metadata: Metadata = { title: "Sign in" };

export default async function Login({ searchParams }: { searchParams: Promise<{ bad?: string }> }) {
  if (!supabaseOn) redirect("/unlock");
  const { bad } = await searchParams;
  return (
    <main className="signin">
      <h1>Get back to your clips</h1>
      <p className="muted">We email you a link that signs you in. No password to remember.</p>
      {bad && <p className="bad">That link has expired. Ask for a new one.</p>}
      <LoginForm />
      <p><a className="under" href="/unlock">Use my API key</a></p>
      <p className="dim">New here? <a className="under" href="/#pricing">Get every clip</a></p>
    </main>
  );
}
