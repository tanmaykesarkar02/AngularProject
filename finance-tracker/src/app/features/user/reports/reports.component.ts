import { Component, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { TransactionService } from '../../../core/services/transaction.service';
import { ChartComponent } from '../../../shared/components/chart/chart.component';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule, FormsModule, ChartComponent],
  templateUrl: './reports.component.html',
  styleUrl: './reports.component.css',
})
export class ReportsComponent {
  private userId!: string;

  months = this.buildMonthOptions();
  selectedMonth = signal(this.months[this.months.length - 1].value);

  totals = computed(() => this.txService.totals(this.userId, this.selectedMonth()));
  expenseByCategory = computed(() => this.txService.byCategory(this.userId, 'expense', this.selectedMonth()));
  incomeByCategory = computed(() => this.txService.byCategory(this.userId, 'income', this.selectedMonth()));
  transactions = computed(() =>
    this.txService.forUser(this.userId).filter((t) => t.date.startsWith(this.selectedMonth()))
  );

  expenseLabels = computed(() => Object.keys(this.expenseByCategory()));
  expenseValues = computed(() => Object.values(this.expenseByCategory()));

  savingsRate = computed(() => {
    const { income, balance } = this.totals();
    return income > 0 ? Math.round((balance / income) * 100) : 0;
  });

  constructor(private auth: AuthService, private txService: TransactionService) {
    this.userId = this.auth.currentUserId()!;
  }

  private buildMonthOptions() {
    const now = new Date();
    const options: { value: string; label: string }[] = [];
    for (let i = 11; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const value = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      options.push({ value, label: d.toLocaleString('default', { month: 'long', year: 'numeric' }) });
    }
    return options;
  }

  topCategory(): { name: string; amount: number } | null {
    const entries = Object.entries(this.expenseByCategory()).sort((a, b) => b[1] - a[1]);
    return entries.length ? { name: entries[0][0], amount: entries[0][1] } : null;
  }

  fmt(n: number): string {
    return '₹' + n.toLocaleString('en-IN', { maximumFractionDigits: 0 });
  }
}
