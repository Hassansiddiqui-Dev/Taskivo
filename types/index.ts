export type ProjectStatus = 'active' | 'completed' | 'on-hold' | 'cancelled';
export type InvoiceStatus = 'paid' | 'unpaid' | 'overdue' | 'draft';
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';
export type TaskStatus = 'todo' | 'in-progress' | 'review' | 'completed';
export type PaymentMethod = 'bank-transfer' | 'paypal' | 'stripe' | 'crypto' | 'cash' | 'other';

export interface Client {
  id: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  address?: string;
  notes?: string;
  createdAt: Date;
  totalPaid: number;
  projectsCount: number;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  clientId: string;
  client?: Client;
  status: ProjectStatus;
  startDate: Date;
  endDate?: Date;
  deadline?: Date;
  budget: number;
  hourlyRate: number;
  totalHours: number;
  totalEarned: number;
  color: string;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  projectId: string;
  project?: Project;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate?: Date;
  estimatedHours?: number;
  actualHours?: number;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
  completedAt?: Date;
}

export interface TimeEntry {
  id: string;
  projectId: string;
  project?: Project;
  taskId?: string;
  task?: Task;
  description: string;
  startTime: Date;
  endTime?: Date;
  duration: number; // in minutes
  hourlyRate: number;
  amount: number;
  isBillable: boolean;
  createdAt: Date;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  clientId: string;
  client?: Client;
  projectId?: string;
  project?: Project;
  status: InvoiceStatus;
  issueDate: Date;
  dueDate: Date;
  paidDate?: Date;
  items: InvoiceItem[];
  subtotal: number;
  tax: number;
  taxRate: number;
  total: number;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  rate: number;
  amount: number;
}

export interface Payment {
  id: string;
  invoiceId: string;
  invoice?: Invoice;
  amount: number;
  method: PaymentMethod;
  transactionId?: string;
  date: Date;
  notes?: string;
  createdAt: Date;
}

export interface Expense {
  id: string;
  description: string;
  title?: string;
  category: string;
  amount: number;
  date: Date;
  projectId?: string;
  project?: Project;
  receipt?: string;
  isDeductible: boolean;
  createdAt: Date;
}

export interface Goal {
  id: string;
  title: string;
  description?: string;
  type: 'revenue' | 'hours' | 'projects' | 'clients';
  target: number;
  current: number;
  period: 'monthly' | 'quarterly' | 'yearly';
  startDate: Date;
  endDate: Date;
  isCompleted: boolean;
  createdAt: Date;
}

export interface StorageConfig {
  url: string;
  key: string;
}

export interface User {
  id: string;
  email?: string;
  name?: string;
}

export interface DashboardStats {
  totalRevenue: number;
  monthlyRevenue: number;
  totalHours: number;
  monthlyHours: number;
  activeProjects: number;
  completedProjects: number;
  pendingInvoices: number;
  overdueInvoices: number;
  totalClients: number;
  averageHourlyRate: number;
  revenueGrowth: number;
  hoursGrowth: number;
}

export interface RevenueData {
  month: string;
  revenue: number;
  hours: number;
  projects: number;
}

export interface ProjectDistribution {
  status: ProjectStatus;
  count: number;
  percentage: number;
}
