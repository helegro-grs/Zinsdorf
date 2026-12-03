-- =====================================================================
-- Zinsdorf – Datenbank einrichten (Supabase)
-- Einmal komplett im Supabase-Dashboard unter "SQL Editor" ausführen.
-- VORHER unten bei "LEHRKRAFT" die eigene E-Mail-Adresse eintragen!
-- =====================================================================

create extension if not exists pgcrypto with schema extensions;

-- ---------- Tabellen -------------------------------------------------
create table if not exists public.teachers (
  email text primary key
);

create table if not exists public.settings (
  key   text primary key,
  value text not null
);

create table if not exists public.students (
  id         uuid primary key default gen_random_uuid(),
  nickname   text not null unique,
  code_hash  text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.items (
  id       text primary key,
  name     text not null,
  price    int  not null check (price >= 0),
  kind     text not null check (kind in ('gebaeude','deko','ausruestung','belohnung')),
  requires text references public.items(id),
  sort     int  not null default 0,
  hint     text
);

create table if not exists public.results (
  id          bigint generated always as identity primary key,
  student_id  uuid not null references public.students(id) on delete cascade,
  chapter     int  not null check (chapter between 1 and 9),
  right_count int  not null check (right_count between 0 and 6),
  coins       int  not null check (coins between 0 and 80),
  created_at  timestamptz not null default now()
);

create table if not exists public.purchases (
  id         bigint generated always as identity primary key,
  student_id uuid not null references public.students(id) on delete cascade,
  item_id    text not null references public.items(id),
  price      int  not null,
  redeemed   boolean not null default false,
  created_at timestamptz not null default now()
);

-- ---------- Startdaten ------------------------------------------------
-- LEHRKRAFT: hier die E-Mail-Adresse eintragen, mit der du dich anmeldest
insert into public.teachers(email) values ('DEINE-EMAIL@BEISPIEL.DE')
  on conflict do nothing;

insert into public.settings(key, value) values
  ('klassenziel', '3000'),
  ('ziel_name',   'Marktplatz')
  on conflict (key) do nothing;

insert into public.items(id, name, price, kind, requires, sort, hint) values
  ('zelt',       'Zelt',                      30, 'gebaeude', null,         1, 'Dein erstes Zuhause'),
  ('holzhuette', 'Holzhütte',                 80, 'gebaeude', 'zelt',       2, 'Erst wenn du ein Zelt hast'),
  ('steinhaus',  'Steinhaus',                150, 'gebaeude', 'holzhuette', 3, 'Erst wenn du eine Holzhütte hast'),
  ('villa',      'Villa',                    160, 'gebaeude', 'steinhaus',  4, 'Erst wenn du ein Steinhaus hast'),
  ('bank',       'Bank',                     200, 'gebaeude', 'steinhaus',  5, 'Deine eigene Zinsbank – erst mit Steinhaus'),
  ('schloss',    'Märchenschloss',           250, 'gebaeude', 'steinhaus',  6, 'Der Traum jedes Sparfuchses – erst mit Steinhaus'),
  ('garten',     'Garten',                    40, 'deko',     null,         7, null),
  ('brunnen',    'Brunnen',                   40, 'deko',     null,         8, null),
  ('tierstall',  'Tierstall',                 60, 'deko',     null,         9, null),
  ('zaun',       'Zaun',                      25, 'deko',     null,        10, null),
  ('laterne',    'Laterne',                   20, 'deko',     null,        11, null),
  ('goldschild', 'Goldenes Namensschild',    60, 'ausruestung', null,     20, 'Dein Schild glänzt in Gold'),
  ('rucksack',   'Rucksack',                  25, 'ausruestung', null,     21, 'Für unterwegs'),
  ('rechner',    'Taschenrechner',            30, 'ausruestung', null,     22, 'Das Werkzeug jedes Zinsprofis'),
  ('geldsack',   'Geldsack',                  40, 'ausruestung', null,     23, null),
  ('pokal',      'Pokal',                     90, 'ausruestung', null,     24, null),
  ('truhe',      'Schatztruhe',              120, 'ausruestung', null,     25, null),
  ('joker',      'Hausaufgaben-Joker',        60, 'belohnung', null,       30, 'Eine Hausaufgabe auslassen'),
  ('platzwahl',  'Freie Platzwahl (1 Woche)', 40, 'belohnung', null,       31, null),
  ('musik',      'Musik in der Arbeitsphase', 30, 'belohnung', null,       32, 'Mit Kopfhörern, eine Stunde lang'),
  ('tauschen',   'Aufgabe tauschen',          50, 'belohnung', null,       33, 'Eine Buchaufgabe gegen eine andere tauschen'),
  ('tipp',       'Tipp in der Klassenarbeit',100, 'belohnung', null,       34, 'Ein Hinweis zu einer Aufgabe')
  on conflict (id) do nothing;

-- ---------- Zugriffsschutz (Row Level Security) -----------------------
alter table public.teachers  enable row level security;
alter table public.settings  enable row level security;
alter table public.students  enable row level security;
alter table public.items     enable row level security;
alter table public.results   enable row level security;
alter table public.purchases enable row level security;

create or replace function public.is_teacher() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from teachers
                 where lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')));
$$;

-- Lehrkraft darf alles; Schüler greifen nur über die Funktionen unten zu.
do $$
declare t text;
begin
  foreach t in array array['teachers','settings','students','items','results','purchases'] loop
    execute format('drop policy if exists lehrkraft on public.%I', t);
    execute format('create policy lehrkraft on public.%I for all to authenticated using (public.is_teacher()) with check (public.is_teacher())', t);
  end loop;
end $$;

-- Preisliste und Einstellungen sind öffentlich lesbar (keine personenbezogenen Daten)
drop policy if exists lesen on public.items;
create policy lesen on public.items for select to anon, authenticated using (true);
drop policy if exists lesen on public.settings;
create policy lesen on public.settings for select to anon, authenticated using (true);

-- ---------- interne Hilfsfunktionen ----------------------------------
create or replace function public._student(nick text, code text) returns uuid
language plpgsql stable security definer set search_path = public, extensions as $$
declare sid uuid;
begin
  select id into sid from students
   where lower(nickname) = lower(trim(nick))
     and code_hash = crypt(upper(trim(code)), code_hash);
  if sid is null then
    raise exception 'Nickname oder Zugangscode ist falsch.';
  end if;
  return sid;
end $$;

create or replace function public._status(sid uuid) returns json
language sql stable security definer set search_path = public as $$
  with best as (
    select chapter, max(coins) as coins, max(right_count) as right_count
      from results where student_id = sid group by chapter
  ), spent as (
    select coalesce(sum(price), 0) as s from purchases where student_id = sid
  )
  select json_build_object(
    'nickname', (select nickname from students where id = sid),
    'earned',   (select coalesce(sum(coins), 0) from best),
    'spent',    (select s from spent),
    'balance',  (select coalesce(sum(coins), 0) from best) - (select s from spent),
    'best',     coalesce((select json_object_agg(chapter, json_build_object('coins', coins, 'right', right_count)) from best), '{}'::json),
    'owned',    coalesce((select json_agg(item_id order by created_at) from purchases where student_id = sid), '[]'::json)
  );
$$;

-- ---------- Funktionen für die Schüler -------------------------------
create or replace function public.login(nick text, code text) returns json
language plpgsql security definer set search_path = public as $$
begin
  return _status(_student(nick, code));
end $$;

create or replace function public.submit_result(nick text, code text, chapter int, right_count int, coins int) returns json
language plpgsql security definer set search_path = public as $$
declare sid uuid := _student(nick, code);
begin
  if chapter not between 1 and 9 or right_count not between 0 and 6
     or coins < 0 or coins > right_count * 10 + (case when right_count = 6 then 20 else 0 end) then
    raise exception 'Ungültiges Ergebnis.';
  end if;
  insert into results(student_id, chapter, right_count, coins) values (sid, chapter, right_count, coins);
  return _status(sid);
end $$;

create or replace function public.buy(nick text, code text, item text) returns json
language plpgsql security definer set search_path = public as $$
declare sid uuid := _student(nick, code); it items; st json;
begin
  perform 1 from students where id = sid for update;   -- verhindert doppelte gleichzeitige Käufe
  select * into it from items where id = item;
  if it.id is null then raise exception 'Diesen Artikel gibt es nicht.'; end if;
  if it.kind <> 'belohnung' and exists (select 1 from purchases where student_id = sid and item_id = it.id) then
    raise exception 'Das hast du schon.';
  end if;
  if it.requires is not null and not exists (select 1 from purchases where student_id = sid and item_id = it.requires) then
    raise exception 'Dafür brauchst du zuerst: %', (select name from items where id = it.requires);
  end if;
  st := _status(sid);
  if (st ->> 'balance')::int < it.price then
    raise exception 'Dafür reichen deine Münzen noch nicht.';
  end if;
  insert into purchases(student_id, item_id, price) values (sid, it.id, it.price);
  return _status(sid);
end $$;

create or replace function public.village() returns json
language sql stable security definer set search_path = public as $$
  select json_build_object(
    'plots', coalesce((
      select json_agg(json_build_object(
               'nickname', s.nickname,
               'items', coalesce((select json_agg(distinct p.item_id) from purchases p
                                   join items i on i.id = p.item_id
                                  where p.student_id = s.id and i.kind <> 'belohnung'), '[]'::json))
             order by s.nickname)
        from students s), '[]'::json),
    'class_earned', coalesce((
      select sum(b.coins) from (select max(coins) as coins from results group by student_id, chapter) b), 0),
    'goal',      (select value::int from settings where key = 'klassenziel'),
    'goal_name', (select value from settings where key = 'ziel_name')
  );
$$;

-- ---------- Funktionen für die Lehrkraft -----------------------------
create or replace function public.admin_create_student(nick text, code text) returns void
language plpgsql security definer set search_path = public, extensions as $$
begin
  if not is_teacher() then raise exception 'Nur für Lehrkräfte.'; end if;
  insert into students(nickname, code_hash) values (trim(nick), crypt(upper(trim(code)), gen_salt('bf')))
  on conflict (nickname) do update set code_hash = excluded.code_hash;
end $$;

create or replace function public.admin_overview() returns json
language plpgsql stable security definer set search_path = public as $$
begin
  if not is_teacher() then raise exception 'Nur für Lehrkräfte.'; end if;
  return coalesce((select json_agg(_status(id)::jsonb || jsonb_build_object('id', id) order by nickname) from students), '[]'::json);
end $$;

-- ---------- Rechte -----------------------------------------------------
-- Tabellenrechte (neue Supabase-Projekte vergeben sie nicht mehr automatisch).
-- Was tatsächlich erlaubt ist, regeln die Zugriffsregeln (Row Level Security) oben.
grant usage on schema public to anon, authenticated;
grant select on public.items, public.settings to anon, authenticated;
grant select, insert, update, delete on public.teachers, public.settings, public.students, public.items, public.results, public.purchases to authenticated;
revoke all on function public._student(text, text) from public, anon, authenticated;
revoke all on function public._status(uuid)        from public, anon, authenticated;
revoke all on function public.login(text, text), public.submit_result(text, text, int, int, int),
               public.buy(text, text, text), public.village(),
               public.admin_create_student(text, text), public.admin_overview() from public;
grant execute on function public.login(text, text), public.submit_result(text, text, int, int, int),
                 public.buy(text, text, text), public.village() to anon, authenticated;
grant execute on function public.admin_create_student(text, text), public.admin_overview() to authenticated;
