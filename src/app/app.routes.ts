import { Routes } from '@angular/router';
import type { Lang } from './core/i18n';
import { HomePage } from './pages/home';
import { NotFoundPage } from './pages/not-found';

const loadTextPage = () => import('./pages/text').then((m) => m.TextPage);

// Dono languages ke same pages — sirf `data.lang` alag. Route ka data aur
// URL params (`:day`, `:slug`) seedhe component ke input() ban jaate hain.
const pages = (lang: Lang): Routes => [
  { path: '', component: HomePage, data: { lang } },
  { path: 'navratri', loadComponent: () => import('./pages/navratri').then((m) => m.NavratriPage), data: { lang } },
  { path: 'navratri/:day', loadComponent: () => import('./pages/day').then((m) => m.DayPage), data: { lang } },
  { path: 'aarti', loadComponent: () => import('./pages/aarti').then((m) => m.AartiPage), data: { lang } },
  { path: 'aarti/:slug', loadComponent: loadTextPage, data: { lang, kind: 'aarti' } },
  { path: 'chalisa', loadComponent: () => import('./pages/chalisa').then((m) => m.ChalisaPage), data: { lang } },
  { path: 'chalisa/:slug', loadComponent: loadTextPage, data: { lang, kind: 'chalisa' } },
  { path: 'parivar/:slug', loadComponent: () => import('./pages/parivar').then((m) => m.ParivarPage), data: { lang } },
];

export const routes: Routes = [
  { path: 'hi', children: pages('hi') },
  ...pages('hinglish'),
  { path: '**', component: NotFoundPage },
];
