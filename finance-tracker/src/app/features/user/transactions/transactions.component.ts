import { Component, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { TransactionService } from '../../../core/services/transaction.service';
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  Transaction,
  TransactionType,
} from '../../../core/models/transaction.model';

@Component({
  selector: 'app-transactions',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './transactions.component.html',
  styleUrl: './transactions.component.css',
})
export class TransactionsComponent {
  private userId!: string;

  expenseCategories = EXPENSE_CATEGORIES;
  incomeCategories = INCOME_CATEGORIES;

  showForm = signal(false);
  editingId = signal<string | null>(null);
  filterType = signal<'all' | TransactionType>('all');
  refreshTick = signal(0);

  form = this.emptyForm();

  list = computed(() => {
    this.refreshTick();
    const type = this.filterType();
    return this.txService
      .forUser(this.userId)
      .filter((t) => type === 'all' || t.type === type);
  });

  constructor(private auth: AuthService, private txService: TransactionService) {
    this.userId = this.auth.currentUserId()!;
  }

  categoriesFor(type: TransactionType): readonly string[] {
    return type === 'income' ? this.incomeCategories : this.expenseCategories;
  }

  private emptyForm(): {
    type: TransactionType;
    category: string;
    amount: number | null;
    date: string;
    note: string;
  } {
    return {
      type: 'expense',
      category: this.expenseCategories[0],
      amount: null,
      date: new Date().toISOString().slice(0, 10),
      note: '',
    };
  }

  openAdd(): void {
    this.form = this.emptyForm();
    this.editingId.set(null);
    this.showForm.set(true);
  }

  openEdit(t: Transaction): void {
    this.form = {
      type: t.type,
      category: t.category,
      amount: t.amount,
      date: t.date.slice(0, 10),
      note: t.note ?? '',
    };
    this.editingId.set(t.id);
    this.showForm.set(true);
  }

  onTypeChange(): void {
    this.form.category = this.categoriesFor(this.form.type)[0];
  }

  save(): void {
    if (!this.form.amount || this.form.amount <= 0) return;

    const payload = {
      userId: this.userId,
      type: this.form.type,
      category: this.form.category,
      amount: this.form.amount,
      date: new Date(this.form.date).toISOString(),
      note: this.form.note.trim(),
    };

    if (this.editingId()) {
      this.txService.update(this.editingId()!, payload);
    } else {
      this.txService.add(payload);
    }

    this.showForm.set(false);
    this.refreshTick.update((v) => v + 1);
  }

  remove(id: string): void {
    this.txService.remove(id);
    this.refreshTick.update((v) => v + 1);
  }

  cancel(): void {
    this.showForm.set(false);
  }

  fmt(n: number): string {
    return '₹' + n.toLocaleString('en-IN', { maximumFractionDigits: 0 });
  }
}
