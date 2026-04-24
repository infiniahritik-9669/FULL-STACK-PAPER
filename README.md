# SRM Full Stack Engineering Challenge

This repository contains:
- `backend/`: Node.js + Express REST API with `POST /bfhl`
- `frontend/`: React single-page app to call API and visualize output

## 1) Backend (Express API)

### Features implemented
- `POST /bfhl` with `Content-Type: application/json`
- CORS enabled
- Validates input format `X->Y` (single uppercase letters only)
- Invalid entries handling
- Duplicate edge handling (`duplicate_edges` includes each duplicate once)
- Multi-parent handling (first parent wins, later parent edges silently ignored)
- Multiple independent hierarchy groups
- Root detection with cycle fallback rule (lexicographically smallest node if no root)
- Cycle detection (`has_cycle: true`, `tree: {}`)
- Depth computation for non-cyclic trees
- Summary fields:
  - `total_trees`
  - `total_cycles`
  - `largest_tree_root` (with lexicographic tiebreaker)

### Configure identity fields
Create `backend/.env` from `backend/.env.example` and set real values:

```env
USER_ID=yourname_ddmmyyyy
EMAIL_ID=your.college.email@college.edu
COLLEGE_ROLL_NUMBER=YOUR_ROLL_NUMBER
PORT=3000
```

### Run locally
```bash
cd backend
npm install
npm test
npm start
```

Backend URL:
- `http://localhost:3000`
- `http://localhost:3000/bfhl` (POST)

## 2) Frontend (React + Vite)

### Features implemented
- Input area for node list
- Submit button to call `/bfhl`
- Structured response display:
  - identity
  - summary
  - invalid entries
  - duplicate edges
  - hierarchy cards with tree rendering / cycle state
- Clear API error messaging
- Responsive modern UI

### Configure API base URL
Create `frontend/.env` from `frontend/.env.example`:

```env
VITE_API_BASE_URL=http://localhost:3000
```

### Run locally
```bash
cd frontend
npm install
npm run dev
```

Frontend URL:
- `http://localhost:5173`

## 3) Deploy Backend

You can deploy `backend` on Render, Railway, or Vercel.

### Render
1. Push repo to GitHub.
2. Create new Web Service from repo.
3. Set root directory to `backend`.
4. Build command: `npm install`
5. Start command: `npm start`
6. Set env vars:
   - `USER_ID`
   - `EMAIL_ID`
   - `COLLEGE_ROLL_NUMBER`
7. Copy service URL (this is your API base URL).

### Railway
1. New project from GitHub repo.
2. Select `backend` as service root.
3. Set start command `npm start`.
4. Add the same env vars.
5. Use generated public URL as API base URL.

### Vercel (backend option)
`backend/vercel.json` is included for Express deployment.
Set project root to `backend`, then add identity env vars in Vercel settings.

## 4) Deploy Frontend (Vercel)

1. Import GitHub repo in Vercel.
2. Set root directory to `frontend`.
3. Add env var:
   - `VITE_API_BASE_URL=https://<your-backend-domain>`
4. Deploy and copy frontend URL.

## 5) Submission Checklist

Share these 3 links in SRM submission form:
1. Hosted API base URL (`<base>/bfhl` should accept POST)
2. Hosted frontend URL
3. Public GitHub repository URL

