import { Routes } from '@angular/router';

import { Home } from './pages/home/home';
import { Login } from './pages/login/login';
import { Register } from './pages/register/register';
import { Dashboard } from './pages/dashboard/dashboard';
import { AddExpense } from './pages/add-expense/add-expense';
import { UpdateExpense } from './pages/update-expense/update-expense';
import { DeleteExpense } from './pages/delete-expense/delete-expense';

import { authGuard } from './guards/auth-guard';

export const routes: Routes = [

  { path: '', component: Home },

  { path: 'login', component: Login },

  { path: 'register', component: Register },

  {
  path: 'dashboard',
  component: Dashboard,
  canActivate: [authGuard]
},

  {
    path: 'add-expense',
    component: AddExpense,
    canActivate: [authGuard]
  },

  {
    path: 'update-expense/:id',
    component: UpdateExpense,
    canActivate: [authGuard]
  },

  {
    path: 'delete-expense/:id',
    component: DeleteExpense,
    canActivate: [authGuard]
  },

  { path: '**', redirectTo: '' }

];