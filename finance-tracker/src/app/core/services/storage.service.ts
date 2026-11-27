import { Injectable } from '@angular/core';
import { AppUser } from '../models/user.model';
import { Transaction } from '../models/transaction.model';
import { Budget } from '../models/budget.model';
import { SavingsGoal } from '../models/goal.model';

/**
 * Everything is persisted to the browser's localStorage.
 * There is no backend / database - this keeps the app fully
 * self-contained and runnable with zero server setup.
 */
@Injectable({ providedIn: 'root' })
export class StorageService {
  private readonly KEYS = {
    users: 'ft_users',
    transactions: 'ft_transactions',
    budgets: 'ft_budgets',
    goals: 'ft_goals',
    session: 'ft_session',
    seeded: 'ft_seeded_v1',
  };

  constructor() {
    this.seedIfNeeded();
  }

  // ---- generic helpers ----
  private read<T>(key: string, fallback: T): T {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return fallback;
    }
  }

  private write<T>(key: string, value: T): void {
    localStorage.setItem(key, JSON.stringify(value));
  }

  // ---- users ----
  getUsers(): AppUser[] { return this.read<AppUser[]>(this.KEYS.users, []); }
  saveUsers(users: AppUser[]): void { this.write(this.KEYS.users, users); }

  // ---- transactions ----
  getTransactions(): Transaction[] { return this.read<Transaction[]>(this.KEYS.transactions, []); }
  saveTransactions(list: Transaction[]): void { this.write(this.KEYS.transactions, list); }

  // ---- budgets ----
  getBudgets(): Budget[] { return this.read<Budget[]>(this.KEYS.budgets, []); }
  saveBudgets(list: Budget[]): void { this.write(this.KEYS.budgets, list); }

  // ---- goals ----
  getGoals(): SavingsGoal[] { return this.read<SavingsGoal[]>(this.KEYS.goals, []); }
  saveGoals(list: SavingsGoal[]): void { this.write(this.KEYS.goals, list); }

  // ---- session ----
  getSession<T>(): T | null { return this.read<T | null>(this.KEYS.session, null); }
  saveSession<T>(session: T): void { this.write(this.KEYS.session, session); }
  clearSession(): void { localStorage.removeItem(this.KEYS.session); }

  private uid(prefix: string): string {
    return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
  }

  /** Seeds demo admin, demo user and a few months of sample transactions on first run. */
  private seedIfNeeded(): void {
    if (localStorage.getItem(this.KEYS.seeded)) return;

    const adminId = this.uid('u');
    const demoUserId = this.uid('u');

    const users: AppUser[] = [
      {
        id: adminId,
        name: 'System Admin',
        email: 'admin@financetracker.com',
        password: 'Admin@123',
        role: 'admin',
        createdAt: new Date().toISOString(),
      },
      {
        id: demoUserId,
        name: 'Demo User',
        email: 'demo@financetracker.com',
        password: 'Demo@123',
        role: 'user',
        createdAt: new Date().toISOString(),
      },
    ];

    const now = new Date();
    const transactions: Transaction[] = [];
    const expenseCats = ['Housing', 'Food', 'Transport', 'Utilities', 'Entertainment', 'Shopping'];

    for (let m = 2; m >= 0; m--) {
      const monthDate = new Date(now.getFullYear(), now.getMonth() - m, 5);
      transactions.push({
        id: this.uid('t'),
        userId: demoUserId,
        type: 'income',
        category: 'Salary',
        amount: 55000,
        date: monthDate.toISOString(),
        note: 'Monthly salary',
      });
      expenseCats.forEach((cat, idx) => {
        transactions.push({
          id: this.uid('t'),
          userId: demoUserId,
          type: 'expense',
          category: cat,
          amount: 2000 + idx * 1400 + m * 300,
          date: new Date(now.getFullYear(), now.getMonth() - m, 8 + idx).toISOString(),
          note: '',
        });
      });
    }

    const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const budgets: Budget[] = expenseCats.map((cat, idx) => ({
      id: this.uid('b'),
      userId: demoUserId,
      category: cat,
      monthlyLimit: 6000 + idx * 1500,
      month: currentMonth,
    }));

    const goals: SavingsGoal[] = [
      {
        id: this.uid('g'),
        userId: demoUserId,
        name: 'Emergency Fund',
        targetAmount: 100000,
        savedAmount: 32000,
        deadline: new Date(now.getFullYear() + 1, now.getMonth(), 1).toISOString(),
        createdAt: now.toISOString(),
      },
      {
        id: this.uid('g'),
        userId: demoUserId,
        name: 'Goa Trip',
        targetAmount: 40000,
        savedAmount: 15500,
        deadline: new Date(now.getFullYear(), now.getMonth() + 4, 1).toISOString(),
        createdAt: now.toISOString(),
      },
    ];

    this.saveUsers(users);
    this.saveTransactions(transactions);
    this.saveBudgets(budgets);
    this.saveGoals(goals);
    localStorage.setItem(this.KEYS.seeded, 'true');
  }
}
