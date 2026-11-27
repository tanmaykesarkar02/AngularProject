import { Component, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { GoalService } from '../../../core/services/goal.service';

@Component({
  selector: 'app-goals',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './goals.component.html',
  styleUrl: './goals.component.css',
})
export class GoalsComponent {
  private userId!: string;

  showForm = signal(false);
  contributeTarget = signal<string | null>(null);
  contributeAmount: number | null = null;
  refreshTick = signal(0);

  form = { name: '', targetAmount: null as number | null, deadline: '' };

  goals = computed(() => {
    this.refreshTick();
    return this.goalService.forUser(this.userId);
  });

  constructor(private auth: AuthService, private goalService: GoalService) {
    this.userId = this.auth.currentUserId()!;
  }

  openAdd(): void {
    this.form = { name: '', targetAmount: null, deadline: '' };
    this.showForm.set(true);
  }

  save(): void {
    if (!this.form.name.trim() || !this.form.targetAmount || this.form.targetAmount <= 0 || !this.form.deadline) return;
    this.goalService.add({
      userId: this.userId,
      name: this.form.name.trim(),
      targetAmount: this.form.targetAmount,
      deadline: new Date(this.form.deadline).toISOString(),
    });
    this.showForm.set(false);
    this.refreshTick.update((v) => v + 1);
  }

  cancel(): void {
    this.showForm.set(false);
    this.contributeTarget.set(null);
  }

  openContribute(id: string): void {
    this.contributeTarget.set(id);
    this.contributeAmount = null;
  }

  confirmContribute(): void {
    if (!this.contributeAmount || this.contributeAmount === 0) return;
    this.goalService.contribute(this.contributeTarget()!, this.contributeAmount);
    this.contributeTarget.set(null);
    this.refreshTick.update((v) => v + 1);
  }

  remove(id: string): void {
    this.goalService.remove(id);
    this.refreshTick.update((v) => v + 1);
  }

  percent(saved: number, target: number): number {
    return target > 0 ? Math.min(100, Math.round((saved / target) * 100)) : 0;
  }

  daysLeft(deadline: string): number {
    const diff = new Date(deadline).getTime() - Date.now();
    return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
  }

  fmt(n: number): string {
    return '₹' + n.toLocaleString('en-IN', { maximumFractionDigits: 0 });
  }
}
