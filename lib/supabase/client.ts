import { createBrowserClient } from "@supabase/ssr";
import { supabaseAnonKey, supabaseUrl } from "./env";

// For client components.
export const supabaseBrowser = () => createBrowserClient(supabaseUrl, supabaseAnonKey);
