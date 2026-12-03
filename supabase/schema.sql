-- Construction Hub — Supabase schema + seed data
-- Run this in Supabase SQL Editor (new query → paste → Run)

drop table if exists alerts, finances, materials, workers, tasks, projects cascade;

create table projects (
  id text primary key,
  name text not null,
  address text not null default '',
  client text not null default '',
  status text not null default 'active',
  budget numeric not null default 0,
  spent numeric not null default 0,
  start_date date not null default '1970-01-01',
  end_date date not null default '1970-01-01',
  progress integer not null default 0,
  manager text not null default '',
  description text not null default ''
);

create table tasks (
  id text primary key,
  project_id text references projects(id) on delete cascade,
  title text not null,
  description text not null default '',
  assignee text not null default '',
  status text not null default 'todo',
  priority text not null default 'medium',
  due_date date not null default '1970-01-01',
  created_at date not null default '1970-01-01'
);

create table workers (
  id text primary key,
  name text not null,
  role text not null default 'worker',
  phone text not null default '',
  company text not null default '',
  rating numeric not null default 0,
  tasks_completed integer not null default 0,
  avatar text not null default '',
  daily_rate numeric not null default 0
);

create table materials (
  id text primary key,
  name text not null,
  type text not null default 'other',
  quantity numeric not null default 0,
  unit text not null default '',
  price_per_unit numeric not null default 0,
  supplier text not null default '',
  warehouse text not null default '',
  min_stock numeric not null default 0
);

create table finances (
  id text primary key,
  project_id text references projects(id) on delete cascade,
  date date not null default '1970-01-01',
  type text not null default 'expense',
  category text not null default '',
  amount numeric not null default 0,
  description text not null default ''
);

create table alerts (
  id text primary key,
  type text not null default 'info',
  message text not null,
  project_id text,
  read boolean not null default false
);

-- Seed
insert into projects values
('PRJ-001', 'Central Residential Complex', '42 Lenin Street', 'StroyInvest LLC', 'active', 125000000, 67350000, '2024-03-15', '2025-11-30', 54, 'Ivanov A.S.', '120-unit, 16-story monolithic-brick apartment building.'),
('PRJ-002', 'Galactica Shopping Center', '88 Mira Avenue', 'Kozlov IP', 'active', 89000000, 71200000, '2024-06-01', '2025-08-15', 80, 'Petrova E.V.', '3-floor shopping center with underground parking.'),
('PRJ-003', 'Olymp Sports Complex', '5 Sportivnaya St', 'Krasnodar Municipality', 'paused', 45000000, 28500000, '2024-09-10', '2025-06-30', 63, 'Sidorov K.L.', 'Sports complex with swimming pool.'),
('PRJ-004', 'Sosny Cottage Village', 'Novorozhdestvenskaya St.', 'DomStroy JSC', 'active', 32000000, 9600000, '2025-04-01', '2026-09-30', 30, 'Ivanov A.S.', '42 cottages, infrastructure, landscaping.'),
('PRJ-005', 'School No.17 (Renovation)', '12 Shkolnaya St', 'MBOU School No.17', 'completed', 8500000, 8200000, '2024-07-01', '2025-02-28', 100, 'Petrova E.V.', 'Major renovation of Building B.');

insert into tasks values
('TSK-001', 'PRJ-001', 'Floor slab pour - 5th floor', '', 'Brigade #3', 'in_progress', 'high', '2025-12-01', '2025-11-20'),
('TSK-002', 'PRJ-001', 'Electrical - Entrance 2', '', 'Sidorov I.P.', 'todo', 'medium', '2025-12-10', '2025-11-22'),
('TSK-003', 'PRJ-002', 'Facade work floors 1-3', '', 'Brigade #1', 'review', 'high', '2025-11-28', '2025-11-15'),
('TSK-004', 'PRJ-002', 'Ventilation installation', '', '', 'todo', 'medium', '2025-12-05', '2025-11-25'),
('TSK-005', 'PRJ-004', 'Foundation prep - Zone A', '', 'Brigade #5', 'in_progress', 'urgent', '2025-11-30', '2025-11-18'),
('TSK-006', 'PRJ-001', 'Order cement M500', 'Need 200 tons', '', 'todo', 'urgent', '2025-11-27', '2025-11-25'),
('TSK-007', 'PRJ-003', 'Pool installation', '', '', 'todo', 'low', '2026-01-15', '2025-11-01');

insert into workers values
('W-001', 'Kuznetsov P.A.', 'foreman', '+7 (918) 123-45-67', 'Stroy-M LLC', 4.8, 142, '', 8500),
('W-002', 'Brigade #3 (Petrov)', 'worker', '+7 (918) 234-56-78', 'IP Petrov', 4.5, 89, '', 6200),
('W-003', 'Smirnov V.I.', 'engineer', '+7 (918) 345-67-89', 'ProjectStroy LLC', 4.9, 203, '', 12000),
('W-004', 'Brigade #1 (Sidorov)', 'worker', '+7 (918) 456-78-90', 'IP Sidorov', 4.3, 67, '', 5800),
('W-005', 'Novikov D.S.', 'driver', '+7 (918) 567-89-01', 'TransStroy LLC', 4.7, 310, '', 4500),
('W-006', 'Morozova L.G.', 'manager', '+7 (918) 678-90-12', 'Staff', 4.6, 56, '', 15000);

insert into materials values
('MAT-001', 'Cement M500', 'cement', 45, 'tons', 4800, 'Cement-South LLC', 'Warehouse #1', 30),
('MAT-002', 'Rebar A500C d12', 'steel', 18, 'tons', 52000, 'MMK', 'Warehouse #1', 10),
('MAT-003', 'Facing Brick', 'brick', 25000, 'pcs', 18, 'KCZ', 'Warehouse #2', 15000),
('MAT-004', 'Construction Sand', 'sand', 120, 'm³', 850, 'Quarry LLC', 'Open Yard', 50),
('MAT-005', 'Planed Lumber 50×150', 'wood', 8, 'm³', 14500, 'LesTorg LLC', 'Warehouse #2', 15),
('MAT-006', 'Ready-Mix Concrete B25', 'mix', 0, 'm³', 4200, 'Shchedry Mix LLC', '—', 20);

insert into finances values
('FN-001', 'PRJ-001', '2025-11-25', 'income', 'Owner Payment', 15000000, 'Act #23, monolithic stage'),
('FN-002', 'PRJ-001', '2025-11-24', 'expense', 'Materials', 2400000, 'Cement M500, 500t'),
('FN-003', 'PRJ-002', '2025-11-23', 'expense', 'Labor', 1850000, 'November payroll'),
('FN-004', 'PRJ-004', '2025-11-22', 'expense', 'Equipment Rental', 680000, 'Tower crane, November'),
('FN-005', 'PRJ-001', '2025-11-20', 'income', 'Penalty Fee', 120000, 'Delivery delay compensation');

insert into alerts values
('A-001', 'danger', '⚠️ Critically low stock: Planed Lumber (8 m³ vs required 15)', 'PRJ-004', false),
('A-002', 'warning', '⚡ Overdue task TSK-006 at Central Residential Complex', 'PRJ-001', false),
('A-003', 'info', '📋 New contract signed: Olymp Sports Complex — supplementary agreement', 'PRJ-003', true),
('A-004', 'success', '✅ Monolithic stage completed: Central Residential Complex, 5th floor', 'PRJ-001', true),
('A-005', 'danger', '🔴 Budget overrun: Galactica Shopping Center (+7% over limit)', 'PRJ-002', false);

