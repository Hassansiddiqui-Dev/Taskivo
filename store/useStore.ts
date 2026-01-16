import { create } from 'zustand';
import type {
  Client,
  Project,
  Task,
  Invoice,
  TimeEntry,
  Payment,
  Expense,
  Goal,
  User
} from '@/types';
import { api } from '@/lib/api-client';

interface AppState {
  // Data
  clients: Client[];
  projects: Project[];
  tasks: Task[];
  invoices: Invoice[];
  timeEntries: TimeEntry[];
  payments: Payment[];
  expenses: Expense[];
  goals: Goal[];

  // Active timer
  activeTimer: TimeEntry | null;

  // Theme
  theme: 'light' | 'dark';

  // User
  user: User | null;

  // Loading states
  isLoading: boolean;

  // Actions - Config
  setUser: (user: User | null) => void;
  fetchData: () => Promise<void>;
  signOut: () => Promise<void>;

  // Actions - Clients
  addClient: (client: Client) => Promise<void>;
  updateClient: (id: string, client: Partial<Client>) => Promise<void>;
  deleteClient: (id: string) => Promise<void>;

  // Actions - Projects
  addProject: (project: Project) => Promise<void>;
  updateProject: (id: string, project: Partial<Project>) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;

  // Actions - Tasks
  addTask: (task: Task) => Promise<void>;
  updateTask: (id: string, task: Partial<Task>) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;

  // Actions - Invoices
  addInvoice: (invoice: Invoice) => Promise<void>;
  updateInvoice: (id: string, invoice: Partial<Invoice>) => Promise<void>;
  deleteInvoice: (id: string) => Promise<void>;

  // Actions - Time Entries
  addTimeEntry: (entry: TimeEntry) => Promise<void>;
  updateTimeEntry: (id: string, entry: Partial<TimeEntry>) => Promise<void>;
  deleteTimeEntry: (id: string) => Promise<void>;
  startTimer: (entry: TimeEntry) => void;
  stopTimer: () => void;

  // Actions - Payments
  addPayment: (payment: Payment) => Promise<void>;
  deletePayment: (id: string) => Promise<void>;

  // Actions - Expenses
  addExpense: (expense: Expense) => Promise<void>;
  updateExpense: (id: string, expense: Partial<Expense>) => Promise<void>;
  deleteExpense: (id: string) => Promise<void>;

  // Actions - Goals
  addGoal: (goal: Goal) => Promise<void>;
  updateGoal: (id: string, goal: Partial<Goal>) => Promise<void>;
  deleteGoal: (id: string) => Promise<void>;

  // Actions - Theme
  toggleTheme: () => void;
}

// Helper to convert database dates to Date objects
function parseDates<T extends Record<string, any>>(obj: T): T {
  const result: any = { ...obj };
  Object.keys(result).forEach(key => {
    if (result[key] && typeof result[key] === 'string') {
      // Check if it looks like a date
      const dateRegex = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/;
      if (dateRegex.test(result[key])) {
        result[key] = new Date(result[key]);
      }
    }
  });
  return result;
}

