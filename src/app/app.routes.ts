import { Routes } from '@angular/router';

import { Login } from './feature/auth/login/login';
import { Dashboard } from './feature/dashboard/dashboard';
import { Categories } from './feature/categories/categories';
import { Products } from './feature/products/products';
import { Stock } from './feature/stock/stock';
import { Sales } from './feature/sales/sales';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    component: Login
  },
  {
    path: 'dashboard',
    component: Dashboard,
    canActivate: [authGuard]
  },
  {
    path: 'categories',
    component: Categories,
    canActivate: [authGuard]
  },
  {
  path: 'products',
    component: Products,
    canActivate: [authGuard]
  },
  {
  path: 'stock',
    component: Stock,
    canActivate: [authGuard]
  },
  {
  path: 'sales',
    component: Sales,
    canActivate: [authGuard]
  },
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full'
  },
  {
    path: '**',
    redirectTo: 'dashboard'
  }
];
