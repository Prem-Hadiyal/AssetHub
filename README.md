# AssetHub – IT Asset Management System

AssetHub is a backend-focused IT Asset Management System built using ASP.NET Core Web API and SQL Server. It helps organizations manage IT assets, employees, asset assignments, categories, and maintenance records.

The project follows Clean Architecture principles and implements JWT-based authentication and role-based authorization.

## Features

- **Asset Management:** Create, view, update, and delete IT assets.
- **Category Management:** Organize assets into categories.
- **Employee Management:** Manage employee information.
- **Asset Assignment:** Assign assets to employees and process returns.
- **Maintenance Management:** Track maintenance records and completion status.
- **Authentication:** Register and login using JWT authentication.
- **Password Security:** Passwords are securely hashed using ASP.NET Core Identity's PasswordHasher.
- **Role-Based Authorization:** Separate permissions for Admin and Employee.
- **Validation:** Input validation using Data Annotations.
- **Global Exception Handling:** Centralized handling of unexpected API errors.
- **Pagination:** Paginated asset listing.

## Tech Stack

| Area | Technology |
|---|---|
| Backend | C#, ASP.NET Core 10 Web API |
| Architecture | Clean Architecture |
| ORM | Entity Framework Core 10 |
| Database | Microsoft SQL Server |
| Authentication | JWT Bearer Authentication |
| Password Hashing | ASP.NET Core Identity |
| API Documentation | OpenAPI |
| Containerization | Docker |
| API Testing | Postman |

## Architecture

The solution is organized into four main projects:

```text
AssetHub/
│
├── src/
│   ├── Domain/
│   │   ├── Entities/
│   │   └── Enums/
│   │
│   ├── Application/
│   │   ├── DTOs/
│   │   ├── Interfaces/
│   │   ├── Services/
│   │   └── Results/
│   │
│   ├── Infrastructure/
│   │   ├── Data/
│   │   ├── Repositories/
│   │   └── Services/
│   │
│   └── API/
│       ├── Controllers/
│       ├── Exceptions/
│       ├── Models/
│       └── Program.cs/
│
└── README.md
```

### Project Responsibilities

- **Domain:** Contains business entities and enums.
- **Application:** Contains DTOs, interfaces, business services, and operation results.
- **Infrastructure:** Implements repositories, database access, and external service implementations.
- **API:** Exposes REST endpoints, handles authentication, authorization, and HTTP requests.

## Database

AssetHub uses Microsoft SQL Server with Entity Framework Core.

Main entities:

- Asset
- AssetCategory
- Employee
- AssetAssignment
- MaintenanceRecord

Entity relationships and database constraints are configured through Entity Framework Core.

## Authentication and Authorization

AssetHub uses JWT Bearer Authentication.

- Users can register and log in.
- Passwords are stored as secure hashes.
- Successful login returns a JWT token.
- Protected endpoints require a valid Bearer token.
- Role-based authorization restricts management operations.

### Role Permissions

| Feature | Admin | Employee |
|---|---|---|
| View Assets | Yes | Yes |
| Create Assets | Yes | No |
| Update Assets | Yes | No |
| Delete Assets | Yes | No |
| View Categories | Yes | Yes |
| Manage Categories | Yes | No |
| Manage Employees | Yes | No |
| Manage Assignments | Yes | No |
| Manage Maintenance | Yes | No |

## API Modules

Base URL during local development:

```text
https://localhost:<port>/api
```

| Controller | Endpoint |
|---|---|
| Auth | `/api/auth` |
| Assets | `/api/assets` |
| Employees | `/api/employees` |
| Asset Categories | `/api/assetcategories` |
| Asset Assignments | `/api/assetassignments` |
| Maintenance | `/api/maintenance` |

Authentication endpoints:

- `POST /api/auth/register`
- `POST /api/auth/login`

Protected endpoints require:

```text
Authorization: Bearer <your-jwt-token>
```

## Getting Started

### Prerequisites

- .NET 10 SDK
- Docker Desktop
- Git
- Postman

### 1. Clone the Repository

```bash
git clone <your-repository-url>
cd AssetHub
```

### 2. Start SQL Server Using Docker

```bash
docker run -e "ACCEPT_EULA=Y" \
-e "MSSQL_SA_PASSWORD=<YourStrongPassword>" \
-p 1433:1433 \
--name assethub-sqlserver \
-d mcr.microsoft.com/mssql/server:2022-latest
```

Use a strong SQL Server password that meets SQL Server password requirements.

### 3. Configure the Connection String

Update `src/API/appsettings.Development.json`:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost,1433;Database=AssetHubDb;User Id=sa;Password=<YourStrongPassword>;TrustServerCertificate=True"
  }
}
```

### 4. Configure JWT Settings

Add your development JWT settings:

```json
{
  "Jwt": {
    "Key": "<YourLongSecretKey>",
    "Issuer": "AssetHub",
    "Audience": "AssetHubUsers",
    "ExpiryInMinutes": 60
  }
}
```

Do not commit real passwords, JWT secrets, or production credentials to GitHub. Use .NET User Secrets or environment variables for sensitive configuration.

### 5. Apply Database Migrations

Run these commands from the solution root:

```bash
dotnet ef database update --project src/Infrastructure --startup-project src/API
```

If the EF CLI is not installed:

```bash
dotnet tool install --global dotnet-ef
```

### 6. Run the API

```bash
dotnet run --project src/API
```

The API will start using the configured local development URL.

## Testing

API endpoints have been tested using Postman, including:

- User registration and login
- JWT authentication
- Asset CRUD operations
- Employee management
- Category management
- Asset assignments and returns
- Maintenance operations
- Input validation
- Role-based authorization
- Unauthorized and forbidden access responses

## Future Improvements

- React-based Admin Dashboard
- Advanced asset search and filtering
- Asset reporting and analytics
- Improved employee-specific asset views
- Deployment to a cloud platform

## Author

Developed as a portfolio project to demonstrate backend development using ASP.NET Core, C#, SQL Server, Entity Framework Core, Clean Architecture, and JWT Authentication.