export const useStore = create<AppState>()((set, get) => ({
  // Initial state
  clients: [],
  projects: [],
  tasks: [],
  invoices: [],
  timeEntries: [],
  payments: [],
  expenses: [],
  goals: [],
  activeTimer: null,
  theme: 'light',
  user: null,
  isLoading: false,

  // Config actions
  setUser: (user) => {
    set({ user });
    if (user) {
      get().fetchData();
    } else {
      // Clear all data when user logs out
      set({
        clients: [],
        projects: [],
        tasks: [],
        invoices: [],
        timeEntries: [],
        payments: [],
        expenses: [],
        goals: []
      });
    }
  },

  signOut: async () => {
    try {
      await fetch('/api/auth/signout', { method: 'POST' });
      set({
        user: null,
        clients: [],
        projects: [],
        tasks: [],
        invoices: [],
        timeEntries: [],
        payments: [],
        expenses: [],
        goals: []
      });
    } catch (error) {
      console.error('Sign out error:', error);
    }
  },

  fetchData: async () => {
    const { user } = get();
    if (!user) return;

    try {
      set({ isLoading: true });
      const [clients, projects, tasks, invoices, timeEntries, payments, expenses, goals] = await Promise.all([
        api.clients.getAll(),
        api.projects.getAll(),
        api.tasks.getAll(),
        api.invoices.getAll(),
        api.timeEntries.getAll(),
        api.payments.getAll(),
        api.expenses.getAll(),
        api.goals.getAll(),
      ]);

      set({
        clients: clients.map(parseDates),
        projects: projects.map(parseDates),
        tasks: tasks.map(parseDates),
        invoices: invoices.map(parseDates),
        timeEntries: timeEntries.map(parseDates),
        payments: payments.map(parseDates),
        expenses: expenses.map(parseDates),
        goals: goals.map(parseDates),
        isLoading: false
      });
    } catch (error) {
      console.error('Failed to fetch data:', error);
      set({ isLoading: false });
    }
  },

  // Client actions
  addClient: async (client) => {
    try {
      const newClient = await api.clients.create(client);
      set((state) => ({ clients: [...state.clients, parseDates(newClient)] }));
    } catch (error) {
      console.error('Failed to add client:', error);
      throw error;
    }
  },

  updateClient: async (id, updatedClient) => {
    try {
      const updated = await api.clients.update(id, updatedClient);
      set((state) => ({
        clients: state.clients.map(c => c.id === id ? parseDates(updated) : c)
      }));
    } catch (error) {
      console.error('Failed to update client:', error);
      throw error;
    }
  },

  deleteClient: async (id) => {
    try {
      await api.clients.delete(id);
      set((state) => ({
        clients: state.clients.filter(c => c.id !== id)
      }));
    } catch (error) {
      console.error('Failed to delete client:', error);
      throw error;
    }
  },

  // Project actions
  addProject: async (project) => {
    try {
      const newProject = await api.projects.create(project);
      set((state) => ({ projects: [...state.projects, parseDates(newProject)] }));
    } catch (error) {
      console.error('Failed to add project:', error);
      throw error;
    }
  },

  updateProject: async (id, updatedProject) => {
    try {
      const updated = await api.projects.update(id, updatedProject);
      set((state) => ({
        projects: state.projects.map(p => p.id === id ? parseDates(updated) : p)
      }));
    } catch (error) {
      console.error('Failed to update project:', error);
      throw error;
    }
  },

  deleteProject: async (id) => {
    try {
      await api.projects.delete(id);
      set((state) => ({
        projects: state.projects.filter(p => p.id !== id)
      }));
    } catch (error) {
      console.error('Failed to delete project:', error);
      throw error;
    }
  },

  // Task actions
  addTask: async (task) => {
    try {
      const newTask = await api.tasks.create(task);
      set((state) => ({ tasks: [...state.tasks, parseDates(newTask)] }));
    } catch (error) {
      console.error('Failed to add task:', error);
      throw error;
    }
  },

  updateTask: async (id, updatedTask) => {
    try {
      const updated = await api.tasks.update(id, updatedTask);
      set((state) => ({
        tasks: state.tasks.map(t => t.id === id ? parseDates(updated) : t)
      }));
    } catch (error) {
      console.error('Failed to update task:', error);
      throw error;
    }
  },

  deleteTask: async (id) => {
    try {
      await api.tasks.delete(id);
      set((state) => ({
        tasks: state.tasks.filter(t => t.id !== id)
      }));
    } catch (error) {
      console.error('Failed to delete task:', error);
      throw error;
    }
  },

  // Invoice actions
  addInvoice: async (invoice) => {
    try {
      const newInvoice = await api.invoices.create(invoice);
      set((state) => ({ invoices: [...state.invoices, parseDates(newInvoice)] }));
    } catch (error) {
      console.error('Failed to add invoice:', error);
      throw error;
    }
  },

  updateInvoice: async (id, updatedInvoice) => {
    try {
      const updated = await api.invoices.update(id, updatedInvoice);
      set((state) => ({
        invoices: state.invoices.map(i => i.id === id ? parseDates(updated) : i)
      }));
    } catch (error) {
      console.error('Failed to update invoice:', error);
      throw error;
    }
  },

  deleteInvoice: async (id) => {
    try {
      await api.invoices.delete(id);
      set((state) => ({
        invoices: state.invoices.filter(i => i.id !== id)
      }));
    } catch (error) {
      console.error('Failed to delete invoice:', error);
      throw error;
    }
  },

  // Time entry actions
  addTimeEntry: async (entry) => {
    try {
      const newEntry = await api.timeEntries.create(entry);
      set((state) => ({ timeEntries: [...state.timeEntries, parseDates(newEntry)] }));
    } catch (error) {
      console.error('Failed to add time entry:', error);
      throw error;
    }
  },

  updateTimeEntry: async (id, updatedEntry) => {
    try {
      const updated = await api.timeEntries.update(id, updatedEntry);
      set((state) => ({
        timeEntries: state.timeEntries.map(e => e.id === id ? parseDates(updated) : e)
      }));
    } catch (error) {
      console.error('Failed to update time entry:', error);
      throw error;
    }
  },

  deleteTimeEntry: async (id) => {
    try {
      await api.timeEntries.delete(id);
      set((state) => ({
        timeEntries: state.timeEntries.filter(e => e.id !== id)
      }));
    } catch (error) {
      console.error('Failed to delete time entry:', error);
      throw error;
    }
  },

  startTimer: (entry) => set({ activeTimer: entry }),
  stopTimer: () => set({ activeTimer: null }),

  // Payment actions
  addPayment: async (payment) => {
    try {
      const newPayment = await api.payments.create(payment);
      set((state) => ({ payments: [...state.payments, parseDates(newPayment)] }));
    } catch (error) {
      console.error('Failed to add payment:', error);
      throw error;
    }
  },

  deletePayment: async (id) => {
    try {
      await api.payments.delete(id);
      set((state) => ({
        payments: state.payments.filter(p => p.id !== id)
      }));
    } catch (error) {
      console.error('Failed to delete payment:', error);
      throw error;
    }
  },

  // Expense actions
  addExpense: async (expense) => {
    try {
      const newExpense = await api.expenses.create(expense);
      set((state) => ({ expenses: [...state.expenses, parseDates(newExpense)] }));
    } catch (error) {
      console.error('Failed to add expense:', error);
      throw error;
    }
  },

  updateExpense: async (id, updatedExpense) => {
    try {
      const updated = await api.expenses.update(id, updatedExpense);
      set((state) => ({
        expenses: state.expenses.map(e => e.id === id ? parseDates(updated) : e)
      }));
    } catch (error) {
      console.error('Failed to update expense:', error);
      throw error;
    }
  },

  deleteExpense: async (id) => {
    try {
      await api.expenses.delete(id);
      set((state) => ({
        expenses: state.expenses.filter(e => e.id !== id)
      }));
    } catch (error) {
      console.error('Failed to delete expense:', error);
      throw error;
    }
  },

  // Goal actions
  addGoal: async (goal) => {
    try {
      const newGoal = await api.goals.create(goal);
      set((state) => ({ goals: [...state.goals, parseDates(newGoal)] }));
    } catch (error) {
      console.error('Failed to add goal:', error);
      throw error;
    }
  },

  updateGoal: async (id, updatedGoal) => {
    try {
      const updated = await api.goals.update(id, updatedGoal);
      set((state) => ({
        goals: state.goals.map(g => g.id === id ? parseDates(updated) : g)
      }));
    } catch (error) {
      console.error('Failed to update goal:', error);
      throw error;
    }
  },

  deleteGoal: async (id) => {
    try {
      await api.goals.delete(id);
      set((state) => ({
        goals: state.goals.filter(g => g.id !== id)
      }));
    } catch (error) {
      console.error('Failed to delete goal:', error);
      throw error;
    }
  },

  // Theme actions
  toggleTheme: () => set((state) => ({
    theme: state.theme === 'light' ? 'dark' : 'light'
  })),
}));
