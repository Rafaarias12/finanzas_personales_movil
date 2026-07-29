import { Routes } from '@angular/router';
import { TabsPage } from './tabs.page';

export const routes: Routes = [
  {
    path: '',
    component: TabsPage,
    children: [
      {
        path: 'dashboard',
        loadComponent: () =>
          import('../features/dashboard/dashboard.page').then(
            (m) => m.DashboardPage
          ),
      },
      {
        path: 'transactions',
        loadComponent: () =>
          import('../features/transactions/transactions.page').then(
            (m) => m.TransactionsPage
          ),
      },
      {
        path: 'profile',
        loadComponent: () =>
          import('../features/profile/profile.page').then(
            (m) => m.ProfilePage
          ),
      },
      {
        path: '',
        redirectTo: '/tabs/dashboard',
        pathMatch: 'full',
      },
    ],
  },
];
