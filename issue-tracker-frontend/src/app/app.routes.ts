import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: '/issues', pathMatch: 'full' },
  { path: 'issues', loadComponent: () => import('./components/issues-list/issues-list.component').then(m => m.IssuesListComponent) },
  { path: 'issues/new', loadComponent: () => import('./components/issue-form/issue-form.component').then(m => m.IssueFormComponent) },
  { path: 'issues/:id', loadComponent: () => import('./components/issue-detail/issue-detail.component').then(m => m.IssueDetailComponent) },
  { path: 'issues/:id/edit', loadComponent: () => import('./components/issue-form/issue-form.component').then(m => m.IssueFormComponent) },
  { path: '**', redirectTo: '/issues' }
];