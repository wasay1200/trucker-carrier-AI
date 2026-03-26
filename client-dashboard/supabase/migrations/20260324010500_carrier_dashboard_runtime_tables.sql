create table if not exists public.carrier_tasks (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients(id) on delete cascade,
  carrier_account_id uuid not null references public.carrier_accounts(id) on delete cascade,
  carrier_load_id uuid null references public.carrier_loads(id) on delete set null,
  carrier_document_id uuid null references public.carrier_documents(id) on delete set null,
  carrier_rate_quote_id uuid null references public.carrier_rate_quotes(id) on delete set null,
  assigned_user_id uuid null references public.user_profiles(id) on delete set null,
  task_type text not null check (task_type in ('document', 'rate', 'load', 'fleet', 'general')),
  priority text not null default 'medium' check (priority in ('low', 'medium', 'high', 'critical')),
  status text not null default 'open' check (status in ('open', 'in_progress', 'blocked', 'done', 'dismissed')),
  badge_label text null,
  title text not null,
  detail text null,
  action_label text null,
  due_at timestamp with time zone null,
  completed_at timestamp with time zone null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamp with time zone not null default timezone('utc', now()),
  updated_at timestamp with time zone not null default timezone('utc', now())
);

create index if not exists carrier_tasks_account_status_idx
  on public.carrier_tasks (carrier_account_id, status, priority, due_at);

create index if not exists carrier_tasks_load_idx
  on public.carrier_tasks (carrier_load_id, created_at desc);

create index if not exists carrier_tasks_document_idx
  on public.carrier_tasks (carrier_document_id);

drop trigger if exists carrier_tasks_set_updated_at on public.carrier_tasks;
create trigger carrier_tasks_set_updated_at
before update on public.carrier_tasks
for each row execute function public.set_updated_at();

alter table public.carrier_tasks enable row level security;

drop policy if exists carrier_tasks_member_rw on public.carrier_tasks;
create policy carrier_tasks_member_rw
on public.carrier_tasks
for all
to public
using (is_client_member(client_id))
with check (is_client_member(client_id));

drop policy if exists demo_carrier_tasks_anon_select on public.carrier_tasks;
create policy demo_carrier_tasks_anon_select
on public.carrier_tasks
for select
to anon
using ((select private.is_demo_dashboard_client(carrier_tasks.client_id)));

create table if not exists public.carrier_load_messages (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients(id) on delete cascade,
  carrier_account_id uuid not null references public.carrier_accounts(id) on delete cascade,
  carrier_load_id uuid not null references public.carrier_loads(id) on delete cascade,
  created_by_user_id uuid null references public.user_profiles(id) on delete set null,
  role text not null check (role in ('system', 'operator', 'assistant')),
  actor_label text null,
  message_kind text not null default 'note' check (message_kind in ('status_update', 'operator_prompt', 'assistant_response', 'document_update', 'rate_update', 'note')),
  body text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamp with time zone not null default timezone('utc', now()),
  updated_at timestamp with time zone not null default timezone('utc', now())
);

create index if not exists carrier_load_messages_load_created_idx
  on public.carrier_load_messages (carrier_load_id, created_at asc);

create index if not exists carrier_load_messages_account_created_idx
  on public.carrier_load_messages (carrier_account_id, created_at desc);

drop trigger if exists carrier_load_messages_set_updated_at on public.carrier_load_messages;
create trigger carrier_load_messages_set_updated_at
before update on public.carrier_load_messages
for each row execute function public.set_updated_at();

alter table public.carrier_load_messages enable row level security;

drop policy if exists carrier_load_messages_member_rw on public.carrier_load_messages;
create policy carrier_load_messages_member_rw
on public.carrier_load_messages
for all
to public
using (is_client_member(client_id))
with check (is_client_member(client_id));

drop policy if exists demo_carrier_load_messages_anon_select on public.carrier_load_messages;
create policy demo_carrier_load_messages_anon_select
on public.carrier_load_messages
for select
to anon
using ((select private.is_demo_dashboard_client(carrier_load_messages.client_id)));

create table if not exists public.carrier_document_scans (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients(id) on delete cascade,
  carrier_account_id uuid not null references public.carrier_accounts(id) on delete cascade,
  carrier_document_id uuid not null references public.carrier_documents(id) on delete cascade,
  carrier_load_id uuid null references public.carrier_loads(id) on delete set null,
  upload_name text not null,
  file_url text null,
  mime_type text null,
  byte_size bigint null,
  scan_status text not null default 'queued' check (scan_status in ('queued', 'processing', 'verified', 'rejected', 'failed')),
  summary text null,
  confidence numeric null check (confidence is null or (confidence >= 0 and confidence <= 1)),
  completed_at timestamp with time zone null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamp with time zone not null default timezone('utc', now()),
  updated_at timestamp with time zone not null default timezone('utc', now())
);

create index if not exists carrier_document_scans_document_updated_idx
  on public.carrier_document_scans (carrier_document_id, updated_at desc);

create index if not exists carrier_document_scans_account_updated_idx
  on public.carrier_document_scans (carrier_account_id, updated_at desc);

create index if not exists carrier_document_scans_load_updated_idx
  on public.carrier_document_scans (carrier_load_id, updated_at desc);

drop trigger if exists carrier_document_scans_set_updated_at on public.carrier_document_scans;
create trigger carrier_document_scans_set_updated_at
before update on public.carrier_document_scans
for each row execute function public.set_updated_at();

alter table public.carrier_document_scans enable row level security;

drop policy if exists carrier_document_scans_member_rw on public.carrier_document_scans;
create policy carrier_document_scans_member_rw
on public.carrier_document_scans
for all
to public
using (is_client_member(client_id))
with check (is_client_member(client_id));

drop policy if exists demo_carrier_document_scans_anon_select on public.carrier_document_scans;
create policy demo_carrier_document_scans_anon_select
on public.carrier_document_scans
for select
to anon
using ((select private.is_demo_dashboard_client(carrier_document_scans.client_id)));
