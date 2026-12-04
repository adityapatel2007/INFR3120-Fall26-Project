import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { Expense, ExpenseData } from '../../services/expense';
import { Auth } from '../../services/auth';
import { finalize, timeout } from 'rxjs';

@Component({
  selector: 'app-delete-expense',
  imports: [CommonModule, RouterLink],
  templateUrl: './delete-expense.html',
  styleUrl: './delete-expense.css'
})
export class DeleteExpense implements OnInit {

  private expenseService = inject(Expense);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private auth = inject(Auth);

  expenseId = '';

  expense = signal<ExpenseData | null>(null);
  loading = signal(true);
  deleting = signal(false);
  errorMessage = signal('');

  ngOnInit() {

    this.expenseId = this.route.snapshot.paramMap.get('id') || '';

    if (!this.expenseId) {
      this.errorMessage.set('Invalid expense ID.');
      this.loading.set(false);
      return;
    }

    this.loadExpense();
  }

  // Retrieve expense information
  loadExpense() {

    this.loading.set(true);
    this.errorMessage.set('');

    this.expenseService.getExpense(this.expenseId)
      .pipe(
        timeout(15000),
        finalize(() => this.loading.set(false))
      )
      .subscribe({

        next: (data) => {
          this.expense.set(data);
        },

        error: (error) => {
          this.handleError(error, 'Unable to load expense.');
        }

      });
  }

  // Permanently delete expense
  confirmDelete() {

    if (this.deleting() || !this.expense()) return;

    this.deleting.set(true);
    this.errorMessage.set('');

    this.expenseService.deleteExpense(this.expenseId)
      .pipe(
        timeout(15000),
        finalize(() => this.deleting.set(false))
      )
      .subscribe({

        next: () => {
          this.router.navigate(['/dashboard']);
        },

        error: (error) => {
          this.handleError(error, 'Unable to delete expense.');
        }

      });
  }

  // Handle API errors
  private handleError(error: any, message: string) {

    if (error.status === 401) {
      this.auth.logout();
      this.router.navigate(['/login']);
      return;
    }

    this.errorMessage.set(
      error.error?.message || message
    );
  }
}