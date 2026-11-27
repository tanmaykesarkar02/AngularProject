import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-stat-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="card stat">
      <div class="stat-top">
        <span class="stat-label">{{ label }}</span>
        <span class="stat-icon" [style.background]="iconBg">{{ icon }}</span>
      </div>
      <div class="stat-value" [style.color]="valueColor">{{ value }}</div>
      <div class="stat-sub" *ngIf="sub">{{ sub }}</div>
    </div>
  `,
  styles: [`
    .stat { padding: 20px; display: flex; flex-direction: column; gap: 10px; }
    .stat-top { display: flex; justify-content: space-between; align-items: center; }
    .stat-label { font-size: 13px; color: var(--text-muted); font-weight: 600; }
    .stat-icon {
      width: 34px; height: 34px; border-radius: 10px;
      display: flex; align-items: center; justify-content: center; font-size: 16px;
    }
    .stat-value { font-size: 26px; font-weight: 800; }
    .stat-sub { font-size: 12px; color: var(--text-muted); }
  `],
})
export class StatCardComponent {
  @Input() label = '';
  @Input() value = '';
  @Input() sub = '';
  @Input() icon = '💰';
  @Input() iconBg = 'rgba(108, 92, 231, 0.18)';
  @Input() valueColor = 'var(--text)';
}
