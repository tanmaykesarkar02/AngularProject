import { Injectable, signal } from '@angular/core';
import { StorageService } from './storage.service';
import { SavingsGoal } from '../models/goal.model';

@Injectable({ providedIn: 'root' })
export class GoalService {
  private allSignal = signal<SavingsGoal[]>([]);

  constructor(private storage: StorageService) {
    this.allSignal.set(this.storage.getGoals());
  }

  private persist(list: SavingsGoal[]): void {
    this.allSignal.set(list);
    this.storage.saveGoals(list);
  }

  forUser(userId: string): SavingsGoal[] {
    return this.allSignal().filter((g) => g.userId === userId);
  }

  add(goal: Omit<SavingsGoal, 'id' | 'createdAt' | 'savedAmount'>): void {
    const record: SavingsGoal = {
      ...goal,
      id: `g_${Math.random().toString(36).slice(2, 10)}`,
      savedAmount: 0,
      createdAt: new Date().toISOString(),
    };
    this.persist([...this.allSignal(), record]);
  }

  contribute(id: string, amount: number): void {
    this.persist(
      this.allSignal().map((g) =>
        g.id === id ? { ...g, savedAmount: Math.max(0, g.savedAmount + amount) } : g
      )
    );
  }

  remove(id: string): void {
    this.persist(this.allSignal().filter((g) => g.id !== id));
  }
}
