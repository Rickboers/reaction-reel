// Accounts are optional. They switch on when both public values are set.
export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
export const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
export const supabaseOn = Boolean(supabaseUrl && supabaseAnonKey);
