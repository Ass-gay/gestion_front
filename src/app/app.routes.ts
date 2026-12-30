import { Routes } from '@angular/router';

import { Login } from './features/auth/login/login';
import { Dashboard } from './features/dashboard/dashboard';
import { Categories } from './features/categories/categories';
import { Products } from './features/products/products';
import { Stock } from './features/stock/stock';
import { Sales } from './features/sales/sales';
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
