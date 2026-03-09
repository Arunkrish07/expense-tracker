// api.ts - Mock API Layer
// This file simulates a backend by storing data in localStorage.
// Once the PHP/MySQL API is ready, you can swap these fetch calls.

export type IssueType = 'AC Repair' | 'Plumbing' | 'Electrical' | 'Furniture' | 'Other';

export interface Expense {
  id: string;
  propertyName: string;
  roomNumber: string;
  ticketId?: string;
  issueType: IssueType;
  amount: number;
  description: string;
  date: string; // ISO string
  photoUrl?: string;
}

// Initial mock data
const initialData: Expense[] = [
  {
    id: '1',
    propertyName: 'Sunrise Villa',
    roomNumber: '101',
    issueType: 'AC Repair',
    amount: 500,
    description: 'Gas refill',
    date: new Date().toISOString(),
  },
  {
    id: '2',
    propertyName: 'Sunset Apartments',
    roomNumber: 'B-202',
    issueType: 'Plumbing',
    amount: 1500,
    description: 'Pipe leakage fix',
    date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  }
];

const STORAGE_KEY = 'pg_expenses_db';

const getDb = (): Expense[] => {
  const data = localStorage.getItem(STORAGE_KEY);
  if (!data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(initialData));
    return initialData;
  }
  return JSON.parse(data);
};

const saveDb = (data: Expense[]) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
};

export const api = {
  // Get all expenses
  getExpenses: async (): Promise<Expense[]> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(getDb().sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
      }, 300); // Simulate network delay
    });
  },

  // Add new expense
  addExpense: async (expenseData: Omit<Expense, 'id'>): Promise<Expense> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const db = getDb();
        const newExpense: Expense = {
          ...expenseData,
          id: Math.random().toString(36).substr(2, 9),
        };
        saveDb([newExpense, ...db]);
        resolve(newExpense);
      }, 500);
    });
  },

  // Delete expense
  deleteExpense: async (id: string): Promise<void> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const db = getDb();
        saveDb(db.filter(e => e.id !== id));
        resolve();
      }, 300);
    });
  }
};
