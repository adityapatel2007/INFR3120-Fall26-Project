import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { Expense, ExpenseData } from '../../services/expense';
import { Auth } from '../../services/auth';
import { finalize, timeout } from 'rxjs';

@Component({
  selector: 'app-dashboard',
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard implements OnInit {

  private expenseService = inject(Expense);
  private auth = inject(Auth);
  private router = inject(Router);

  expenses = signal<ExpenseData[]>([]);
  loading = signal(true);
  errorMessage = signal('');

  // Calculate total spending
  totalSpending = computed(() =>
    this.expenses().reduce(
      (total, expense) => total + expense.amount, 0
    )
  );

  // Calculate number of expenses
  totalExpenses = computed(() =>
    this.expenses().length
  );

  // Calculate average expense
  averageExpense = computed(() =>
    this.totalExpenses() > 0
      ? this.totalSpending() / this.totalExpenses()
      : 0
  );

  ngOnInit() {
    this.loadExpenses();
  }

  loadExpenses() {

    this.loading.set(true);
    this.errorMessage.set('');

    this.expenseService.getExpenses()
      .pipe(
        timeout(15000),
        finalize(() => this.loading.set(false))
      )
      .subscribe({

        next: (data) => {
          this.expenses.set(data);
        },

        error: (error) => {

          if (error.status === 401) {
            this.auth.logout();
            this.router.navigate(['/login']);
            return;
          }

          this.errorMessage.set(
            error.error?.message ||
            'Unable to load expenses. Please try again.'
          );

        }

      });
  }
}