import { Routes } from '@angular/router';

export const COUNTRY_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/country-list-page.component').then((module) => module.CountryListPageComponent),
  },
  {
    path: ':cca3',
    loadComponent: () =>
      import('./pages/country-detail-page.component').then((module) => module.CountryDetailPageComponent),
  },
];
