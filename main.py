from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from datetime import datetime
from typing import Literal, List, Optional
from enum import Enum
import math

# Enums for Issue fields
class IssueStatus(str, Enum):
    OPEN = "Open"
    IN_PROGRESS = "In Progress"
    CLOSED = "Closed"

class IssuePriority(str, Enum):
    LOW = "Low"
    MEDIUM = "Medium"
    HIGH = "High"

# Create FastAPI instance
app = FastAPI(
    title="Small Issue Tracker API",
    description="A simple issue tracking backend built with FastAPI",
    version="1.0.0"
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins for development
    allow_credentials=False,  # Set to False when using allow_origins=["*"]
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["*"],
)

# Health check response model
class HealthResponse(BaseModel):
    status: str

# Issue model
class Issue(BaseModel):
    id: int
    title: str
    status: IssueStatus
    priority: IssuePriority
    assignee: str
    createdAt: datetime
    updatedAt: datetime

# Issue creation model (without id and timestamps)
class IssueCreate(BaseModel):
    title: str
    status: IssueStatus = IssueStatus.OPEN
    priority: IssuePriority = IssuePriority.MEDIUM
    assignee: str

# Issue update model (all fields optional except id is handled separately)
class IssueUpdate(BaseModel):
    title: Optional[str] = None
    status: Optional[IssueStatus] = None
    priority: Optional[IssuePriority] = None
    assignee: Optional[str] = None

# Pagination response model
class PaginatedIssuesResponse(BaseModel):
    issues: List[Issue]
    total: int
    page: int
    size: int
    total_pages: int
    has_next: bool
    has_previous: bool

# In-memory database
issues_db: List[Issue] = []
next_id = 1

# Initialize with sample data
def initialize_sample_data():
    global next_id
    if not issues_db:  # Only add if database is empty
        from datetime import timedelta
        base_time = datetime.now()
        
        sample_issues = [
            Issue(
                id=1,
                title="Fix login bug",
                status=IssueStatus.OPEN,
                priority=IssuePriority.HIGH,
                assignee="john.doe@example.com",
                createdAt=base_time - timedelta(days=5),
                updatedAt=base_time - timedelta(days=2)
            ),
            Issue(
                id=2,
                title="Add user registration",
                status=IssueStatus.IN_PROGRESS,
                priority=IssuePriority.MEDIUM,
                assignee="jane.smith@example.com",
                createdAt=base_time - timedelta(days=4),
                updatedAt=base_time - timedelta(days=1)
            ),
            Issue(
                id=3,
                title="Update documentation",
                status=IssueStatus.CLOSED,
                priority=IssuePriority.LOW,
                assignee="bob.wilson@example.com",
                createdAt=base_time - timedelta(days=10),
                updatedAt=base_time - timedelta(days=8)
            ),
            Issue(
                id=4,
                title="Implement password reset",
                status=IssueStatus.OPEN,
                priority=IssuePriority.MEDIUM,
                assignee="john.doe@example.com",
                createdAt=base_time - timedelta(days=3),
                updatedAt=base_time - timedelta(days=3)
            ),
            Issue(
                id=5,
                title="Fix responsive design bugs",
                status=IssueStatus.IN_PROGRESS,
                priority=IssuePriority.HIGH,
                assignee="alice.brown@example.com",
                createdAt=base_time - timedelta(days=2),
                updatedAt=base_time
            ),
            Issue(
                id=6,
                title="Add API documentation",
                status=IssueStatus.OPEN,
                priority=IssuePriority.LOW,
                assignee="jane.smith@example.com",
                createdAt=base_time - timedelta(days=1),
                updatedAt=base_time - timedelta(days=1)
            ),
            Issue(
                id=7,
                title="Database performance optimization",
                status=IssueStatus.CLOSED,
                priority=IssuePriority.HIGH,
                assignee="bob.wilson@example.com",
                createdAt=base_time - timedelta(days=15),
                updatedAt=base_time - timedelta(days=12)
            ),
            Issue(
                id=8,
                title="User profile page",
                status=IssueStatus.IN_PROGRESS,
                priority=IssuePriority.MEDIUM,
                assignee="alice.brown@example.com",
                createdAt=base_time - timedelta(hours=12),
                updatedAt=base_time - timedelta(hours=6)
            )
        ]
        issues_db.extend(sample_issues)
        next_id = 9

# Initialize sample data on startup
initialize_sample_data()

@app.get("/health", response_model=HealthResponse)
async def health_check():
    """
    Health check endpoint to verify the API is running
    """
    return {"status": "ok"}

# Root endpoint
@app.get("/")
async def root():
    """
    Root endpoint with basic API information
    """
    return {
        "message": "Welcome to Small Issue Tracker API",
        "version": "1.0.0",
        "endpoints": {
            "health": "/health",
            "docs": "/docs",
            "issues": {
                "list_issues": "GET /issues (with search, filters, sorting, pagination)",
                "list_all_issues": "GET /issues/all",
                "create_issue": "POST /issues",
                "get_issue": "GET /issues/{id}",
                "update_issue": "PUT /issues/{id}",
                "delete_issue": "DELETE /issues/{id}"
            },
            "query_parameters": {
                "search": "?search=bug (search in titles)",
                "filters": "?status=Open&priority=High&assignee=user@example.com",
                "sorting": "?sort_by=createdAt&sort_order=desc",
                "pagination": "?page=1&size=10"
            }
        },
        "database": {
            "type": "in-memory",
            "total_issues": len(issues_db)
        }
    }

