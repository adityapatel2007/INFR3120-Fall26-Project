import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Auth } from '../../services/auth';

@Component({
  selector: 'app-login',
  imports: [FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {

  private auth = inject(Auth);
  private router = inject(Router);

  email = '';
  password = '';
  errorMessage = '';
  loading = false;

  onLogin() {

    this.errorMessage = '';

    if (!this.email.trim() || !this.password) {
      this.errorMessage = 'Please complete all fields.';
      return;
    }

    this.loading = true;

    this.auth.login(this.email, this.password).subscribe({

      next: () => {
        this.loading = false;
        this.router.navigate(['/']);
      },

      error: (error) => {
        this.loading = false;
        this.errorMessage =
          error.error?.message || 'Unable to log in. Please try again.';
      }

    });
  }
}