import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Expense, ExpenseInput } from '../../services/expense';
import { Auth } from '../../services/auth';
import { finalize, timeout } from 'rxjs';

@Component({
  selector: 'app-add-expense',
  imports: [FormsModule, RouterLink],
  templateUrl: './add-expense.html',
  styleUrl: './add-expense.css'
})
export class AddExpense {

  private expenseService = inject(Expense);
  private router = inject(Router);
  private auth = inject(Auth);

  name = '';
  amount: number | null = null;
  category = '';
  date = '';
  description = '';

  loading = signal(false);
  errorMessage = signal('');

  categories = [
    'Food',
    'Transportation',
    'School Supplies',
    'Entertainment',
    'Other'
  ];

  onSubmit() {

    if (this.loading()) return;

    this.errorMessage.set('');

    if (
      !this.name.trim() ||
      this.amount === null ||
      !Number.isFinite(this.amount) ||
      this.amount <= 0 ||
      !this.categories.includes(this.category) ||
      !this.date
    ) {
      this.errorMessage.set(
        'Please complete all required fields correctly.'
      );
      return;
    }

    const expense: ExpenseInput = {
      name: this.name.trim(),
      amount: this.amount,
      category: this.category,
      date: this.date,
      description: this.description.trim()
    };

    this.loading.set(true);

    this.expenseService.addExpense(expense)
      .pipe(
        timeout(15000),
        finalize(() => this.loading.set(false))
      )
      .subscribe({

        next: () => {
          this.router.navigate(['/dashboard']);
        },

        error: (error) => {

          if (error.status === 401) {
            this.auth.logout();
            this.router.navigate(['/login']);
            return;
          }

          this.errorMessage.set(
            error.error?.message ||
            'Unable to add expense. Please try again.'
          );
        }
      });
  }
}