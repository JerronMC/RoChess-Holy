-- RoChess 5.0: run this once in Supabase > SQL Editor
create table if not exists saves(user_id uuid primary key references auth.users on delete cascade, username text, data jsonb not null default '{}', updated_at timestamptz default now());
create table if not exists ranks(user_id uuid primary key references auth.users on delete cascade, name text, elo int default 800, av text, updated_at timestamptz default now());
create table if not exists codes(id text primary key, data jsonb not null default '{}');
alter table saves enable row level security;
alter table ranks enable row level security;
alter table codes enable row level security;
drop policy if exists "own save" on saves;
create policy "own save" on saves for all using (auth.uid()=user_id) with check (auth.uid()=user_id);
drop policy if exists "ranks read" on ranks;
create policy "ranks read" on ranks for select using (true);
drop policy if exists "ranks insert" on ranks;
create policy "ranks insert" on ranks for insert with check (auth.uid()=user_id);
drop policy if exists "ranks update" on ranks;
create policy "ranks update" on ranks for update using (auth.uid()=user_id);
drop policy if exists "codes read" on codes;
create policy "codes read" on codes for select using (true);
-- only the account named "Jerron" can write codes (its login email is u_6a6572726f6e@rochess.app)
drop policy if exists "codes admin" on codes;
create policy "codes admin" on codes for all using ((auth.jwt()->>'email')='u_6a6572726f6e@rochess.app') with check ((auth.jwt()->>'email')='u_6a6572726f6e@rochess.app');
