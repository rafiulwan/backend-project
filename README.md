# Backend Project

Simple Express + MongoDB backend with JWT authentication.

Prerequisites
- Node.js (LTS) installed
- MongoDB Atlas connection string in `.env` as `MONGO_URI`
- `JWT_SECRET` in `.env`

Quick start (PowerShell)

1) Open project folder and install dependencies (if not already):

```powershell
cd 'C:\Users\Lenovo\backend-project'
npm install
```

2) Start the server:

```powershell
npm start
# or for development with auto-restart if you installed nodemon:
npm run dev
```

3) Endpoints
- GET / -> simple health check
- GET /lapor -> instruction text
- POST /register -> register { username, password }
- POST /login -> login { username, password } -> returns { token }
- POST /lapor -> protected, send Authorization: Bearer <token> and JSON { nama, isi }
- GET /laporan -> protected, returns all laporan

Examples (PowerShell):

```powershell
# register
Invoke-RestMethod -Uri 'http://localhost:3000/register' -Method POST -ContentType 'application/json' -Body '{"username":"alice","password":"pass123"}'

# login -> save token
$login = Invoke-RestMethod -Uri 'http://localhost:3000/login' -Method POST -ContentType 'application/json' -Body '{"username":"alice","password":"pass123"}'
$token = $login.token
Write-Output "Token: $token"

# protected POST /lapor
Invoke-RestMethod -Uri 'http://localhost:3000/lapor' -Method POST -ContentType 'application/json' -Headers @{ Authorization = "Bearer $token" } -Body '{"nama":"Alice","isi":"Ini laporan"}'

# GET /laporan (protected)
Invoke-RestMethod -Uri 'http://localhost:3000/laporan' -Method GET -Headers @{ Authorization = "Bearer $token" }
```

Examples (curl):

```bash
# register
curl -X POST http://localhost:3000/register -H "Content-Type: application/json" -d '{"username":"alice","password":"pass123"}'

# login (get token)
curl -X POST http://localhost:3000/login -H "Content-Type: application/json" -d '{"username":"alice","password":"pass123"}'

# protected POST /lapor
curl -X POST http://localhost:3000/lapor -H "Content-Type: application/json" -H "Authorization: Bearer <TOKEN>" -d '{"nama":"Alice","isi":"Ini laporan"}'

# GET /laporan (protected)
curl -X GET http://localhost:3000/laporan -H "Authorization: Bearer <TOKEN>"
```

Postman collection included: `postman_collection.json` (import into Postman/Insomnia).

Notes
- `.env` contains secrets; do not commit it to source control.
- I removed the temporary `/lapor/public` test route — use the protected route for real data.

If you want, I can also add Postman/Insomnia collection or example curl commands.

Seed & smoke test

You can create a demo user (`testuser` / `testpass`) with the seed script and run a smoke test:

```powershell
# create testuser
npm run seed

# remove testuser
npm run unseed

# smoke test (server must be running):
npm run test:smoke
```

The smoke test will try to log in as `testuser` and post a protected laporan. Check the console output for results.

Browser login page

You can also visit a simple login page in your browser at:

	http://localhost:3000/login

This page posts credentials to `/login` and will store the token in localStorage for the demo.
