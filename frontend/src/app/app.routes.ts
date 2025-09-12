import { Routes } from '@angular/router';
import { ACCESSORIES_ROUTES } from './features/accessories/accessories.routes';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'accessories' },
  {
    path: 'accessories',
    children: ACCESSORIES_ROUTES,
  },
  { path: '**', redirectTo: 'accessories' },
];
