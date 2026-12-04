import { Component, inject, signal, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { Expense, ExpenseInput } from '../../services/expense';
import { Auth } from '../../services/auth';
import { finalize, timeout } from 'rxjs';

@Component({
  selector: 'app-update-expense',
  imports: [FormsModule, RouterLink],
  templateUrl: './update-expense.html',
  styleUrl: './update-expense.css'
})
export class UpdateExpense implements OnInit {

  private expenseService = inject(Expense);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private auth = inject(Auth);

  expenseId = '';

  name = '';
  amount: number | null = null;
  category = '';
  date = '';
  description = '';

  loading = signal(true);
  saving = signal(false);
  expenseLoaded = signal(false);
  errorMessage = signal('');

  categories = [
    'Food',
    'Transportation',
    'School Supplies',
    'Entertainment',
    'Other'
  ];

  ngOnInit() {

    this.expenseId = this.route.snapshot.paramMap.get('id') || '';

    if (!this.expenseId) {
      this.errorMessage.set('Invalid expense ID.');
      this.loading.set(false);
      return;
    }

    this.loadExpense();
  }

  // Retrieve existing expense
  loadExpense() {

    this.loading.set(true);
    this.errorMessage.set('');

    this.expenseService.getExpense(this.expenseId)
      .pipe(
        timeout(15000),
        finalize(() => this.loading.set(false))
      )
      .subscribe({

        next: (expense) => {

          this.name = expense.name;
          this.amount = expense.amount;
          this.category = expense.category;
          this.date = expense.date.substring(0, 10);
          this.description = expense.description || '';

          this.expenseLoaded.set(true);
        },

        error: (error) => {
          this.handleError(error, 'Unable to load expense.');
        }

      });
  }

  // Update expense
  onSubmit() {

    if (this.saving() || !this.expenseLoaded()) return;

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

    this.saving.set(true);

    this.expenseService.updateExpense(this.expenseId, expense)
      .pipe(
        timeout(15000),
        finalize(() => this.saving.set(false))
      )
      .subscribe({

        next: () => {
          this.router.navigate(['/dashboard']);
        },

        error: (error) => {
          this.handleError(error, 'Unable to update expense.');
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