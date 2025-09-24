import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { IssuesService, Issue, PaginatedIssuesResponse, IssueQueryParams } from '../../services/issues.service';

@Component({
  selector: 'app-issues-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container">
      <!-- Header with Create Button -->
      <div class="page-header">
        <h1>Issues Management</h1>
        <button class="btn btn-primary" (click)="createIssue()">
          <i class="icon">+</i> Create Issue
        </button>
      </div>

      <!-- Filters Section -->
      <div class="card">
        <div class="card-header">
          <h3>Filters & Search</h3>
        </div>
        <div class="card-body">
          <div class="filters-row">
            <!-- Search Box -->
            <div class="form-group">
              <label class="form-label">Search Title</label>
              <input 
                type="text" 
                class="form-control" 
                placeholder="Search issues..."
                [(ngModel)]="searchTitle"
                (input)="onSearchChange()"
              >
            </div>

            <!-- Status Filter -->
            <div class="form-group">
              <label class="form-label">Status</label>
              <select class="form-control" [(ngModel)]="filterStatus" (change)="onFilterChange()">
                <option value="">All Statuses</option>
                <option value="Open">Open</option>
                <option value="In Progress">In Progress</option>
                <option value="Closed">Closed</option>
              </select>
            </div>

            <!-- Priority Filter -->
            <div class="form-group">
              <label class="form-label">Priority</label>
              <select class="form-control" [(ngModel)]="filterPriority" (change)="onFilterChange()">
                <option value="">All Priorities</option>
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>

            <!-- Assignee Filter -->
            <div class="form-group">
              <label class="form-label">Assignee</label>
              <select class="form-control" [(ngModel)]="filterAssignee" (change)="onFilterChange()">
                <option value="">All Assignees</option>
                <option *ngFor="let assignee of uniqueAssignees" [value]="assignee">{{assignee}}</option>
              </select>
            </div>

            <!-- Clear Filters Button -->
            <div class="form-group">
              <label class="form-label">&nbsp;</label>
              <button class="btn btn-secondary" (click)="clearFilters()">Clear Filters</button>
            </div>
          </div>
        </div>
      </div>

      <!-- Issues Table -->
      <div class="card">
        <div class="card-header">
          <div class="table-header">
            <h3>Issues ({{ issuesResponse?.total || 0 }} total)</h3>
            <div class="table-controls">
              <span>Show:</span>
              <select class="form-control inline" [(ngModel)]="pageSize" (change)="onPageSizeChange()">
                <option value="5">5</option>
                <option value="10">10</option>
                <option value="25">25</option>
                <option value="50">50</option>
              </select>
              <span>per page</span>
            </div>
          </div>
        </div>
        
        <div class="card-body">
          <div *ngIf="loading" class="text-center">
            <div class="loading-spinner"></div>
            Loading issues...
          </div>
          
          <div *ngIf="error" class="alert alert-danger">
            {{ error }}
            <button class="btn btn-sm btn-secondary ml-2" (click)="loadIssues()">Retry</button>
          </div>
          
          <div *ngIf="!loading && !error">
            <div class="table-responsive">
              <table class="issues-table">
                <thead>
                  <tr>
                    <th (click)="sortBy('id')" class="sortable">
                      ID <span class="sort-indicator" [ngClass]="getSortClass('id')">⇅</span>
                    </th>
                    <th (click)="sortBy('title')" class="sortable">
                      Title <span class="sort-indicator" [ngClass]="getSortClass('title')">⇅</span>
                    </th>
                    <th (click)="sortBy('status')" class="sortable">
                      Status <span class="sort-indicator" [ngClass]="getSortClass('status')">⇅</span>
                    </th>
                    <th (click)="sortBy('priority')" class="sortable">
                      Priority <span class="sort-indicator" [ngClass]="getSortClass('priority')">⇅</span>
                    </th>
                    <th (click)="sortBy('assignee')" class="sortable">
                      Assignee <span class="sort-indicator" [ngClass]="getSortClass('assignee')">⇅</span>
                    </th>
                    <th (click)="sortBy('updatedAt')" class="sortable">
                      Updated <span class="sort-indicator" [ngClass]="getSortClass('updatedAt')">⇅</span>
                    </th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let issue of issues" 
                      class="issue-row" 
                      (click)="viewIssue(issue.id)"
                      [attr.data-id]="issue.id">
                    <td class="id-cell">{{ issue.id }}</td>
                    <td class="title-cell">
                      <div class="title-content">{{ issue.title }}</div>
                    </td>
                    <td>
                      <span class="status-badge" [ngClass]="getStatusClass(issue.status)">
                        {{ issue.status }}
                      </span>
                    </td>
                    <td>
                      <span class="priority-badge" [ngClass]="getPriorityClass(issue.priority)">
                        {{ issue.priority }}
                      </span>
                    </td>
                    <td class="assignee-cell">{{ issue.assignee }}</td>
                    <td class="date-cell">{{ issue.updatedAt | date:'MMM d, y, h:mm a' }}</td>
                    <td class="actions-cell" (click)="$event.stopPropagation()">
                      <button class="btn btn-sm btn-primary" (click)="editIssue(issue.id)">
                        <i class="icon">✏️</i>
                      </button>
                    </td>
                  </tr>
                  <tr *ngIf="issues.length === 0" class="no-data">
                    <td colspan="7" class="text-center">
                      <div class="no-data-message">
                        <h4>No issues found</h4>
                        <p>Try adjusting your filters or <button class="btn btn-link" (click)="createIssue()">create a new issue</button></p>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <!-- Pagination -->
            <div class="pagination-container" *ngIf="issuesResponse && issuesResponse.total_pages > 1">
              <div class="pagination-info">
                Showing {{ getStartRecord() }}-{{ getEndRecord() }} of {{ issuesResponse.total }} issues
              </div>
              <div class="pagination-controls">
                <button 
                  class="btn btn-sm btn-secondary" 
                  [disabled]="!issuesResponse.has_previous"
                  (click)="goToPage(1)">
                  First
                </button>
                <button 
                  class="btn btn-sm btn-secondary" 
                  [disabled]="!issuesResponse.has_previous"
                  (click)="goToPage(currentPage - 1)">
                  Previous
                </button>
                
                <span class="pagination-pages">
                  <button 
                    *ngFor="let page of getVisiblePages()" 
                    class="btn btn-sm"
                    [ngClass]="page === currentPage ? 'btn-primary' : 'btn-secondary'"
                    (click)="goToPage(page)">
                    {{ page }}
                  </button>
                </span>
                
                <button 
                  class="btn btn-sm btn-secondary" 
                  [disabled]="!issuesResponse.has_next"
                  (click)="goToPage(currentPage + 1)">
                  Next
                </button>
                <button 
                  class="btn btn-sm btn-secondary" 
                  [disabled]="!issuesResponse.has_next"
                  (click)="goToPage(issuesResponse.total_pages)">
                  Last
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .container {
      max-width: 1400px;
      margin: 0 auto;
      padding: 1rem;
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

    .filters-row {
      display: grid;
      grid-template-columns: 2fr 1fr 1fr 1.5fr auto;
      gap: 1rem;
      align-items: end;
    }

    .table-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .table-header h3 {
      margin: 0;
    }

    .table-controls {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .table-controls .form-control.inline {
      width: auto;
      display: inline-block;
    }

    .table-responsive {
      overflow-x: auto;
    }

    .issues-table {
      width: 100%;
      border-collapse: collapse;
      margin: 1rem 0;
    }

    .issues-table th,
    .issues-table td {
      padding: 0.75rem;
      text-align: left;
      border-bottom: 1px solid #dee2e6;
    }

    .issues-table th {
      background-color: #f8f9fa;
      font-weight: 600;
      color: #495057;
    }

    .issues-table th.sortable {
      cursor: pointer;
      user-select: none;
      position: relative;
    }

    .issues-table th.sortable:hover {
      background-color: #e9ecef;
    }

    .sort-indicator {
      opacity: 0.3;
      margin-left: 0.5rem;
    }

    .sort-indicator.asc {
      opacity: 1;
      transform: rotate(180deg);
    }

    .sort-indicator.desc {
      opacity: 1;
    }

    .issue-row {
      cursor: pointer;
      transition: background-color 0.2s;
    }

    .issue-row:hover {
      background-color: #f8f9fa;
    }

    .id-cell {
      font-weight: 600;
      color: #6c757d;
      width: 60px;
    }

    .title-cell {
      min-width: 200px;
      max-width: 300px;
    }

    .title-content {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .assignee-cell {
      min-width: 150px;
    }

    .date-cell {
      white-space: nowrap;
      color: #6c757d;
      font-size: 0.9rem;
    }

    .actions-cell {
      width: 80px;
      text-align: center;
    }

    .status-badge,
    .priority-badge {
      padding: 0.25rem 0.5rem;
      border-radius: 12px;
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
      display: inline-block;
      min-width: 70px;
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

    .pagination-container {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 1rem;
      padding: 1rem 0;
      border-top: 1px solid #dee2e6;
    }

    .pagination-info {
      color: #6c757d;
      font-size: 0.9rem;
    }

    .pagination-controls {
      display: flex;
      gap: 0.5rem;
      align-items: center;
    }

    .pagination-pages {
      display: flex;
      gap: 0.25rem;
    }

    .no-data {
      height: 200px;
    }

    .no-data-message {
      padding: 2rem;
    }

    .no-data-message h4 {
      margin-bottom: 0.5rem;
      color: #6c757d;
    }

    .no-data-message p {
      color: #6c757d;
      margin: 0;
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

    .icon {
      font-style: normal;
      display: inline-block;
      margin-right: 0.25rem;
    }

    .btn-link {
      background: none;
      border: none;
      color: #007bff;
      text-decoration: underline;
      cursor: pointer;
    }

    .ml-2 {
      margin-left: 0.5rem;
    }

    @media (max-width: 768px) {
      .filters-row {
        grid-template-columns: 1fr;
        gap: 0.5rem;
      }
      
      .page-header {
        flex-direction: column;
        align-items: stretch;
        gap: 1rem;
      }

      .pagination-container {
        flex-direction: column;
        gap: 1rem;
      }
    }
  `]
})
export class IssuesListComponent implements OnInit {
  issues: Issue[] = [];
  issuesResponse: PaginatedIssuesResponse | null = null;
  uniqueAssignees: string[] = [];
  loading = true;
  error: string | null = null;

  // Filter and search properties
  searchTitle = '';
  filterStatus = '';
  filterPriority = '';
  filterAssignee = '';

  // Sorting properties
  sortField = 'id';
  sortOrder: 'asc' | 'desc' = 'asc';

  // Pagination properties
  currentPage = 1;
  pageSize = 10;

  // Debounce timer for search
  private searchTimer: any;

  constructor(
    private issuesService: IssuesService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.loadIssues();
    this.loadUniqueAssignees();
  }

  loadIssues(): void {
    this.loading = true;
    this.error = null;

    const params: IssueQueryParams = {
      page: this.currentPage,
      size: this.pageSize,
      sort_by: this.sortField as any,
      sort_order: this.sortOrder
    };

    if (this.searchTitle) params.search = this.searchTitle;
    if (this.filterStatus) params.status = this.filterStatus as any;
    if (this.filterPriority) params.priority = this.filterPriority as any;
    if (this.filterAssignee) params.assignee = this.filterAssignee;

    this.issuesService.getIssues(params).subscribe({
      next: (response) => {
        this.issuesResponse = response;
        this.issues = response.issues;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading issues:', err);
        this.error = 'Failed to load issues. Make sure the backend is running on http://localhost:8000';
        this.loading = false;
      }
    });
  }

  loadUniqueAssignees(): void {
    this.issuesService.getAllIssues().subscribe({
      next: (issues) => {
        this.uniqueAssignees = [...new Set(issues.map(issue => issue.assignee))].sort();
      },
      error: (err) => {
        console.error('Error loading assignees:', err);
      }
    });
  }

  onSearchChange(): void {
    clearTimeout(this.searchTimer);
    this.searchTimer = setTimeout(() => {
      this.currentPage = 1;
      this.loadIssues();
    }, 500);
  }

  onFilterChange(): void {
    this.currentPage = 1;
    this.loadIssues();
  }

  onPageSizeChange(): void {
    this.currentPage = 1;
    this.loadIssues();
  }

  clearFilters(): void {
    this.searchTitle = '';
    this.filterStatus = '';
    this.filterPriority = '';
    this.filterAssignee = '';
    this.currentPage = 1;
    this.loadIssues();
  }

  sortBy(field: string): void {
    if (this.sortField === field) {
      this.sortOrder = this.sortOrder === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortField = field;
      this.sortOrder = 'asc';
    }
    this.loadIssues();
  }

  getSortClass(field: string): string {
    if (this.sortField !== field) return '';
    return this.sortOrder;
  }

  getStatusClass(status: string): string {
    return 'status-' + status.toLowerCase().replace(' ', '-');
  }

  getPriorityClass(priority: string): string {
    return 'priority-' + priority.toLowerCase();
  }

  goToPage(page: number): void {
    this.currentPage = page;
    this.loadIssues();
  }

  getVisiblePages(): number[] {
    if (!this.issuesResponse) return [];
    
    const totalPages = this.issuesResponse.total_pages;
    const current = this.currentPage;
    const delta = 2;
    
    let start = Math.max(1, current - delta);
    let end = Math.min(totalPages, current + delta);
    
    if (end - start < 4) {
      if (start === 1) {
        end = Math.min(totalPages, start + 4);
      } else {
        start = Math.max(1, end - 4);
      }
    }
    
    const pages = [];
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    return pages;
  }

  getStartRecord(): number {
    if (!this.issuesResponse || this.issues.length === 0) return 0;
    return (this.currentPage - 1) * this.pageSize + 1;
  }

  getEndRecord(): number {
    if (!this.issuesResponse || this.issues.length === 0) return 0;
    return Math.min(this.currentPage * this.pageSize, this.issuesResponse.total);
  }

  viewIssue(id: number): void {
    this.router.navigate(['/issues', id]);
  }

  editIssue(id: number): void {
    this.router.navigate(['/issues', id, 'edit']);
  }

  createIssue(): void {
    this.router.navigate(['/issues/new']);
  }
}