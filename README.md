# QuickPay

QuickPay is a mobile-first expense splitting app simplified for two fixed users (Nilesh and Yash). It provides expense recording, balance calculation between the two users, and settlement recording.

## Project Structure

```
QuickPay/
├── client/                 # React + Vite frontend
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   └── services/
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
├── server/                 # Express backend
│   ├── controllers/
│   ├── database/
│   ├── middleware/
│   ├── routes/
│   ├── utils/
│   ├── package.json
│   ├── server.js
│   └── .env
├── schema.sql              # MySQL schema and seed data
├── package.json            # Workspace scripts
└── README.md
```

## Features

- Add expenses split equally between the two fixed users
- View simplified balances for each user
- Record settlements (payments) between the two users
- Mobile-first UI built with React + Tailwind
- Backend protections: Helmet, CORS, rate limiting, and validation

## Setup

### 1. Install workspace dependencies

From the repository root:

```bash
npm install
npm run install-all
```

### 2. Create the MySQL database

Use the `schema.sql` file to create the schema and sample data (creates `quickpay_db` and inserts two users: Nilesh and Yash).

```bash
mysql -u root -p < schema.sql
```

### 3. Configure environment variables

Copy the server environment example and update credentials:

```powershell
copy server\.env.example server\.env
```

Then edit `server/.env` with your MySQL credentials.

### 4. Start the app

```bash
npm run dev
```

This starts the backend (default `http://localhost:5000`) and the frontend (default Vite port `http://localhost:5173`).

## Backend API (available)

- `GET /api/health` — Health check
- `POST /api/expenses` — Add an expense (body: `description`, `amount`, `paidBy`)
- `GET /api/expenses` — List all expenses (joins `users` for payer name)
- `DELETE /api/expenses/:id` — Delete a single expense
- `DELETE /api/expenses` — Clear all expenses and settlements
- `GET /api/balances` — Get balances for the two fixed users and settlements
- `POST /api/balances/settle` — Record a settlement (body: `payerId`, `receiverId`, `amount`)
- `POST /api/balances/reset` — (internal) Reset transaction data

## Sample Data

The `schema.sql` file inserts two fixed users used by the app:

- `Nilesh` (id=1)
- `Yash` (id=2)

## Run Commands

- `npm run dev` - Start frontend and backend together
- `npm run server` - Start the backend only
- `npm run client` - Start the frontend only
- `npm run build` - Build the frontend for production
- `npm run install-all` - Install server and client dependencies
- `npm run docker:build` - Build the Docker image for the app
- `npm run docker:up` - Start the app and database with Docker Compose
- `npm run docker:down` - Stop the Docker Compose services

## Docker deployment

A production-ready Docker deployment is available via `docker-compose.yml` and `Dockerfile`.

1. Install Docker Desktop (Windows/macOS) or Docker Engine (Linux).
2. In the repo root, run:

```powershell
npm run docker:up
```

3. Visit `http://localhost:5000` after the app starts.

The Compose setup includes:
- `app`: Node.js backend serving the built frontend
- `db`: MySQL database initialized from `schema.sql`

If you need a custom database password, update `docker-compose.yml` before starting.

## Security

- JWT middleware protects API routes
- Bcrypt hashes passwords in the database
- Helmet adds secure headers
- CORS allows frontend API calls
- Rate limiting protects against abuse
- Input validation prevents bad requests

## Notes

- The app is built to be clean, mobile-first, and easy to use.
- It is designed for small groups and quick expense sharing.
- Debt simplification is handled by the backend and displayed in a compact format.
