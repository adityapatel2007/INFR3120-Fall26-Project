import { Component, inject, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Auth } from '../../services/auth';
import { finalize, timeout } from 'rxjs';

@Component({
  selector: 'app-login',
  imports: [FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {

  private auth = inject(Auth);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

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

    this.auth.login(this.email.trim(), this.password)
      .pipe(
        timeout(15000),
        finalize(() => {
          this.loading = false;
          this.cdr.markForCheck();
        })
      )
      .subscribe({

        next: () => {
          this.router.navigate(['/']);
        },

        error: (error) => {
          this.errorMessage =
            error.error?.message ||
            'Unable to log in. Please try again.';

          this.cdr.markForCheck();
        }

      });
  }
}