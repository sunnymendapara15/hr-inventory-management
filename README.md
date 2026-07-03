# HR Inventory Management (React + .NET)

A lightweight inventory tracker for an IT company's HR team. HR can add equipment, record quantities, and view a current list. There is no login flow or user management—just simple add + list operations.

## Features
- **Backend:** .NET 8 minimal API + Entity Framework Core with SQLite storage; seeds a couple of starter entries and exposes `/api/inventory` for listing and creating items.
- **Frontend:** React 19 (Vite) single page app that talks to the API, displays totals, and lets HR add new inventory records quickly.
- **No authentication:** Designed for internal HR use only, so there is no login or permission layer.

## Getting started
### Backend
```bash
cd backend
dotnet restore
dotnet run --project Backend.csproj
```
The API listens on `http://localhost:5000` (configured via `Program.cs`). If you need another port, adjust `builder.WebHost.UseUrls(...)` and update `VITE_API_BASE_URL` in the frontend.

### Frontend
```bash
cd frontend
npm install
npm run dev
```
The Vite dev server runs on `http://localhost:5173` by default and calls the backend at `http://localhost:5000`. To change the API target (for example when deploying), set `VITE_API_BASE_URL` in a `.env` file or your hosting pipeline.

### API surface
| Route | Method | Description |
| --- | --- | --- |
| `/api/inventory` | `GET` | Returns all inventory, newest first |
| `/api/inventory` | `POST` | Adds a new inventory item (`name`, `quantity`, `category`, `location`, `notes`) |
| `/api/health` | `GET` | Quick health check (status + UTC timestamp) |

## Persistence
- Inventory data is stored in `backend/inventory.db` via SQLite. `Program.cs` calls `EnsureCreated()` so the database will be created automatically when the API runs.

## Deployment hints
- Build the React app with `npm run build` and serve the static files from any web server (or integrate them into the .NET project if you want a single full-stack deployment).
- On the server, point `VITE_API_BASE_URL` to the deployed API URL so the frontend can reach the backend.
