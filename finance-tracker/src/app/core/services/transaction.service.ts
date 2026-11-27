import { Injectable, signal } from '@angular/core';
import { StorageService } from './storage.service';
import { Transaction } from '../models/transaction.model';

@Injectable({ providedIn: 'root' })
export class TransactionService {
  private allSignal = signal<Transaction[]>([]);

  constructor(private storage: StorageService) {
    this.allSignal.set(this.storage.getTransactions());
  }

  private persist(list: Transaction[]): void {
    this.allSignal.set(list);
    this.storage.saveTransactions(list);
  }

  forUser(userId: string): Transaction[] {
    return this.allSignal()
      .filter((t) => t.userId === userId)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  add(tx: Omit<Transaction, 'id'>): void {
    const record: Transaction = { ...tx, id: `t_${Math.random().toString(36).slice(2, 10)}` };
    this.persist([...this.allSignal(), record]);
  }

  update(id: string, changes: Partial<Transaction>): void {
    this.persist(this.allSignal().map((t) => (t.id === id ? { ...t, ...changes } : t)));
  }

  remove(id: string): void {
    this.persist(this.allSignal().filter((t) => t.id !== id));
  }

  /** All transactions across all users - used by the admin dashboard only. */
  all(): Transaction[] {
    return this.allSignal();
  }

  totals(userId: string, monthKey?: string) {
    const list = this.forUser(userId).filter((t) => !monthKey || t.date.startsWith(monthKey));
    const income = list.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const expense = list.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
    return { income, expense, balance: income - expense };
  }

  byCategory(userId: string, type: 'income' | 'expense', monthKey?: string): Record<string, number> {
    const list = this.forUser(userId).filter(
      (t) => t.type === type && (!monthKey || t.date.startsWith(monthKey))
    );
    const out: Record<string, number> = {};
    for (const t of list) out[t.category] = (out[t.category] ?? 0) + t.amount;
    return out;
  }

  /** Income vs expense per month for the last `months` months, oldest first. */
  monthlyTrend(userId: string, months = 6): { label: string; income: number; expense: number }[] {
    const now = new Date();
    const result: { label: string; income: number; expense: number }[] = [];
    for (let i = months - 1; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const t = this.totals(userId, key);
      result.push({
        label: d.toLocaleString('default', { month: 'short' }),
        income: t.income,
        expense: t.expense,
      });
    }
    return result;
  }
}
