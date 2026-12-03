import type { Project, Task, Worker, Material, FinancialEntry, Alert } from './types';
import type { Status, TaskStatus, Priority } from './types';

const CN = '🏗️';

export const projects: Project[] = [
  {
    id: 'PRJ-001', name: 'Central Residential Complex', address: '42 Lenin Street', client: 'StroyInvest LLC',
    status: 'active', budget: 125_000_000, spent: 67_350_000,
    start_date: '2024-03-15', end_date: '2025-11-30', progress: 54, manager: 'Ivanov A.S.', description: '120-unit, 16-story monolithic-brick apartment building.'
  },
  {
    id: 'PRJ-002', name: 'Galactica Shopping Center', address: '88 Mira Avenue', client: 'Kozlov IP',
    status: 'active', budget: 89_000_000, spent: 71_200_000,
    start_date: '2024-06-01', end_date: '2025-08-15', progress: 80, manager: 'Petrova E.V.', description: '3-floor shopping center with underground parking.'
  },
  {
    id: 'PRJ-003', name: 'Olymp Sports Complex', address: '5 Sportivnaya St', client: 'Krasnodar Municipality',
    status: 'paused', budget: 45_000_000, spent: 28_500_000,
    start_date: '2024-09-10', end_date: '2025-06-30', progress: 63, manager: 'Sidorov K.L.', description: 'Sports complex with swimming pool.'
  },
  {
    id: 'PRJ-004', name: 'Sosny Cottage Village', address: 'Novorozhdestvenskaya St.', client: 'DomStroy JSC',
    status: 'active', budget: 32_000_000, spent: 9_600_000,
    start_date: '2025-04-01', end_date: '2026-09-30', progress: 30, manager: 'Ivanov A.S.', description: '42 cottages, infrastructure, landscaping.'
  },
  {
    id: 'PRJ-005', name: 'School No.17 (Renovation)', address: '12 Shkolnaya St', client: 'MBOU School No.17',
    status: 'completed', budget: 8_500_000, spent: 8_200_000,
    start_date: '2024-07-01', end_date: '2025-02-28', progress: 100, manager: 'Petrova E.V.', description: 'Major renovation of Building B.'
  },
];

export const tasks: Task[] = [
  { id: 'TSK-001', project_id: 'PRJ-001', title: 'Floor slab pour - 5th floor', description: '', assignee: 'Brigade #3', status: 'in_progress', priority: 'high', due_date: '2025-12-01', created_at: '2025-11-20' },
  { id: 'TSK-002', project_id: 'PRJ-001', title: 'Electrical - Entrance 2', description: '', assignee: 'Sidorov I.P.', status: 'todo', priority: 'medium', due_date: '2025-12-10', created_at: '2025-11-22' },
  { id: 'TSK-003', project_id: 'PRJ-002', title: 'Facade work floors 1-3', description: '', assignee: 'Brigade #1', status: 'review', priority: 'high', due_date: '2025-11-28', created_at: '2025-11-15' },
  { id: 'TSK-004', project_id: 'PRJ-002', title: 'Ventilation installation', description: '', assignee: '', status: 'todo', priority: 'medium', due_date: '2025-12-05', created_at: '2025-11-25' },
  { id: 'TSK-005', project_id: 'PRJ-004', title: 'Foundation prep - Zone A', description: '', assignee: 'Brigade #5', status: 'in_progress', priority: 'urgent', due_date: '2025-11-30', created_at: '2025-11-18' },
  { id: 'TSK-006', project_id: 'PRJ-001', title: 'Order cement M500', description: 'Need 200 tons', assignee: '', status: 'todo', priority: 'urgent', due_date: '2025-11-27', created_at: '2025-11-25' },
  { id: 'TSK-007', project_id: 'PRJ-003', title: 'Pool installation', description: '', assignee: '', status: 'todo', priority: 'low', due_date: '2026-01-15', created_at: '2025-11-01' },
];

export const workers: Worker[] = [
  { id: 'W-001', name: 'Kuznetsov P.A.', role: 'foreman', phone: '+7 (918) 123-45-67', company: 'Stroy-M LLC', rating: 4.8, tasks_completed: 142, avatar: '', daily_rate: 8_500 },
  { id: 'W-002', name: 'Brigade #3 (Petrov)', phone: '+7 (918) 234-56-78', company: 'IP Petrov', role: 'worker', rating: 4.5, tasks_completed: 89, avatar: '', daily_rate: 6_200 },
  { id: 'W-003', name: 'Smirnov V.I.', role: 'engineer', phone: '+7 (918) 345-67-89', company: 'ProjectStroy LLC', rating: 4.9, tasks_completed: 203, avatar: '', daily_rate: 12_000 },
  { id: 'W-004', name: 'Brigade #1 (Sidorov)', phone: '+7 (918) 456-78-90', company: 'IP Sidorov', role: 'worker', rating: 4.3, tasks_completed: 67, avatar: '', daily_rate: 5_800 },
  { id: 'W-005', name: 'Novikov D.S.', role: 'driver', phone: '+7 (918) 567-89-01', company: 'TransStroy LLC', rating: 4.7, tasks_completed: 310, avatar: '', daily_rate: 4_500 },
  { id: 'W-006', name: 'Morozova L.G.', role: 'manager', phone: '+7 (918) 678-90-12', company: 'Staff', rating: 4.6, tasks_completed: 56, avatar: '', daily_rate: 15_000 },
];

