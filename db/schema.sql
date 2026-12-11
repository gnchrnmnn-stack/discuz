-- The tables this app needs. Apply with: npm run db:setup
-- Safe to run again: it only creates what is missing.

create table if not exists images (
  id uuid primary key default gen_random_uuid(),
  data bytea not null, -- the picture itself
  content_type text not null,
  author_id text not null,
  created_at timestamptz not null default now()
);

create table if not exists topics (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  image_id uuid references images (id),
  author_id text not null,
  author_name text not null,
  created_at timestamptz not null default now()
);

create table if not exists comments (
  id uuid primary key default gen_random_uuid(),
  topic_id uuid not null references topics (id) on delete cascade,
  body text not null default '',
  image_id uuid references images (id),
  author_id text not null,
  author_name text not null,
  created_at timestamptz not null default now()
);

create index if not exists topics_created_at_idx on topics (created_at desc);
create index if not exists comments_topic_id_idx on comments (topic_id, created_at);
