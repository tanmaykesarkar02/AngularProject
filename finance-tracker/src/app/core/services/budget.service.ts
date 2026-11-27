import { Injectable, signal } from '@angular/core';
import { StorageService } from './storage.service';
import { Budget } from '../models/budget.model';
import { TransactionService } from './transaction.service';

export interface BudgetStatus extends Budget {
  spent: number;
  remaining: number;
  percentUsed: number;
}

@Injectable({ providedIn: 'root' })
export class BudgetService {
  private allSignal = signal<Budget[]>([]);

  constructor(private storage: StorageService, private txService: TransactionService) {
    this.allSignal.set(this.storage.getBudgets());
  }

  private persist(list: Budget[]): void {
    this.allSignal.set(list);
    this.storage.saveBudgets(list);
  }

  forUser(userId: string, month: string): Budget[] {
    return this.allSignal().filter((b) => b.userId === userId && b.month === month);
  }

  add(budget: Omit<Budget, 'id'>): void {
    const record: Budget = { ...budget, id: `b_${Math.random().toString(36).slice(2, 10)}` };
    this.persist([...this.allSignal(), record]);
  }

  update(id: string, changes: Partial<Budget>): void {
    this.persist(this.allSignal().map((b) => (b.id === id ? { ...b, ...changes } : b)));
  }

  remove(id: string): void {
    this.persist(this.allSignal().filter((b) => b.id !== id));
  }

  statusesForUser(userId: string, month: string): BudgetStatus[] {
    const spentByCategory = this.txService.byCategory(userId, 'expense', month);
    return this.forUser(userId, month).map((b) => {
      const spent = spentByCategory[b.category] ?? 0;
      const percentUsed = b.monthlyLimit > 0 ? Math.min(999, (spent / b.monthlyLimit) * 100) : 0;
      return { ...b, spent, remaining: b.monthlyLimit - spent, percentUsed };
    });
  }
}
