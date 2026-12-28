# Project Idea Generator (IdeaForge)

A simple, clean full-stack **Project Idea Generator** built with React, Node.js, Express, and the Anthropic Claude API.

```text
React Form → Express REST API (POST /api/generate) → Claude API → AI Response → React UI
```

---

## Features

- **3-step input form:** Skill level (`Beginner`, `Intermediate`, `Advanced`), selected technologies, and project goal (`Portfolio`, `Internship`, `Hackathon`, `Startup`).
- **Real Claude AI integration:** Calls the Anthropic Messages API from the Express backend only — the API key is never exposed in the frontend.
- **Structured project idea output:** Title, description, recommended tech stack, 4–5 core features, step-by-step development roadmap, and difficulty level.
- **Practical UI states:** Loading indicator, clear error messages, **Generate Another Idea** button, and one-click **Copy Details** button.
- **Basic backend protection:** Input validation, rate limiting, CORS restricted to `FRONTEND_URL`, and safe `try-catch` error handling.

---

## Project Structure

```text
project-idea-generator/
├── backend/
│   ├── .env.example
│   ├── package.json
│   ├── server.js
│   └── services/
│       └── claudeService.js
│
├── frontend/
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── src/
│       ├── main.jsx
│       ├── index.css
│       ├── App.jsx
│       └── components/
│           ├── Header.jsx
│           ├── InputForm.jsx
│           └── ProjectCard.jsx
│
├── .gitignore
└── README.md
```

No database is required for this project.

---

## Setup & Running Locally

### Prerequisites

- Node.js 18+ and `npm`
- An [Anthropic API key](https://console.anthropic.com/)

### 1. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
```

*(On Windows PowerShell, run `Copy-Item .env.example .env`.)*

Open `backend/.env` and replace `your_api_key` with your real Anthropic API key:

```env
ANTHROPIC_API_KEY=your_api_key
ANTHROPIC_MODEL=claude-sonnet-5-6
PORT=3001
FRONTEND_URL=http://localhost:5173
```

Start the backend:

```bash
npm run dev
```

Backend runs at `http://localhost:3001`.

### 2. Frontend Setup

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at `http://localhost:5173`.

---

## API Endpoint

### `POST /api/generate`

**Request body:**

```json
{
  "skillLevel": "Intermediate",
  "techStack": ["React", "Node.js", "Express", "MongoDB"],
  "goal": "internship",
  "previousTitles": []
}
```

**Success response (`200 OK`):**

```json
{
  "title": "API Latency Regression Tracker",
  "description": "...",
  "techStack": ["React", "Node.js", "Express", "MongoDB"],
  "features": ["...", "...", "...", "..."],
  "roadmap": ["...", "...", "...", "...", "..."],
  "difficulty": "Intermediate"
}
```

**Error status codes:** `400` (invalid input), `429` (rate limit exceeded), `502` (invalid/incomplete AI response), `503` (missing or invalid API key), `504` (timeout).

---

## Notes

- **Tailwind CSS:** Listed in the original project description, though `tailwindcss` was not installed in `frontend/package.json`. Clean responsive CSS is used in `frontend/src/index.css` so no extra build setup is required.
- **Lockfile sync:** Run `npm install` inside `backend/` after pulling changes so `backend/package-lock.json` stays synchronized with `backend/package.json`.
