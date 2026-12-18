-- Optional accounts for ReactionReel. Run this once in Supabase: SQL Editor > New query > paste > Run.

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  created_at timestamptz not null default now()
);

create table public.purchases (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles (id) on delete set null,
  email text not null,
  stripe_session_id text not null unique,
  amount integer,          -- in cents
  currency text,
  tier integer,
  created_at timestamptz not null default now()
);
create index on public.purchases (user_id);
create index on public.purchases (lower(email));

-- TODO: for keys that people can make and revoke themselves. Save a hash, never the key.
create table public.api_keys (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  key_hash text not null unique,
  created_at timestamptz not null default now(),
  revoked_at timestamptz
);
create index on public.api_keys (user_id);

-- Everyone who signs up gets a profile, and purchases they made earlier with that email.
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email) values (new.id, lower(new.email));
  update public.purchases set user_id = new.id where user_id is null and lower(email) = lower(new.email);
  return new;
end $$;
revoke execute on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- People can read their own rows and nothing else. Only the service role (the Stripe webhook) can write.
-- Keep "Confirm email" on in Supabase Auth: purchases are matched by email.
alter table public.profiles enable row level security;
alter table public.purchases enable row level security;
alter table public.api_keys enable row level security;

create policy "own profile" on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy "own purchases" on public.purchases for select to authenticated using (user_id = (select auth.uid()));
create policy "own api keys" on public.api_keys for select to authenticated using (user_id = (select auth.uid()));

revoke all on public.profiles, public.purchases, public.api_keys from anon, authenticated;
grant select on public.profiles, public.purchases, public.api_keys to authenticated;
grant all on public.profiles, public.purchases, public.api_keys to service_role;
