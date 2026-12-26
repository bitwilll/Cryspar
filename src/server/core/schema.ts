import "server-only";

/**
 * The database, as an ordered list of migrations. Never edit one that has
 * shipped: add another at the end.
 *
 * Privacy, by design:
 * - Letters are read and written only by the person who wrote them. No admin
 *   query selects a letter's title or body.
 * - Sessions, sign-in ceremonies, recovery codes and invitations are stored
 *   as hashes, so a copy of the database does not let anyone in.
 * - Deleting an account deletes everything that belongs to it.
 */
export const MIGRATIONS: readonly string[] = [
  /* 1: accounts, plans, letters, messages and the admin portal */ `
create table app_meta (
  key text primary key,
  value text not null
);
insert into app_meta (key, value)
  values ('salt', gen_random_uuid()::text || gen_random_uuid()::text);

create table users (
  id uuid primary key default gen_random_uuid(),
  handle text not null unique,
  reference text not null unique,
  name text not null,
  email text not null,
  role text not null default 'member' check (role in ('member', 'admin', 'owner')),
  stage text not null default 'exploring'
    check (stage in ('exploring', 'consultation', 'agreement', 'member')),
  onboarding_step int not null default 0,
  onboarded_at timestamptz,
  created_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now()
);
create index users_created on users (created_at desc);

create table passkeys (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users (id) on delete cascade,
  credential_id text not null unique,
  public_key text not null,
  counter double precision not null,
  transports jsonb not null default '[]',
  synced boolean not null default false,
  label text not null,
  created_at timestamptz not null default now(),
  last_used_at timestamptz not null default now()
);
create index passkeys_user on passkeys (user_id);

-- Removing a passkey ends every session that was opened with it.
create table sessions (
  id uuid primary key default gen_random_uuid(),
  token_hash text not null unique,
  user_id uuid not null references users (id) on delete cascade,
  passkey_id uuid references passkeys (id) on delete cascade,
  kind text not null check (kind in ('full', 'recovery')),
  agent text not null default '',
  created_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  verified_at timestamptz not null default now(),
  expires_at timestamptz not null
);
create index sessions_user on sessions (user_id);

-- One passkey prompt, from the moment it is offered to the moment it is answered.
create table ceremonies (
  token_hash text primary key,
  purpose text not null,
  challenge text not null,
  user_id uuid references users (id) on delete cascade,
  payload jsonb not null default '{}',
  expires_at timestamptz not null
);

create table recovery_codes (
  user_id uuid primary key references users (id) on delete cascade,
  code_hash text not null unique,
  created_at timestamptz not null default now(),
  saved_at timestamptz
);

create table plans (
  user_id uuid primary key references users (id) on delete cascade,
  answers jsonb not null default '{}',
  wishes text not null default '',
  legacy jsonb not null default '{}',
  updated_at timestamptz not null default now()
);

create table people (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users (id) on delete cascade,
  name text not null,
  role text not null,
  relationship text not null default '',
  email text not null default '',
  phone text not null default '',
  knows boolean not null default false,
  is_first boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index people_user on people (user_id);

create table letters (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users (id) on delete cascade,
  addressed text not null,
  to_name text not null default '',
  title text not null default '',
  body text not null default '',
  sealed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index letters_user on letters (user_id, updated_at desc);

create table milestones (
  user_id uuid not null references users (id) on delete cascade,
  key text not null,
  state text not null check (state in ('todo', 'underway', 'done')),
  note text not null default '',
  updated_at timestamptz not null default now(),
  primary key (user_id, key)
);

create table documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users (id) on delete cascade,
  name text not null,
  held_by text not null default '',
  state text not null,
  note text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index documents_user on documents (user_id);

create table messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users (id) on delete cascade,
  sender text not null check (sender in ('member', 'team')),
  author text not null default '',
  body text not null,
  sent_at timestamptz not null default now(),
  read_at timestamptz
);
create index messages_thread on messages (user_id, sent_at);

create table consultations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users (id) on delete cascade,
  name text not null,
  email text not null,
  phone text not null default '',
  country text not null default '',
  interest text not null default '',
  message text not null default '',
  state text not null default 'new',
  note text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index consultations_created on consultations (created_at desc);

create table voices (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users (id) on delete cascade,
  quote text not null,
  display_name text not null,
  connection text not null,
  state text not null default 'submitted'
    check (state in ('submitted', 'published', 'declined', 'withdrawn')),
  consent text not null,
  consented_at timestamptz not null default now(),
  published_at timestamptz
);
create index voices_state on voices (state, consented_at desc);

create table invites (
  id uuid primary key default gen_random_uuid(),
  token_hash text not null unique,
  role text not null check (role in ('admin', 'owner')),
  label text not null default '',
  created_by uuid references users (id) on delete set null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  used_at timestamptz
);

-- What the team did, for the team. Holds names of admins, never of members.
create table audit (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  actor text not null,
  action text not null,
  member_reference text not null default '',
  detail text not null default ''
);

create table rate_limits (
  key text not null,
  window_start timestamptz not null,
  count int not null,
  primary key (key, window_start)
);
`,
  /* 2: who did it, by a reference that cannot be changed; and the length of a letter, so a list never reads one */ `
alter table audit add column actor_reference text not null default '';

alter table letters add column words int not null default 0;
update letters set words = coalesce(array_length(regexp_split_to_array(btrim(body, E' \\t\\n\\r'), '\\s+'), 1), 0)
  where btrim(body, E' \\t\\n\\r') <> '';
`,
  /* 3: rows are for the site's own role, which owns the tables. Another one finds none without a policy, even
   * where it may read the table: Neon's Data API, which answers over the web, comes with such roles.
   * Repeat this in every migration that adds a table; a test looks for tables without it. */ `
alter table schema_migrations enable row level security;
alter table app_meta enable row level security;
alter table users enable row level security;
alter table passkeys enable row level security;
alter table sessions enable row level security;
alter table ceremonies enable row level security;
alter table recovery_codes enable row level security;
alter table plans enable row level security;
alter table people enable row level security;
alter table letters enable row level security;
alter table milestones enable row level security;
alter table documents enable row level security;
alter table messages enable row level security;
alter table consultations enable row level security;
alter table voices enable row level security;
alter table invites enable row level security;
alter table audit enable row level security;
alter table rate_limits enable row level security;
`,
];
