// API client helper functions
const API_BASE = '/api';

async function apiCall(endpoint: string, options?: RequestInit) {
    const response = await fetch(`${API_BASE}${endpoint}`, {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            ...options?.headers,
        },
    });

    if (!response.ok) {
        const error = await response.json().catch(() => ({ error: 'Request failed' }));
        throw new Error(error.error || 'Request failed');
    }

    return response.json();
}

export const api = {
    // Clients
    clients: {
        getAll: () => apiCall('/clients'),
        create: (data: any) => apiCall('/clients', { method: 'POST', body: JSON.stringify(data) }),
        update: (id: string, data: any) => apiCall(`/clients/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
        delete: (id: string) => apiCall(`/clients/${id}`, { method: 'DELETE' }),
    },

    // Projects
    projects: {
        getAll: () => apiCall('/projects'),
        create: (data: any) => apiCall('/projects', { method: 'POST', body: JSON.stringify(data) }),
        update: (id: string, data: any) => apiCall(`/projects/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
        delete: (id: string) => apiCall(`/projects/${id}`, { method: 'DELETE' }),
    },

    // Tasks
    tasks: {
        getAll: () => apiCall('/tasks'),
        create: (data: any) => apiCall('/tasks', { method: 'POST', body: JSON.stringify(data) }),
        update: (id: string, data: any) => apiCall(`/tasks/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
        delete: (id: string) => apiCall(`/tasks/${id}`, { method: 'DELETE' }),
    },

    // Invoices
    invoices: {
        getAll: () => apiCall('/invoices'),
        create: (data: any) => apiCall('/invoices', { method: 'POST', body: JSON.stringify(data) }),
        update: (id: string, data: any) => apiCall(`/invoices/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
        delete: (id: string) => apiCall(`/invoices/${id}`, { method: 'DELETE' }),
    },

    // Time Entries
    timeEntries: {
        getAll: () => apiCall('/time-entries'),
        create: (data: any) => apiCall('/time-entries', { method: 'POST', body: JSON.stringify(data) }),
        update: (id: string, data: any) => apiCall(`/time-entries/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
        delete: (id: string) => apiCall(`/time-entries/${id}`, { method: 'DELETE' }),
    },

    // Payments
    payments: {
        getAll: () => apiCall('/payments'),
        create: (data: any) => apiCall('/payments', { method: 'POST', body: JSON.stringify(data) }),
        delete: (id: string) => apiCall(`/payments/${id}`, { method: 'DELETE' }),
    },

    // Expenses
    expenses: {
        getAll: () => apiCall('/expenses'),
        create: (data: any) => apiCall('/expenses', { method: 'POST', body: JSON.stringify(data) }),
        update: (id: string, data: any) => apiCall(`/expenses/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
        delete: (id: string) => apiCall(`/expenses/${id}`, { method: 'DELETE' }),
    },

    // Goals
    goals: {
        getAll: () => apiCall('/goals'),
        create: (data: any) => apiCall('/goals', { method: 'POST', body: JSON.stringify(data) }),
        update: (id: string, data: any) => apiCall(`/goals/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
        delete: (id: string) => apiCall(`/goals/${id}`, { method: 'DELETE' }),
    },
};
