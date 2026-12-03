export type Status = 'active' | 'paused' | 'completed' | 'cancelled';
export type Priority = 'low' | 'medium' | 'high' | 'urgent';
export type TaskStatus = 'todo' | 'in_progress' | 'review' | 'done';
export type Role = 'manager' | 'foreman' | 'worker' | 'engineer' | 'driver';
export type MaterialType = 'cement' | 'steel' | 'wood' | 'brick' | 'sand' | 'mix' | 'other';

export interface Project {
  id: string;
  name: string;
  address: string;
  client: string;
  status: Status;
  budget: number;
  spent: number;
  start_date: string;
  end_date: string;
  progress: number;
  manager: string;
  description: string;
}

export interface Task {
  id: string;
  project_id: string;
  title: string;
  description: string;
  assignee?: string;
  status: TaskStatus;
  priority: Priority;
  due_date: string;
  created_at: string;
}

export interface Worker {
  id: string;
  name: string;
  role: Role;
  phone: string;
  company: string;
  rating: number;
  tasks_completed: number;
  avatar: string;
  daily_rate: number;
}

export interface Material {
  id: string;
  name: string;
  type: MaterialType;
  quantity: number;
  unit: string;
  price_per_unit: number;
  supplier: string;
  warehouse: string;
  min_stock: number;
}

export interface FinancialEntry {
  id: string;
  project_id: string;
  date: string;
  type: 'income' | 'expense';
  category: string;
  amount: number;
  description: string;
}

export interface Alert {
  id: string;
  type: 'warning' | 'danger' | 'info' | 'success';
  message: string;
  project_id?: string;
  read: boolean;
}