# Issue endpoints
@app.get("/issues", response_model=PaginatedIssuesResponse)
async def get_issues(
    # Search parameter
    search: Optional[str] = Query(None, description="Search in issue titles"),
    
    # Filter parameters
    status: Optional[IssueStatus] = Query(None, description="Filter by status"),
    priority: Optional[IssuePriority] = Query(None, description="Filter by priority"),
    assignee: Optional[str] = Query(None, description="Filter by assignee (exact match)"),
    
    # Sorting parameters
    sort_by: Optional[str] = Query("id", description="Sort by field (id, title, status, priority, assignee, createdAt, updatedAt)"),
    sort_order: Optional[str] = Query("asc", description="Sort order (asc, desc)"),
    
    # Pagination parameters
    page: int = Query(1, ge=1, description="Page number (starts from 1)"),
    size: int = Query(10, ge=1, le=100, description="Page size (1-100)")
):
    """
    Get issues with search, filtering, sorting, and pagination support
    
    - **search**: Search text in issue titles (case-insensitive)
    - **status**: Filter by issue status (Open, In Progress, Closed)
    - **priority**: Filter by priority (Low, Medium, High)
    - **assignee**: Filter by exact assignee email
    - **sort_by**: Field to sort by (id, title, status, priority, assignee, createdAt, updatedAt)
    - **sort_order**: Sort direction (asc or desc)
    - **page**: Page number (starts from 1)
    - **size**: Number of items per page (1-100)
    """
    
    # Start with all issues
    filtered_issues = issues_db.copy()
    
    # Apply search filter
    if search:
        search_lower = search.lower()
        filtered_issues = [
            issue for issue in filtered_issues 
            if search_lower in issue.title.lower()
        ]
    
    # Apply status filter
    if status:
        filtered_issues = [
            issue for issue in filtered_issues 
            if issue.status == status
        ]
    
    # Apply priority filter
    if priority:
        filtered_issues = [
            issue for issue in filtered_issues 
            if issue.priority == priority
        ]
    
    # Apply assignee filter
    if assignee:
        filtered_issues = [
            issue for issue in filtered_issues 
            if issue.assignee.lower() == assignee.lower()
        ]
    
    # Apply sorting
    valid_sort_fields = ["id", "title", "status", "priority", "assignee", "createdAt", "updatedAt"]
    if sort_by not in valid_sort_fields:
        raise HTTPException(status_code=400, detail=f"Invalid sort field. Must be one of: {valid_sort_fields}")
    
    reverse_sort = sort_order.lower() == "desc"
    
    try:
        filtered_issues.sort(
            key=lambda x: getattr(x, sort_by),
            reverse=reverse_sort
        )
    except AttributeError:
        raise HTTPException(status_code=400, detail=f"Invalid sort field: {sort_by}")
    
    # Calculate pagination
    total_issues = len(filtered_issues)
    total_pages = math.ceil(total_issues / size) if total_issues > 0 else 1
    
    # Validate page number
    if page > total_pages and total_issues > 0:
        raise HTTPException(status_code=404, detail=f"Page {page} not found. Total pages: {total_pages}")
    
    # Apply pagination
    start_idx = (page - 1) * size
    end_idx = start_idx + size
    paginated_issues = filtered_issues[start_idx:end_idx]
    
    return PaginatedIssuesResponse(
        issues=paginated_issues,
        total=total_issues,
        page=page,
        size=size,
        total_pages=total_pages,
        has_next=page < total_pages,
        has_previous=page > 1
    )

@app.get("/issues/all", response_model=List[Issue])
async def get_all_issues():
    """
    Get all issues without pagination (for backward compatibility)
    """
    return issues_db

@app.get("/issues/{issue_id}", response_model=Issue)
async def get_issue(issue_id: int):
    """
    Get a specific issue by ID
    """
    for issue in issues_db:
        if issue.id == issue_id:
            return issue
    raise HTTPException(status_code=404, detail="Issue not found")

@app.post("/issues", response_model=Issue, status_code=201)
async def create_issue(issue_data: IssueCreate):
    """
    Create a new issue
    """
    global next_id
    now = datetime.now()
    new_issue = Issue(
        id=next_id,
        title=issue_data.title,
        status=issue_data.status,
        priority=issue_data.priority,
        assignee=issue_data.assignee,
        createdAt=now,
        updatedAt=now
    )
    issues_db.append(new_issue)
    next_id += 1
    return new_issue

@app.put("/issues/{issue_id}", response_model=Issue)
async def update_issue(issue_id: int, issue_data: IssueUpdate):
    """
    Update an existing issue
    """
    for i, issue in enumerate(issues_db):
        if issue.id == issue_id:
            # Update only provided fields
            update_data = issue_data.dict(exclude_unset=True)
            updated_issue = issue.copy(update=update_data)
            updated_issue.updatedAt = datetime.now()
            issues_db[i] = updated_issue
            return updated_issue
    
    raise HTTPException(status_code=404, detail="Issue not found")

@app.delete("/issues/{issue_id}")
async def delete_issue(issue_id: int):
    """
    Delete an issue
    """
    for i, issue in enumerate(issues_db):
        if issue.id == issue_id:
            deleted_issue = issues_db.pop(i)
            return {"message": f"Issue '{deleted_issue.title}' deleted successfully"}
    
    raise HTTPException(status_code=404, detail="Issue not found")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)