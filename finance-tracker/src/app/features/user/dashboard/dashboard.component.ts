import { Component, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { TransactionService } from '../../../core/services/transaction.service';
import { GoalService } from '../../../core/services/goal.service';
import { StatCardComponent } from '../../../shared/components/stat-card/stat-card.component';
import { ChartComponent } from '../../../shared/components/chart/chart.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, StatCardComponent, ChartComponent],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
})
export class DashboardComponent {
  private userId!: string;
  currentMonth = signal(this.monthKey(new Date()));

  totals = computed(() => this.txService.totals(this.userId, this.currentMonth()));
  trend = computed(() => this.txService.monthlyTrend(this.userId, 6));
  categoryBreakdown = computed(() => this.txService.byCategory(this.userId, 'expense', this.currentMonth()));
  goals = computed(() => this.goalService.forUser(this.userId).slice(0, 3));
  recent = computed(() => this.txService.forUser(this.userId).slice(0, 5));

  trendLabels = computed(() => this.trend().map((t) => t.label));
  trendIncome = computed(() => this.trend().map((t) => t.income));
  trendExpense = computed(() => this.trend().map((t) => t.expense));

  categoryLabels = computed(() => Object.keys(this.categoryBreakdown()));
  categoryValues = computed(() => Object.values(this.categoryBreakdown()));

  constructor(
    private auth: AuthService,
    private txService: TransactionService,
    private goalService: GoalService
  ) {
    this.userId = this.auth.currentUserId()!;
  }

  private monthKey(d: Date): string {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  }

  goalPercent(saved: number, target: number): number {
    return target > 0 ? Math.min(100, Math.round((saved / target) * 100)) : 0;
  }

  fmt(n: number): string {
    return '₹' + n.toLocaleString('en-IN', { maximumFractionDigits: 0 });
  }
}
