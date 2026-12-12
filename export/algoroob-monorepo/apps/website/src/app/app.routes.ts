import { Routes } from '@angular/router';

export const WEBSITE_ROUTES: Routes = [
  { path: '', loadComponent: () => import('./pages/home.page').then((m) => m.HomePage) },
  { path: 'flights', loadComponent: () => import('./pages/flights.page').then((m) => m.FlightsPage) },
  { path: 'hotels', loadComponent: () => import('./pages/hotels.page').then((m) => m.HotelsPage) },
  { path: 'packages', loadComponent: () => import('./pages/packages.page').then((m) => m.PackagesPage) },
  { path: 'car-rental', loadComponent: () => import('./pages/car-rental.page').then((m) => m.CarRentalPage) },
  { path: 'cruises', loadComponent: () => import('./pages/cruises.page').then((m) => m.CruisesPage) },
  { path: 'visa-services', loadComponent: () => import('./pages/visa-services.page').then((m) => m.VisaServicesPage) },
  { path: 'travel-insurance', loadComponent: () => import('./pages/travel-insurance.page').then((m) => m.TravelInsurancePage) },
  { path: 'about', loadComponent: () => import('./pages/about.page').then((m) => m.AboutPage) },
  { path: 'contact', loadComponent: () => import('./pages/contact.page').then((m) => m.ContactPage) },
];
