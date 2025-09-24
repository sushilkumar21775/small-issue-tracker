# Small Issue Tracker

A complete issue tracking application built with FastAPI backend and Angular frontend, meeting all assignment requirements.

## 📋 Assignment Requirements ✅

This project fulfills all specified requirements:

### Backend (Python FastAPI)
- ✅ **GET /health** - Health check endpoint returning `{"status": "ok"}`
- ✅ **GET /issues** - List issues with pagination, search, filtering, and sorting
- ✅ **GET /issues/{id}** - Get single issue by ID
- ✅ **POST /issues** - Create new issue with auto-generated fields
- ✅ **PUT /issues/{id}** - Update existing issue with timestamp tracking

### Frontend (Angular)
- ✅ **Table Display** - Issues displayed in responsive table format
- ✅ **Search & Filters** - Filter by title, description, status, priority, and assignee
- ✅ **Sorting** - Sort by any column (id, title, status, priority, etc.)
- ✅ **Pagination** - Navigate through pages of issues
- ✅ **Create/Edit Forms** - Add and modify issues
- ✅ **JSON Detail View** - Side drawer showing complete issue data in JSON format

## Tech Stack

### Backend
- **FastAPI** - Modern Python web framework
- **Pydantic** - Data validation and serialization
- **Uvicorn** - ASGI server
- **Python 3.10+**

### Frontend
- **Angular 18** - Modern web framework
- **TypeScript** - Type-safe JavaScript
- **Angular CLI** - Development tools
- **Responsive CSS** - Mobile-first design

## Prerequisites

### Backend Requirements
- Python 3.10 or higher
- pip (Python package manager)

### Frontend Requirements
- Node.js 18 or higher
- npm (Node package manager)
- Angular CLI (`npm install -g @angular/cli`)

## Project Structure

```
e:\small issue tracker\
├── main.py                     # FastAPI backend application
├── requirements.txt            # Python dependencies
├── start-servers.bat          # Batch file to start both servers
├── stop-servers.bat           # Batch file to stop servers
├── SERVER_INFO.md             # Server status information
├── README.md                  # This file
└── issue-tracker-frontend/    # Angular frontend
    ├── src/
    │   ├── app/
    │   │   ├── components/     # Angular components
    │   │   ├── services/       # API services
    │   │   └── app.routes.ts   # Route configuration
    │   ├── styles.css          # Global styles
    │   └── index.html          # Main HTML file
    ├── package.json            # Node dependencies
    └── angular.json            # Angular configuration
```

## Installation & Setup

### 1. Clone/Download the Project
```bash
# Navigate to your project directory
cd "e:\small issue tracker"
```

### 2. Backend Setup

#### Install Python Dependencies
```bash
# Install required packages
pip install fastapi uvicorn pydantic
```

#### Start Backend Server
```bash
# Run the FastAPI server
uvicorn main:app --reload
```

The backend will be available at: `http://localhost:8000`

### 3. Frontend Setup

#### Navigate to Frontend Directory
```bash
cd issue-tracker-frontend
```

#### Install Node Dependencies
```bash
# Install Angular and dependencies
npm install
```

#### Start Frontend Server
```bash
# Run the Angular development server
ng serve
```

The frontend will be available at: `http://localhost:4200`

## Quick Start (Both Servers)

### Option 1: Manual Start
1. **Terminal 1 - Backend:**
   ```bash
   cd "e:\small issue tracker"
   uvicorn main:app --reload
   ```

2. **Terminal 2 - Frontend:**
   ```bash
   cd "e:\small issue tracker\issue-tracker-frontend"
   ng serve
   ```

### Option 2: Using Batch Files
Run the provided batch file to start both servers:
```bash
# Windows only
start-servers.bat
```

## Usage

1. **Access the Application**: Open your browser and go to `http://localhost:4200`

2. **View Issues**: The main page displays all issues with search and filter options

3. **Create New Issue**: Click "New Issue" to add a new issue with:
   - Title (required)
   - Status: Open, In Progress, or Closed
   - Priority: Low, Medium, or High
   - Assignee email

4. **Edit Issues**: Click on any issue to view details or click "Edit" to modify

5. **Search & Filter**: Use the search bar and filter dropdowns to find specific issues

## API Endpoints

**API Documentation:** Once the backend is running, visit `http://localhost:8000/docs` for interactive API documentation (Swagger UI).

