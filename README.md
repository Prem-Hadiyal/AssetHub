# AssetHub – IT Asset Management System

AssetHub is a full-stack IT Asset Management System built to help organizations manage their IT assets, employees, asset assignments, and maintenance activities from a centralized dashboard.

## Features

### 1. Authentication & Authorization
- User login using JWT authentication.
- Role-based authorization.
- Protected API endpoints.

### 2. Dashboard
- Overview of total assets and employees.
- Available, assigned, under-maintenance, and retired asset counts.
- Asset category distribution.
- Recent assignment history.

### 3. Asset Category Management
- Create and manage asset categories.
- Search and view categories.
- Delete categories.

### 4. Asset Management
- Create, update, and delete assets.
- Search and filter assets.
- Filter by category and asset status.
- Pagination.
- Track asset availability and status.

### 5. Employee Management
- Add and update employees.
- Search and manage employee records.
- Track employee departments and active status.

### 6. Asset Assignment Management
- Assign available assets to employees.
- Return assigned assets.
- View assignment history.
- Prevent unavailable assets from being assigned.
- Prevent assignments to inactive employees.

### 7. Maintenance Management
- Start maintenance for available assets.
- Track maintenance issues and records.
- Complete maintenance with optional maintenance cost.
- Automatically update asset status after maintenance.
- Prevent invalid maintenance operations.

## Tech Stack

**Backend**
- C#
- .NET 10
- ASP.NET Core Web API
- Entity Framework Core
- SQL Server
- JWT Authentication
- Repository Pattern
- Unit of Work

**Frontend**
- React
- TypeScript
- Vite
- Material UI (MUI)
- TanStack Query
- Axios
- React Router

**Tools**
- Visual Studio Code
- Visual Studio
- SQL Server
- Docker
- Postman
- Git & GitHub

## Project Structure

```text
AssetHub/
│
├── src/
│   ├── API/
│   ├── Application/
│   ├── Domain/
│   └── Infrastructure/
│
├── client/
│   ├── src/
│   │   ├── features/
│   │   ├── services/
│   │   ├── types/
│   │   ├── context/
│   │   └── ...
│   └── package.json
│
└── README.md
```

## Getting Started

### Prerequisites

Make sure you have installed:

- .NET 10 SDK
- Node.js and npm
- Docker Desktop
- Git

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd AssetHub
```

### 2. Configure the Database

Start your SQL Server Docker container or use an existing SQL Server instance.

Update the connection string in the backend configuration with your SQL Server details.

Do not commit passwords, private connection strings, JWT secrets, or other sensitive configuration.

### 3. Run Database Migrations

From the project root, run the EF Core migration commands according to your solution's configured DbContext and migrations project.

```bash
dotnet ef database update
```

### 4. Run the Backend

```bash
cd src/API
dotnet watch run --launch-profile https
```

The API is configured to run at:

```text
https://localhost:5001
http://localhost:5000
```

### 5. Run the Frontend

Open another terminal:

```bash
cd client
npm install
npm run dev
```

Open the local URL displayed by Vite in your browser.

## API Modules

| Module | Operations |
|---|---|
| Authentication | Login |
| Dashboard | Get dashboard summary |
| Categories | Get, Create, Delete |
| Assets | Get, Create, Update, Delete |
| Employees | Get, Create, Update, Delete |
| Assignments | Get, Assign, Return |
| Maintenance | Get, Start, Complete |

## Validation & Business Rules

- Only authorized administrators can access protected management APIs.
- An asset must be available before it can be assigned.
- Inactive employees cannot receive asset assignments.
- Assets under maintenance cannot be assigned.
- Maintenance can only be started for eligible assets.
- Completed maintenance records cannot be completed again.
- Asset status is updated when assignments and maintenance operations are performed.

## Purpose

This project was developed as a practical full-stack application to understand and implement backend development concepts, REST APIs, database management, authentication, authorization, and frontend-backend integration using the .NET and React ecosystem.

## Author

Developed as a personal portfolio project.

## Screenshots

### Dashboard
![Dashboard](screenshots/dashboard.png)

### Asset Management
![Assets](screenshots/assets.png)

### Employee Management
![Employees](screenshots/employees.png)

### Asset Assignments
![Assignments](screenshots/assignments.png)

### Maintenance Management
![Maintenance](screenshots/maintenance.png)