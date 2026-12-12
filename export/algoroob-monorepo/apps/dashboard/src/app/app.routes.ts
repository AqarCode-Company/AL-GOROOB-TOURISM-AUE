import { Routes } from '@angular/router';
import { authGuard } from './core/auth.guard';

export const DASHBOARD_ROUTES: Routes = [
  {
    path: 'admin',
    canActivate: [authGuard],
    children: [
      { path: '', loadComponent: () => import('./pages/overview.page').then((m) => m.OverviewPage) },
      { path: 'inquiries', loadComponent: () => import('./pages/inquiries.page').then((m) => m.InquiriesPage) },
      { path: 'bookings', loadComponent: () => import('./pages/bookings.page').then((m) => m.BookingsPage) },
      { path: 'customers', loadComponent: () => import('./pages/customers.page').then((m) => m.CustomersPage) },
      { path: 'catalog', loadComponent: () => import('./pages/catalog.page').then((m) => m.CatalogPage) },
      { path: 'content', loadComponent: () => import('./pages/content.page').then((m) => m.ContentPage) },
      { path: 'media', loadComponent: () => import('./pages/media.page').then((m) => m.MediaPage) },
      { path: 'reports', loadComponent: () => import('./pages/reports.page').then((m) => m.ReportsPage) },
      { path: 'settings', loadComponent: () => import('./pages/settings.page').then((m) => m.SettingsPage) },
    ],
  },
];
