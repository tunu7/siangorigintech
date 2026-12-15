-- Internal CRM: team, contacts, deals (pipeline), tasks and activity log.
-- Managed from /admin/crm. Idempotent like every other migration.

-- People on the team who can own contacts, deals and tasks. The admin
-- area uses one shared password, so this is a roster, not a login table.
create table if not exists team_members (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null,
  role text,
  email text,
  active boolean not null default true
);

create table if not exists crm_contacts (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  name text not null,
  email text,
  phone text,
  company text,
  kind text not null default 'lead'
    check (kind in ('lead', 'client', 'partner', 'other')),
  source text,
  notes text,
  owner_id uuid references team_members (id) on delete set null,
  -- Set when the contact was created from a website enquiry.
  enquiry_id uuid references enquiries (id) on delete set null
);

create index if not exists crm_contacts_created_at_idx
  on crm_contacts (created_at desc);
create index if not exists crm_contacts_email_idx
  on crm_contacts (lower(email));
create index if not exists crm_contacts_owner_idx
  on crm_contacts (owner_id);
create unique index if not exists crm_contacts_enquiry_idx
  on crm_contacts (enquiry_id) where enquiry_id is not null;

create table if not exists crm_deals (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  contact_id uuid not null references crm_contacts (id) on delete cascade,
  title text not null,
  service text,
  -- Whole rupees.
  value bigint not null default 0 check (value >= 0),
  stage text not null default 'lead'
    check (stage in
      ('lead', 'contacted', 'proposal', 'negotiation', 'won', 'lost')),
  expected_close date,
  owner_id uuid references team_members (id) on delete set null,
  lost_reason text,
  notes text,
  closed_at timestamptz
);

create index if not exists crm_deals_stage_idx on crm_deals (stage);
create index if not exists crm_deals_contact_idx on crm_deals (contact_id);
create index if not exists crm_deals_owner_idx on crm_deals (owner_id);

create table if not exists crm_tasks (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  title text not null,
  due_date date,
  done_at timestamptz,
  assignee_id uuid references team_members (id) on delete set null,
  contact_id uuid references crm_contacts (id) on delete cascade,
  deal_id uuid references crm_deals (id) on delete cascade
);

create index if not exists crm_tasks_open_idx
  on crm_tasks (due_date) where done_at is null;
create index if not exists crm_tasks_assignee_idx on crm_tasks (assignee_id);
create index if not exists crm_tasks_contact_idx on crm_tasks (contact_id);

create table if not exists crm_activities (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  contact_id uuid not null references crm_contacts (id) on delete cascade,
  deal_id uuid references crm_deals (id) on delete set null,
  kind text not null default 'note'
    check (kind in ('note', 'call', 'email', 'meeting')),
  body text not null
);

create index if not exists crm_activities_contact_idx
  on crm_activities (contact_id, created_at desc);
create index if not exists crm_activities_created_idx
  on crm_activities (created_at desc);

drop trigger if exists crm_contacts_touch_updated_at on crm_contacts;
create trigger crm_contacts_touch_updated_at
before update on crm_contacts
for each row execute function touch_updated_at();

drop trigger if exists crm_deals_touch_updated_at on crm_deals;
create trigger crm_deals_touch_updated_at
before update on crm_deals
for each row execute function touch_updated_at();