### System Endpoints
- **GET /** - Root endpoint with API information
- **GET /health** - Health check endpoint that returns `{"status": "ok"}`
- **GET /docs** - Interactive API documentation (Swagger UI)
- **GET /redoc** - Alternative API documentation

### Issue Endpoints
- **GET /issues** - Get issues with search, filters, sorting, and pagination
- **POST /issues** - Create a new issue (auto-generates id, createdAt, updatedAt)
- **GET /issues/{id}** - Get a specific issue by ID
- **PUT /issues/{id}** - Update an existing issue (auto-updates updatedAt)
- **DELETE /issues/{id}** - Delete an issue

## Development

### Backend Development
- FastAPI automatically reloads when files change (with `--reload` flag)
- API documentation available at `/docs` endpoint
- Health check available at `/health` endpoint

### Frontend Development
- Angular CLI provides hot reload during development
- Run `ng build` to build for production
- Run `ng test` to execute unit tests

## Troubleshooting

### Common Issues

1. **Port Already in Use**
   - Backend: Change port with `uvicorn main:app --reload --port 8001`
   - Frontend: Change port with `ng serve --port 4201`

2. **CORS Issues**
   - Backend includes CORS middleware for frontend communication
   - Ensure both servers are running on correct ports

3. **Dependencies Not Found**
   - Backend: Run `pip install fastapi uvicorn pydantic`
   - Frontend: Run `npm install` in the frontend directory

4. **Angular CLI Not Found**
   - Install globally: `npm install -g @angular/cli`

### Server Status Check
- Backend health: `http://localhost:8000/health`
- Frontend status: Check browser console for errors

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test both backend and frontend
5. Submit a pull request

## License

This project is open source and available under the MIT License.

---

**Quick Commands Reference:**
```bash
# Backend
uvicorn main:app --reload

# Frontend  
ng serve

# Both (Windows)
start-servers.bat
```

For support or questions, please check the troubleshooting section above.
- `status` - Filter by status (Open, In Progress, Closed)
- `priority` - Filter by priority (Low, Medium, High)  
- `assignee` - Filter by exact assignee email
  - Example: `/issues?status=Open&priority=High`

**Sorting:**
- `sort_by` - Sort by field (id, title, status, priority, assignee, createdAt, updatedAt)
- `sort_order` - Sort direction (asc, desc)
  - Example: `/issues?sort_by=createdAt&sort_order=desc`

**Pagination:**
- `page` - Page number (starts from 1)
- `size` - Items per page (1-100)
  - Example: `/issues?page=1&size=5`

**Combined Example:**
```
GET /issues?search=bug&status=Open&priority=High&sort_by=createdAt&sort_order=desc&page=1&size=10
```

## Issue Model

The Issue model contains the following fields:

```json
{
  "id": "integer",
  "title": "string",
  "status": "Open | In Progress | Closed",
  "priority": "Low | Medium | High", 
  "assignee": "string",
  "createdAt": "datetime",
  "updatedAt": "datetime"
}
```

### Creating an Issue

When creating a new issue, use the following structure (id, createdAt, and updatedAt are auto-generated):

```json
{
  "title": "Issue title",
  "status": "Open",
  "priority": "Medium",
  "assignee": "user@example.com"
}
```

### Updating an Issue

When updating an issue, all fields are optional except the issue ID in the URL:

```json
{
  "title": "Updated title",
  "status": "In Progress",
  "priority": "High",
  "assignee": "newuser@example.com"
}
```

## Usage

Once the server is running, you can:

1. Visit http://localhost:8000 to see the root endpoint
2. Visit http://localhost:8000/health to check the health endpoint
3. Visit http://localhost:8000/issues to see all issues
4. Visit http://localhost:8000/docs to explore the interactive API documentation

## Testing

Run the test scripts to verify everything is working:

```powershell
# Test basic endpoints
python test_api.py

# Test basic Issue endpoints
python test_issues.py

# Test enhanced Issue endpoints (search, filters, sorting, pagination)
python test_enhanced_api.py

# Demo the enhanced features
python demo_enhanced.py
```

## Dependencies

- **FastAPI**: Modern, fast web framework for building APIs
- **Uvicorn**: ASGI server for running the application
- **Pydantic**: Data validation and settings management