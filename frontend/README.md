# HR Inventory Frontend

This is the React/Vite UI that HR uses to add and list inventory items.

## Development
```bash
cd frontend
npm install
npm run dev
```
The dev server runs on `http://localhost:5173` and targets `http://localhost:5000` by default. Change the backend target by creating a `.env` file with:
```
VITE_API_BASE_URL=http://localhost:5000
```

## Production
Build static assets with `npm run build` and serve the contents of `dist/` from any static host. Ensure `VITE_API_BASE_URL` points to the deployed API endpoint.
