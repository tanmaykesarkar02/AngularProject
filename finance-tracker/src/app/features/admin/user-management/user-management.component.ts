import { Component, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { StorageService } from '../../../core/services/storage.service';
import { TransactionService } from '../../../core/services/transaction.service';
import { AppUser } from '../../../core/models/user.model';

@Component({
  selector: 'app-user-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './user-management.component.html',
  styleUrl: './user-management.component.css',
})
export class UserManagementComponent {
  search = '';
  refreshTick = signal(0);
  confirmDeleteId = signal<string | null>(null);

  allUsers = computed(() => {
    this.refreshTick();
    return this.storage.getUsers();
  });

  filtered = computed(() => {
    const term = this.search.trim().toLowerCase();
    return this.allUsers()
      .filter((u) => u.role === 'user')
      .filter((u) => !term || u.name.toLowerCase().includes(term) || u.email.toLowerCase().includes(term))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  });

  constructor(private storage: StorageService, private txService: TransactionService) {}

  txCountFor(userId: string): number {
    return this.txService.all().filter((t) => t.userId === userId).length;
  }

  requestDelete(user: AppUser): void {
    this.confirmDeleteId.set(user.id);
  }

  cancelDelete(): void {
    this.confirmDeleteId.set(null);
  }

  confirmDelete(): void {
    const id = this.confirmDeleteId();
    if (!id) return;
    const remaining = this.storage.getUsers().filter((u) => u.id !== id);
    this.storage.saveUsers(remaining);
    this.confirmDeleteId.set(null);
    this.refreshTick.update((v) => v + 1);
  }

  fmt(date: string): string {
    return new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  }
}
