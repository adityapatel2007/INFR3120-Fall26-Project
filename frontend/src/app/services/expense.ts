import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Auth } from './auth';

// Expense information returned from MongoDB
export interface ExpenseData {
  _id: string;
  user: string;
  name: string;
  amount: number;
  category: string;
  date: string;
  description: string;
}

// Expense information submitted through forms
export interface ExpenseInput {
  name: string;
  amount: number;
  category: string;
  date: string;
  description: string;
}

interface ExpenseResponse {
  message: string;
  expense: ExpenseData;
}

@Injectable({
  providedIn: 'root'
})
export class Expense {

  private http = inject(HttpClient);
  private auth = inject(Auth);

  private apiUrl = 'https://studentwallet-backend-khvn.onrender.com/api/expenses';

  // Attach JWT to each API request
  private getHeaders(): HttpHeaders {
    const token = this.auth.getToken();

    return token
      ? new HttpHeaders({
          Authorization: `Bearer ${token}`
        })
      : new HttpHeaders();
  }

  // READ - Get all expenses
  getExpenses() {
    return this.http.get<ExpenseData[]>(
      this.apiUrl,
      {
        headers: this.getHeaders()
      }
    );
  }

  // READ - Get a single expense
  getExpense(id: string) {
    return this.http.get<ExpenseData>(
      `${this.apiUrl}/${id}`,
      {
        headers: this.getHeaders()
      }
    );
  }

  // CREATE - Add a new expense
  addExpense(expense: ExpenseInput) {
    return this.http.post<ExpenseResponse>(
      this.apiUrl,
      expense,
      {
        headers: this.getHeaders()
      }
    );
  }

  // UPDATE - Update an existing expense
  updateExpense(id: string, expense: ExpenseInput) {
    return this.http.put<ExpenseResponse>(
      `${this.apiUrl}/${id}`,
      expense,
      {
        headers: this.getHeaders()
      }
    );
  }

  // DELETE - Delete an expense
  deleteExpense(id: string) {
    return this.http.delete<{ message: string }>(
      `${this.apiUrl}/${id}`,
      {
        headers: this.getHeaders()
      }
    );
  }
}