export const materials: Material[] = [
  { id: 'MAT-001', name: 'Cement M500', type: 'cement', quantity: 45, unit: 'tons', price_per_unit: 4_800, supplier: 'Cement-South LLC', warehouse: 'Warehouse #1', min_stock: 30 },
  { id: 'MAT-002', name: 'Rebar A500C d12', type: 'steel', quantity: 18, unit: 'tons', price_per_unit: 52_000, supplier: 'MMK', warehouse: 'Warehouse #1', min_stock: 10 },
  { id: 'MAT-003', name: 'Facing Brick', type: 'brick', quantity: 25_000, unit: 'pcs', price_per_unit: 18, supplier: 'KCZ', warehouse: 'Warehouse #2', min_stock: 15_000 },
  { id: 'MAT-004', name: 'Construction Sand', type: 'sand', quantity: 120, unit: 'm³', price_per_unit: 850, supplier: 'Quarry LLC', warehouse: 'Open Yard', min_stock: 50 },
  { id: 'MAT-005', name: 'Planed Lumber 50×150', type: 'wood', quantity: 8, unit: 'm³', price_per_unit: 14_500, supplier: 'LesTorg LLC', warehouse: 'Warehouse #2', min_stock: 15 },
  { id: 'MAT-006', name: 'Ready-Mix Concrete B25', type: 'mix', quantity: 0, unit: 'm³', price_per_unit: 4_200, supplier: 'Shchedry Mix LLC', warehouse: '—', min_stock: 20 },
];

export const finances: FinancialEntry[] = [
  { id: 'FN-001', project_id: 'PRJ-001', date: '2025-11-25', type: 'income', category: 'Owner Payment', amount: 15_000_000, description: 'Act #23, monolithic stage' },
  { id: 'FN-002', project_id: 'PRJ-001', date: '2025-11-24', type: 'expense', category: 'Materials', amount: 2_400_000, description: 'Cement M500, 500t' },
  { id: 'FN-003', project_id: 'PRJ-002', date: '2025-11-23', type: 'expense', category: 'Labor', amount: 1_850_000, description: 'November payroll' },
  { id: 'FN-004', project_id: 'PRJ-004', date: '2025-11-22', type: 'expense', category: 'Equipment Rental', amount: 680_000, description: 'Tower crane, November' },
  { id: 'FN-005', project_id: 'PRJ-001', date: '2025-11-20', type: 'income', category: 'Penalty Fee', amount: 120_000, description: 'Delivery delay compensation' },
];

export const alerts: Alert[] = [
  { id: 'A-001', type: 'danger', message: '⚠️ Critically low stock: Planed Lumber (8 m³ vs required 15)', project_id: 'PRJ-004', read: false },
  { id: 'A-002', type: 'warning', message: '⚡ Overdue task TSK-006 at Central Residential Complex', project_id: 'PRJ-001', read: false },
  { id: 'A-003', type: 'info', message: '📋 New contract signed: Olymp Sports Complex — supplementary agreement', project_id: 'PRJ-003', read: true },
  { id: 'A-004', type: 'success', message: '✅ Monolithic stage completed: Central Residential Complex, 5th floor', project_id: 'PRJ-001', read: true },
  { id: 'A-005', type: 'danger', message: '🔴 Budget overrun: Galactica Shopping Center (+7% over limit)', project_id: 'PRJ-002', read: false },
];

export function formatCurrency(n: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);
}

export function formatDate(d: string): string {
  return new Date(d).toLocaleDateString('en-US');
}

export function statusLabel(s: Status | TaskStatus): string {
  const map: Record<string, string> = { active: 'Active', paused: 'Paused', completed: 'Completed', cancelled: 'Cancelled', todo: 'Todo', in_progress: 'In Progress', review: 'Review', done: 'Done' };
  return map[s] ?? s;
}

export function priorityColor(p: Priority): string {
  const map: Record<string, string> = { low: '#9ca3af', medium: '#3b82f6', high: '#f59e0b', urgent: '#ef4444' };
  return map[p] ?? '#9ca3af';
}
