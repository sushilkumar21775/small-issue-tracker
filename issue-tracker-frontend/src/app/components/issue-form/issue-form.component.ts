import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { IssuesService, Issue, IssueCreate, IssueUpdate } from '../../services/issues.service';

@Component({
  selector: 'app-issue-form',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="container">
      <div class="page-header">
        <h1>{{ isEditMode ? 'Edit Issue' : 'Create New Issue' }}</h1>
        <button class="btn btn-secondary" (click)="goBack()">← Cancel</button>
      </div>

      <div *ngIf="loading" class="text-center">
        <div class="loading-spinner"></div>
        Loading...
      </div>

      <div *ngIf="error" class="alert alert-danger">
        {{ error }}
      </div>

      <form *ngIf="!loading" (ngSubmit)="onSubmit()" #issueForm="ngForm" class="issue-form">
        <div class="card">
          <div class="card-header">
            <h3>Issue Information</h3>
          </div>
          <div class="card-body">
            <div class="form-group">
              <label class="form-label" for="title">Title *</label>
              <input 
                type="text" 
                id="title"
                name="title"
                class="form-control" 
                placeholder="Enter issue title"
                [(ngModel)]="formData.title"
                required
                #title="ngModel"
              >
              <div *ngIf="title.invalid && title.touched" class="error-message">
                Title is required
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label class="form-label" for="status">Status</label>
                <select 
                  id="status"
                  name="status"
                  class="form-control" 
                  [(ngModel)]="formData.status"
                  required
                >
                  <option value="Open">Open</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Closed">Closed</option>
                </select>
              </div>

              <div class="form-group">
                <label class="form-label" for="priority">Priority</label>
                <select 
                  id="priority"
                  name="priority"
                  class="form-control" 
                  [(ngModel)]="formData.priority"
                  required
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>
            </div>

            <div class="form-group">
              <label class="form-label" for="assignee">Assignee *</label>
              <input 
                type="email" 
                id="assignee"
                name="assignee"
                class="form-control" 
                placeholder="Enter assignee email"
                [(ngModel)]="formData.assignee"
                required
                email
                #assignee="ngModel"
              >
              <div *ngIf="assignee.invalid && assignee.touched" class="error-message">
                <div *ngIf="assignee.errors?.['required']">Assignee is required</div>
                <div *ngIf="assignee.errors?.['email']">Please enter a valid email address</div>
              </div>
            </div>

            <div class="form-actions">
              <button 
                type="submit" 
                class="btn btn-primary"
                [disabled]="issueForm.invalid || submitting"
              >
                <span *ngIf="submitting" class="spinner"></span>
                {{ submitting ? 'Saving...' : (isEditMode ? 'Update Issue' : 'Create Issue') }}
              </button>
              <button type="button" class="btn btn-secondary" (click)="goBack()">
                Cancel
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  `,
  styles: [`
    .container {
      max-width: 600px;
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

    .issue-form {
      margin-bottom: 2rem;
    }

    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;
    }

    .form-group {
      margin-bottom: 1.5rem;
    }

    .form-label {
      display: block;
      margin-bottom: 0.5rem;
      font-weight: 600;
      color: #495057;
    }

    .form-control {
      width: 100%;
      padding: 0.75rem;
      border: 1px solid #ced4da;
      border-radius: 4px;
      font-size: 1rem;
      transition: border-color 0.15s ease-in-out, box-shadow 0.15s ease-in-out;
    }

    .form-control:focus {
      outline: none;
      border-color: #007bff;
      box-shadow: 0 0 0 2px rgba(0,123,255,0.25);
    }

    .form-control.ng-invalid.ng-touched {
      border-color: #dc3545;
    }

    .error-message {
      color: #dc3545;
      font-size: 0.875rem;
      margin-top: 0.25rem;
    }

    .form-actions {
      display: flex;
      gap: 1rem;
      margin-top: 2rem;
      padding-top: 1rem;
      border-top: 1px solid #dee2e6;
    }

    .spinner {
      width: 14px;
      height: 14px;
      border: 2px solid #ffffff;
      border-top: 2px solid transparent;
      border-radius: 50%;
      animation: spin 1s linear infinite;
      display: inline-block;
      margin-right: 0.5rem;
    }

    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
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

    .alert {
      padding: 1rem;
      border-radius: 4px;
      margin-bottom: 1rem;
    }

    .alert-danger {
      background-color: #f8d7da;
      color: #721c24;
      border: 1px solid #f5c6cb;
    }

    @media (max-width: 768px) {
      .page-header {
        flex-direction: column;
        align-items: stretch;
        gap: 1rem;
      }

      .form-row {
        grid-template-columns: 1fr;
      }

      .form-actions {
        flex-direction: column;
      }
    }
  `]
})
export class IssueFormComponent implements OnInit {
  isEditMode = false;
  loading = false;
  submitting = false;
  error: string | null = null;
  issueId: number | null = null;

  formData: IssueCreate = {
    title: '',
    status: 'Open',
    priority: 'Medium',
    assignee: ''
  };

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private issuesService: IssuesService
  ) { }

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      const id = +params['id'];
      if (id && !isNaN(id)) {
        this.isEditMode = true;
        this.issueId = id;
        this.loadIssue(id);
      }
    });
  }

  loadIssue(id: number): void {
    this.loading = true;
    this.error = null;

    this.issuesService.getIssue(id).subscribe({
      next: (issue) => {
        this.formData = {
          title: issue.title,
          status: issue.status,
          priority: issue.priority,
          assignee: issue.assignee
        };
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading issue:', err);
        this.error = 'Failed to load issue for editing.';
        this.loading = false;
      }
    });
  }

  onSubmit(): void {
    if (this.submitting) return;

    this.submitting = true;
    this.error = null;

    if (this.isEditMode && this.issueId) {
      this.updateIssue();
    } else {
      this.createIssue();
    }
  }

  createIssue(): void {
    this.issuesService.createIssue(this.formData).subscribe({
      next: (issue) => {
        console.log('Issue created successfully:', issue);
        this.submitting = false;
        // Redirect back to issues list as requested
        this.router.navigate(['/issues']);
      },
      error: (err) => {
        console.error('Error creating issue:', err);
        console.error('Error status:', err.status);
        console.error('Error message:', err.message);
        console.error('Full error:', err);
        this.error = 'Failed to create issue. Please try again.';
        this.submitting = false;
      }
    });
  }

  updateIssue(): void {
    if (!this.issueId) return;

    const updateData: IssueUpdate = {
      title: this.formData.title,
      status: this.formData.status,
      priority: this.formData.priority,
      assignee: this.formData.assignee
    };

    this.issuesService.updateIssue(this.issueId, updateData).subscribe({
      next: (issue) => {
        this.submitting = false;
        // Redirect back to issues list as requested
        this.router.navigate(['/issues']);
      },
      error: (err) => {
        console.error('Error updating issue:', err);
        this.error = 'Failed to update issue. Please try again.';
        this.submitting = false;
      }
    });
  }

  goBack(): void {
    if (this.isEditMode && this.issueId) {
      this.router.navigate(['/issues', this.issueId]);
    } else {
      this.router.navigate(['/issues']);
    }
  }
}