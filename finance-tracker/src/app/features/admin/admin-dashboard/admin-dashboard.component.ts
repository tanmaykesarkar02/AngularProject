import { Component, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StorageService } from '../../../core/services/storage.service';
import { TransactionService } from '../../../core/services/transaction.service';
import { StatCardComponent } from '../../../shared/components/stat-card/stat-card.component';
import { ChartComponent } from '../../../shared/components/chart/chart.component';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, StatCardComponent, ChartComponent],
  templateUrl: './admin-dashboard.component.html',
  styleUrl: './admin-dashboard.component.css',
})
export class AdminDashboardComponent {
  refreshTick = signal(0);

  users = computed(() => {
    this.refreshTick();
    return this.storage.getUsers();
  });

  regularUsers = computed(() => this.users().filter((u) => u.role === 'user'));
  allTransactions = computed(() => {
    this.refreshTick();
    return this.txService.all();
  });

  platformIncome = computed(() =>
    this.allTransactions()
      .filter((t) => t.type === 'income')
      .reduce((s, t) => s + t.amount, 0)
  );
  platformExpense = computed(() =>
    this.allTransactions()
      .filter((t) => t.type === 'expense')
      .reduce((s, t) => s + t.amount, 0)
  );

  monthlyTotals = computed(() => {
    const now = new Date();
    const result: { label: string; income: number; expense: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const monthTx = this.allTransactions().filter((t) => t.date.startsWith(key));
      result.push({
        label: d.toLocaleString('default', { month: 'short' }),
        income: monthTx.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0),
        expense: monthTx.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0),
      });
    }
    return result;
  });

  trendLabels = computed(() => this.monthlyTotals().map((t) => t.label));
  trendIncome = computed(() => this.monthlyTotals().map((t) => t.income));
  trendExpense = computed(() => this.monthlyTotals().map((t) => t.expense));

  recentUsers = computed(() =>
    [...this.regularUsers()]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5)
  );

  constructor(private storage: StorageService, private txService: TransactionService) {}

  txCountFor(userId: string): number {
    return this.allTransactions().filter((t) => t.userId === userId).length;
  }

  fmt(n: number): string {
    return '₹' + n.toLocaleString('en-IN', { maximumFractionDigits: 0 });
  }
}
