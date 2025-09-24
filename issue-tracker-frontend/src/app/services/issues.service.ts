import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

// Issue model interface
export interface Issue {
  id: number;
  title: string;
  status: 'Open' | 'In Progress' | 'Closed';
  priority: 'Low' | 'Medium' | 'High';
  assignee: string;
  createdAt: string;
  updatedAt: string;
}

// Issue creation interface
export interface IssueCreate {
  title: string;
  status: 'Open' | 'In Progress' | 'Closed';
  priority: 'Low' | 'Medium' | 'High';
  assignee: string;
}

// Issue update interface
export interface IssueUpdate {
  title?: string;
  status?: 'Open' | 'In Progress' | 'Closed';
  priority?: 'Low' | 'Medium' | 'High';
  assignee?: string;
}

// Paginated response interface
export interface PaginatedIssuesResponse {
  issues: Issue[];
  total: number;
  page: number;
  size: number;
  total_pages: number;
  has_next: boolean;
  has_previous: boolean;
}

// Query parameters interface
export interface IssueQueryParams {
  search?: string;
  status?: 'Open' | 'In Progress' | 'Closed';
  priority?: 'Low' | 'Medium' | 'High';
  assignee?: string;
  sort_by?: 'id' | 'title' | 'status' | 'priority' | 'assignee' | 'createdAt' | 'updatedAt';
  sort_order?: 'asc' | 'desc';
  page?: number;
  size?: number;
}

@Injectable({
  providedIn: 'root'
})
export class IssuesService {
  private readonly baseUrl = 'http://localhost:8001';

  constructor(private http: HttpClient) { }

  /**
   * Get issues with search, filtering, sorting, and pagination
   */
  getIssues(params?: IssueQueryParams): Observable<PaginatedIssuesResponse> {
    let httpParams = new HttpParams();
    
    if (params) {
      Object.keys(params).forEach(key => {
        const value = (params as any)[key];
        if (value !== undefined && value !== null) {
          httpParams = httpParams.set(key, value.toString());
        }
      });
    }

    return this.http.get<PaginatedIssuesResponse>(`${this.baseUrl}/issues`, { params: httpParams });
  }

  /**
   * Get all issues without pagination
   */
  getAllIssues(): Observable<Issue[]> {
    return this.http.get<Issue[]>(`${this.baseUrl}/issues/all`);
  }

  /**
   * Get a specific issue by ID
   */
  getIssue(id: number): Observable<Issue> {
    return this.http.get<Issue>(`${this.baseUrl}/issues/${id}`);
  }

  /**
   * Create a new issue
   */
  createIssue(issue: IssueCreate): Observable<Issue> {
    return this.http.post<Issue>(`${this.baseUrl}/issues`, issue);
  }

  /**
   * Update an existing issue
   */
  updateIssue(id: number, issue: IssueUpdate): Observable<Issue> {
    return this.http.put<Issue>(`${this.baseUrl}/issues/${id}`, issue);
  }

  /**
   * Delete an issue
   */
  deleteIssue(id: number): Observable<{message: string}> {
    return this.http.delete<{message: string}>(`${this.baseUrl}/issues/${id}`);
  }

  /**
   * Check API health
   */
  checkHealth(): Observable<{status: string}> {
    return this.http.get<{status: string}>(`${this.baseUrl}/health`);
  }
}