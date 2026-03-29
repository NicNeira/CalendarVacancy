# CalendarVacancy

A team vacation calendar app built with Next.js 15, React 19, Prisma, and SQLite. Supports country-specific public holidays for Chile, Argentina, and Mexico.

## Prerequisites

- Node.js 18+
- npm 9+

## Getting Started

### 1. Clone the repository

```bash
git clone <repo-url>
cd CalendarVacancy
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up the database

Generate the Prisma client and run migrations to create the SQLite database (`dev.db`):

```bash
npx prisma generate
npx prisma migrate dev
```

Or use the shortcut script that runs all three steps:

```bash
npm run setup
```

### 4. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Available Scripts

```bash
npm run dev       # Start development server (http://localhost:3000)
npm run build     # Production build
npm run start     # Start production server (requires build first)
npm run lint      # Run ESLint
npm run format    # Format code with Prettier
npm run setup     # install + prisma generate + prisma migrate dev
```

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 15 (App Router) |
| UI | React 19, Tailwind CSS, react-day-picker |
| Language | TypeScript |
| Database | SQLite via Prisma + better-sqlite3 |
| Auth | bcryptjs (passwords), jose (JWT) |
| Holidays API | [date.nager.at](https://date.nager.at) |

## Database Schema

- **User** — registered users (email, hashed password, name)
- **Team** — groups identified by a unique join code
- **TeamMember** — links a user to a team with a role and display color
- **Vacation** — date range requests per team member with status (PENDING, etc.)

To inspect or seed the database:

```bash
npx prisma studio
```

---

## Utils

- Flag images: [flagpedia.net](https://flagpedia.net/download/api)
