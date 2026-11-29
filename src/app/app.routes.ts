import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'countries' },
  {
    path: 'countries',
    loadChildren: () =>
      import('./features/countries/countries.routes').then((module) => module.COUNTRY_ROUTES),
  },
  {
    path: 'favorites',
    loadComponent: () =>
      import('./features/countries/pages/favorites-page.component').then((module) => module.FavoritesPageComponent),
  },
  {
    path: '**',
    loadComponent: () =>
      import('./features/countries/pages/not-found-page.component').then((module) => module.NotFoundPageComponent),
  },
];
