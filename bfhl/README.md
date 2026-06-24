# BFHL Explorer

BFHL Explorer is a full-stack hierarchy analyzer built for the Chitkara Full Stack Engineering Challenge. The backend accepts directed edge inputs, validates and deduplicates them, resolves multi-parent conflicts, detects cycles, builds tree hierarchies, calculates depth, and returns a structured summary. The frontend provides a dark-themed React interface for submitting edge lists and viewing the API response.

## Folder Structure

```text
bfhl/
├── backend/
│   ├── index.js
│   ├── package.json
│   └── package-lock.json
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   └── vite.config.js
├── .gitignore
└── README.md
```

## Backend Setup

```bash
cd bfhl/backend
npm install
npm start
```

The backend runs on `http://localhost:3001` by default. Render or any hosting provider can override the port with the `PORT` environment variable.

## Frontend Setup

```bash
cd bfhl/frontend
npm install
npm run dev
```

The frontend runs on the Vite development URL, usually `http://localhost:5173`.

To build for production:

```bash
cd bfhl/frontend
npm run build
```

## Sample API Request

Endpoint:

```text
POST /bfhl
```

Body:

```json
{
  "data": [
    "A->B",
    "A->C",
    "B->D",
    "C->E",
    "E->F",
    "X->Y",
    "Y->Z",
    "Z->X",
    "P->Q",
    "Q->R",
    "G->H",
    "G->H",
    "G->I",
    "hello",
    "1->2",
    "A->"
  ]
}
```

## Sample API Response

```json
{
  "user_id": "jiyakukreja_01012003",
  "email_id": "jiya.kukreja@chitkara.edu.in",
  "college_roll_number": "2310992062",
  "hierarchies": [
    {
      "root": "A",
      "tree": {
        "A": {
          "B": {
            "D": {}
          },
          "C": {
            "E": {
              "F": {}
            }
          }
        }
      },
      "depth": 4
    },
    {
      "root": "X",
      "tree": {},
      "has_cycle": true
    },
    {
      "root": "P",
      "tree": {
        "P": {
          "Q": {
            "R": {}
          }
        }
      },
      "depth": 3
    },
    {
      "root": "G",
      "tree": {
        "G": {
          "H": {},
          "I": {}
        }
      },
      "depth": 2
    }
  ],
  "invalid_entries": ["hello", "1->2", "A->"],
  "duplicate_edges": ["G->H"],
  "summary": {
    "total_trees": 3,
    "total_cycles": 1,
    "largest_tree_root": "A"
  }
}
```

## Render Deployment Steps

1. Push the repository to GitHub.
2. Create a new Render Web Service.
3. Connect the GitHub repository.
4. Set the root directory to `bfhl/backend`.
5. Set the build command to:

```bash
npm install
```

6. Set the start command to:

```bash
npm start
```

7. Deploy the service and copy the Render backend URL.

## Vercel Deployment Steps

1. Create a new Vercel project from the same GitHub repository.
2. Set the root directory to `bfhl/frontend`.
3. Set the build command to:

```bash
npm run build
```

4. Set the output directory to:

```text
dist
```

5. Add `VITE_API_URL` with the deployed Render backend URL.
6. Deploy the frontend.

## Environment Variables

Backend:

```text
PORT
```

Render sets `PORT` automatically. Locally, the backend defaults to `3001`.

Frontend:

```text
VITE_API_URL
```

Use this to point the frontend to the deployed backend. For local development, it can be omitted and the app will use `http://localhost:3001`.

## Submission URLs

Add these before final submission:

```text
GitHub Repository: https://github.com/Jiyakukreja/bajajHealth.git
Backend URL: <Render backend URL>
Frontend URL: <Vercel frontend URL>
```
