create extension if not exists pgcrypto;

create table if not exists public.ontology_history (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  project_name text not null default 'miraeasset-ai-ready',
  source_text text not null,
  model text,
  task_name text,
  entity_count integer not null default 0,
  relation_count integer not null default 0,
  work_summary jsonb not null default '{}'::jsonb,
  entities jsonb not null default '[]'::jsonb,
  relations jsonb not null default '[]'::jsonb,
  attributes jsonb not null default '[]'::jsonb,
  validation jsonb not null default '{}'::jsonb,
  turtle_text text,
  result_json jsonb not null
);

create index if not exists ontology_history_project_created_idx
  on public.ontology_history (project_name, created_at desc);

alter table public.ontology_history enable row level security;

comment on table public.ontology_history is
  'CJ AI-Ready Studio ontology analysis history. Accessed only by server-side service role in MVP.';
