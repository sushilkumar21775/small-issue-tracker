import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { IssuesService, Issue } from '../../services/issues.service';

@Component({
  selector: 'app-issue-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="container">
      <div class="page-header">
        <h1>Issue Details</h1>
        <div class="header-actions">
          <button class="btn btn-secondary" (click)="goBack()">← Back to Issues</button>
          <button class="btn btn-info" (click)="toggleJsonView()" *ngIf="issue">
            {{ showJsonView ? 'Hide JSON' : 'Show JSON' }}
          </button>
          <button class="btn btn-primary" (click)="editIssue()" *ngIf="issue">Edit Issue</button>
        </div>
      </div>

      <div *ngIf="loading" class="text-center">
        <div class="loading-spinner"></div>
        Loading issue details...
      </div>

      <div *ngIf="error" class="alert alert-danger">
        {{ error }}
        <button class="btn btn-sm btn-secondary ml-2" (click)="loadIssue()">Retry</button>
      </div>

      <div *ngIf="issue && !loading && !error" class="issue-detail">
        <div class="main-content" [ngClass]="{'with-sidebar': showJsonView}">
          <div class="card">
            <div class="card-header">
              <div class="issue-header">
                <h2>{{ issue.title }}</h2>
                <span class="status-badge" [ngClass]="getStatusClass(issue.status)">
                  {{ issue.status }}
                </span>
              </div>
            </div>
            <div class="card-body">
              <div class="detail-grid">
                <div class="detail-item">
                  <label>ID:</label>
                  <span class="issue-id">#{{ issue.id }}</span>
                </div>
                <div class="detail-item">
                  <label>Priority:</label>
                  <span class="priority-badge" [ngClass]="getPriorityClass(issue.priority)">
                    {{ issue.priority }}
                  </span>
                </div>
                <div class="detail-item">
                  <label>Assignee:</label>
                  <span>{{ issue.assignee }}</span>
                </div>
                <div class="detail-item">
                  <label>Created:</label>
                  <span>{{ issue.createdAt | date:'fullDate' }} at {{ issue.createdAt | date:'shortTime' }}</span>
                </div>
                <div class="detail-item">
                  <label>Last Updated:</label>
                  <span>{{ issue.updatedAt | date:'fullDate' }} at {{ issue.updatedAt | date:'shortTime' }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- JSON Side Drawer -->
        <div class="json-drawer" [ngClass]="{'open': showJsonView}">
          <div class="drawer-header">
            <h3>Issue JSON Data</h3>
            <button class="btn btn-sm btn-secondary" (click)="toggleJsonView()">×</button>
          </div>
          <div class="drawer-content">
            <div class="json-controls">
              <button class="btn btn-sm btn-outline-primary" (click)="copyJsonToClipboard()">
                Copy JSON
              </button>
              <button class="btn btn-sm btn-outline-secondary" (click)="downloadJson()">
                Download JSON
              </button>
            </div>
            <pre class="json-viewer"><code>{{ getFormattedJson() }}</code></pre>
          </div>
        </div>

        <!-- Overlay for mobile -->
        <div class="drawer-overlay" [ngClass]="{'active': showJsonView}" (click)="toggleJsonView()"></div>
      </div>
    </div>
  `,
  styles: [`
    .container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 1rem;
      position: relative;
    }

    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2rem;
    }

    .page-header h1 {
      margin: 0;
      color: #2c3e50;
    }

    .header-actions {
      display: flex;
      gap: 1rem;
    }

    .main-content {
      transition: margin-right 0.3s ease;
    }

    .main-content.with-sidebar {
      margin-right: 400px;
    }

    .json-drawer {
      position: fixed;
      top: 0;
      right: -400px;
      width: 400px;
      height: 100vh;
      background: white;
      border-left: 1px solid #dee2e6;
      box-shadow: -2px 0 10px rgba(0,0,0,0.1);
      z-index: 1000;
      transition: right 0.3s ease;
      display: flex;
      flex-direction: column;
    }

    .json-drawer.open {
      right: 0;
    }

    .drawer-header {
      padding: 1rem;
      border-bottom: 1px solid #dee2e6;
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: #f8f9fa;
    }

    .drawer-header h3 {
      margin: 0;
      font-size: 1.1rem;
      color: #495057;
    }

    .drawer-content {
      flex: 1;
      padding: 1rem;
      overflow-y: auto;
    }

    .json-controls {
      display: flex;
      gap: 0.5rem;
      margin-bottom: 1rem;
    }

    .json-viewer {
      background: #f8f9fa;
      border: 1px solid #dee2e6;
      border-radius: 4px;
      padding: 1rem;
      font-family: 'Courier New', monospace;
      font-size: 0.85rem;
      line-height: 1.4;
      overflow-x: auto;
      white-space: pre-wrap;
      word-break: break-all;
    }

    .json-viewer code {
      background: none;
      color: #495057;
    }

    .drawer-overlay {
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      background: rgba(0,0,0,0.5);
      z-index: 999;
      opacity: 0;
      visibility: hidden;
      transition: opacity 0.3s ease, visibility 0.3s ease;
    }

    .drawer-overlay.active {
      opacity: 1;
      visibility: visible;
    }

    .issue-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .issue-header h2 {
      margin: 0;
      color: #333;
    }

    .detail-grid {
      display: grid;
      gap: 1rem;
      grid-template-columns: 1fr;
    }

    .detail-item {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
    }

    .detail-item label {
      font-weight: 600;
      color: #6c757d;
      font-size: 0.9rem;
    }

    .detail-item span {
      font-size: 1rem;
    }

    .issue-id {
      font-weight: 600;
      color: #007bff;
    }

    .status-badge,
    .priority-badge {
      padding: 0.25rem 0.5rem;
      border-radius: 12px;
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
      display: inline-block;
      text-align: center;
    }

    .status-open {
      background-color: #d4edda;
      color: #155724;
    }

    .status-in-progress {
      background-color: #fff3cd;
      color: #856404;
    }

    .status-closed {
      background-color: #f8d7da;
      color: #721c24;
    }

    .priority-high {
      background-color: #f8d7da;
      color: #721c24;
    }

    .priority-medium {
      background-color: #fff3cd;
      color: #856404;
    }

    .priority-low {
      background-color: #d4edda;
      color: #155724;
    }

    .loading-spinner {
      width: 40px;
      height: 40px;
      border: 4px solid #f3f3f3;
      border-top: 4px solid #007bff;
      border-radius: 50%;
      animation: spin 1s linear infinite;
      margin: 0 auto 1rem;
    }

    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }

    .ml-2 {
      margin-left: 0.5rem;
    }

    @media (max-width: 768px) {
      .page-header {
        flex-direction: column;
        align-items: stretch;
        gap: 1rem;
      }

      .issue-header {
        flex-direction: column;
        align-items: flex-start;
        gap: 0.5rem;
      }

      .main-content.with-sidebar {
        margin-right: 0;
      }

      .json-drawer {
        width: 100vw;
        right: -100vw;
      }

      .json-drawer.open {
        right: 0;
      }
    }

    .btn {
      padding: 0.5rem 1rem;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      font-size: 0.9rem;
      text-decoration: none;
      display: inline-block;
      transition: background-color 0.2s;
    }

    .btn-info {
      background-color: #17a2b8;
      color: white;
    }

    .btn-info:hover {
      background-color: #138496;
    }

    .btn-outline-primary {
      background-color: transparent;
      color: #007bff;
      border: 1px solid #007bff;
    }

    .btn-outline-primary:hover {
      background-color: #007bff;
      color: white;
    }

    .btn-outline-secondary {
      background-color: transparent;
      color: #6c757d;
      border: 1px solid #6c757d;
    }

    .btn-outline-secondary:hover {
      background-color: #6c757d;
      color: white;
    }

    .btn-sm {
      padding: 0.25rem 0.5rem;
      font-size: 0.8rem;
    }
  `]
})
export class IssueDetailComponent implements OnInit {
  issue: Issue | null = null;
  loading = true;
  error: string | null = null;
  showJsonView = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private issuesService: IssuesService
  ) { }

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      const id = +params['id'];
      if (id) {
        this.loadIssue(id);
      }
    });
  }

  loadIssue(id?: number): void {
    const issueId = id || this.issue?.id;
    if (!issueId) return;

    this.loading = true;
    this.error = null;

    this.issuesService.getIssue(issueId).subscribe({
      next: (issue) => {
        this.issue = issue;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading issue:', err);
        this.error = 'Failed to load issue details.';
        this.loading = false;
      }
    });
  }

  getStatusClass(status: string): string {
    return 'status-' + status.toLowerCase().replace(' ', '-');
  }

  getPriorityClass(priority: string): string {
    return 'priority-' + priority.toLowerCase();
  }

  editIssue(): void {
    if (this.issue) {
      this.router.navigate(['/issues', this.issue.id, 'edit']);
    }
  }

  goBack(): void {
    this.router.navigate(['/issues']);
  }

  toggleJsonView(): void {
    this.showJsonView = !this.showJsonView;
  }

  getFormattedJson(): string {
    return this.issue ? JSON.stringify(this.issue, null, 2) : '';
  }

  copyJsonToClipboard(): void {
    if (this.issue) {
      const jsonString = JSON.stringify(this.issue, null, 2);
      navigator.clipboard.writeText(jsonString).then(() => {
        console.log('JSON copied to clipboard');
        // You could add a toast notification here
      }).catch(err => {
        console.error('Failed to copy JSON to clipboard:', err);
      });
    }
  }

  downloadJson(): void {
    if (this.issue) {
      const jsonString = JSON.stringify(this.issue, null, 2);
      const blob = new Blob([jsonString], { type: 'application/json' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `issue-${this.issue.id}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    }
  }
}