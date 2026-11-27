import { Component, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { BudgetService } from '../../../core/services/budget.service';
import { EXPENSE_CATEGORIES } from '../../../core/models/transaction.model';

@Component({
  selector: 'app-budget',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './budget.component.html',
  styleUrl: './budget.component.css',
})
export class BudgetComponent {
  private userId!: string;
  categories = EXPENSE_CATEGORIES;

  currentMonth = signal(this.monthKey(new Date()));
  showForm = signal(false);
  refreshTick = signal(0);

  form: { category: string; monthlyLimit: number | null } = {
    category: this.categories[0],
    monthlyLimit: null,
  };

  statuses = computed(() => {
    this.refreshTick();
    return this.budgetService.statusesForUser(this.userId, this.currentMonth());
  });

  totalBudget = computed(() => this.statuses().reduce((s, b) => s + b.monthlyLimit, 0));
  totalSpent = computed(() => this.statuses().reduce((s, b) => s + b.spent, 0));

  constructor(private auth: AuthService, private budgetService: BudgetService) {
    this.userId = this.auth.currentUserId()!;
  }

  private monthKey(d: Date): string {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  }

  monthLabel(): string {
    const [y, m] = this.currentMonth().split('-').map(Number);
    return new Date(y, m - 1, 1).toLocaleString('default', { month: 'long', year: 'numeric' });
  }

  openAdd(): void {
    this.form = { category: this.categories[0], monthlyLimit: null };
    this.showForm.set(true);
  }

  save(): void {
    if (!this.form.monthlyLimit || this.form.monthlyLimit <= 0) return;
    const existing = this.budgetService
      .forUser(this.userId, this.currentMonth())
      .find((b) => b.category === this.form.category);

    if (existing) {
      this.budgetService.update(existing.id, { monthlyLimit: this.form.monthlyLimit });
    } else {
      this.budgetService.add({
        userId: this.userId,
        category: this.form.category,
        monthlyLimit: this.form.monthlyLimit,
        month: this.currentMonth(),
      });
    }
    this.showForm.set(false);
    this.refreshTick.update((v) => v + 1);
  }

  remove(id: string): void {
    this.budgetService.remove(id);
    this.refreshTick.update((v) => v + 1);
  }

  cancel(): void {
    this.showForm.set(false);
  }

  statusColor(percent: number): string {
    if (percent >= 100) return 'var(--expense)';
    if (percent >= 75) return 'var(--warn)';
    return 'var(--income)';
  }

  fmt(n: number): string {
    return '₹' + n.toLocaleString('en-IN', { maximumFractionDigits: 0 });
  }
}
