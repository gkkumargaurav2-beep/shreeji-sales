-- ============================================================
-- Shreeji Sales ERP — Supabase Schema
-- Paste this entire file into Supabase > SQL Editor > Run
-- ============================================================

-- CLIENTS
create table if not exists clients (
  id uuid default gen_random_uuid() primary key,
  code text unique not null,
  name text not null,
  contact_person text default '',
  phone text default '',
  email text default '',
  city text default '',
  state text default '',
  segment text default '',
  total_business numeric default 0,
  created_at date default current_date,
  tags text[] default '{}'
);

-- LEADS
create table if not exists leads (
  id uuid default gen_random_uuid() primary key,
  client_code text not null,
  client_name text default '',
  title text not null,
  stage text default 'New'
    check (stage in ('New','Contacted','Qualified','Proposal','Negotiation','Won','Lost')),
  priority text default 'Medium'
    check (priority in ('High','Medium','Low')),
  assigned_to text default '',
  source text default '',
  value numeric default 0,
  expected_closure_date date,
  created_at date default current_date,
  last_activity date default current_date,
  notes text default ''
);

-- MEETINGS
create table if not exists meetings (
  id uuid default gen_random_uuid() primary key,
  client_code text not null,
  client_name text default '',
  lead_id uuid references leads(id) on delete set null,
  date date not null,
  time text default '',
  location text default '',
  type text default 'Visit'
    check (type in ('Visit','Call','Video','Exhibition')),
  attendees text[] default '{}',
  discussion_points text[] default '{}',
  action_items text[] default '{}',
  next_follow_up_date date,
  outcome text default '',
  created_by text default '',
  created_at timestamptz default now()
);

-- QUOTATIONS
create table if not exists quotations (
  id uuid default gen_random_uuid() primary key,
  quote_number text unique not null,
  client_code text not null,
  client_name text default '',
  lead_id uuid,
  items jsonb default '[]',
  total numeric default 0,
  discount numeric default 0,
  final_amount numeric default 0,
  status text default 'Draft'
    check (status in ('Draft','Sent','Accepted','Rejected')),
  valid_until date,
  created_at date default current_date,
  notes text default ''
);

-- ORDERS
create table if not exists orders (
  id uuid default gen_random_uuid() primary key,
  order_number text unique not null,
  client_code text not null,
  client_name text default '',
  quotation_id uuid,
  amount numeric default 0,
  status text default 'Confirmed'
    check (status in ('Confirmed','Processing','Dispatched','Delivered','Cancelled')),
  order_date date default current_date,
  expected_delivery date,
  assigned_to text default ''
);

-- FOLLOW-UPS
create table if not exists follow_ups (
  id uuid default gen_random_uuid() primary key,
  client_code text not null,
  client_name text default '',
  due_date date not null,
  type text default 'Call'
    check (type in ('Call','Visit','Email','WhatsApp')),
  notes text default '',
  assigned_to text default '',
  priority text default 'Medium'
    check (priority in ('High','Medium','Low')),
  linked_lead_id uuid,
  done boolean default false,
  created_at timestamptz default now()
);

-- ── Enable Row Level Security (open policy for now — add auth later) ──
alter table clients enable row level security;
alter table leads enable row level security;
alter table meetings enable row level security;
alter table quotations enable row level security;
alter table orders enable row level security;
alter table follow_ups enable row level security;

create policy "Allow all" on clients for all using (true) with check (true);
create policy "Allow all" on leads for all using (true) with check (true);
create policy "Allow all" on meetings for all using (true) with check (true);
create policy "Allow all" on quotations for all using (true) with check (true);
create policy "Allow all" on orders for all using (true) with check (true);
create policy "Allow all" on follow_ups for all using (true) with check (true);

-- ── Enable Realtime for live updates across devices ──
alter publication supabase_realtime add table clients;
alter publication supabase_realtime add table leads;
alter publication supabase_realtime add table meetings;
alter publication supabase_realtime add table quotations;
alter publication supabase_realtime add table orders;
alter publication supabase_realtime add table follow_ups;
