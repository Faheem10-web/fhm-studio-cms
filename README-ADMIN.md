# BB11 Admin Dashboard — Admin-only package

This package keeps the **existing BB11 admin login and dashboard UI**. It does not include the public website page source code. The original admin CSS, components, login artwork assets, CMS editor modules, and server API are retained.

## Requirements
- Node.js 20.19+ (or a compatible version supported by Vite 8)
- MongoDB connection string (MongoDB Atlas is supported)
- Cloudinary account

## Install
```bash
npm install
cp .env.example .env
```
On Windows PowerShell:
```powershell
Copy-Item .env.example .env
```

## Configure `.env`
Set:
- `MONGODB_URI` — MongoDB connection string
- `MONGODB_DB=bb11`
- `JWT_SECRET` — long random secret, at least 32 characters
- `ADMIN_EMAIL` — first admin email
- `ADMIN_PASSWORD` — first admin password, at least 10 characters
- `ADMIN_NAME` — admin display name
- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`

Never commit `.env` or share its secrets.

## Run locally
Open two terminals:

Terminal 1 — API/backend:
```bash
npm run api
```

Terminal 2 — admin UI:
```bash
npm run dev
```

Open the Vite URL shown in the terminal. The package is configured as an admin-only app, so the login/dashboard opens at the root URL.

## Production build
```bash
npm run build
npm run start
```
The API server serves the built admin app from `dist/`.

## Data and integrations
- CMS content is stored in MongoDB when `MONGODB_URI` is configured. A JSON backup is maintained in `server/data/content.json`.
- If MongoDB is not configured, CMS content falls back to the server JSON file; this is not the intended production setup.
- Admin account records are stored in `server/data/admins.json` as bcrypt password hashes. They are not stored as plain-text passwords.
- Edit history is stored in MongoDB.
- Media uploads and URL imports use Cloudinary through the authenticated `/api/media` endpoints.
- Login sessions use an HTTP-only cookie. The login form supports browser password-manager autofill.

## Important
The dashboard's visual design and component styling have not been redesigned. This is a code extraction of the existing BB11 admin workspace into an admin-only project entry point. Configure valid environment credentials before testing login, database saves, or Cloudinary uploads.
