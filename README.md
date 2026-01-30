# LoanPlan - Annuity Loan Calculator

A professional repayment schedule calculator for annuity loans with parametrized inputs.

## Features

- Calculate monthly repayment schedules for annuity loans
- Input parameters: loan amount (EUR), interest rate (%), repayment rate (%), yearly one-time payments
- Detailed monthly breakdown showing date, payment, interest, principal, and remaining debt
- Interactive amortization curve visualization
- Configurable table columns for desktop and mobile views

## Prerequisites

Before running this application locally, ensure you have the following installed:

- **Node.js** (v20 or higher)
- **npm** (comes with Node.js)
- **PostgreSQL** (v14 or higher)

### Installing Prerequisites on macOS

```bash
# Install Homebrew if not already installed
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Install Node.js
brew install node

# Install PostgreSQL
brew install postgresql@14
brew services start postgresql@14
```

## Local Development Setup

### 1. Clone the Repository

```bash
git clone <your-repository-url>
cd <project-folder>
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Up PostgreSQL Database

Create a new PostgreSQL database:

```bash
# Connect to PostgreSQL
psql postgres

# Create database
CREATE DATABASE loanplan;

# Exit psql
\q
```

### 4. Configure Environment Variables

Create a `.env` file in the project root:

```bash
DATABASE_URL=postgresql://localhost:5432/loanplan
SESSION_SECRET=your-secret-key-here
```

Replace `your-secret-key-here` with a secure random string.

### 5. Push Database Schema

```bash
npm run db:push
```

### 6. Start the Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:5000`.

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run start` | Start production server |
| `npm run check` | Run TypeScript type checking |
| `npm run db:push` | Push database schema changes |

## Project Structure

```
├── client/                 # Frontend React application
│   └── src/
│       ├── components/     # Reusable UI components
│       ├── hooks/          # Custom React hooks
│       ├── lib/            # Utility functions
│       └── pages/          # Page components
├── server/                 # Backend Express server
│   ├── routes.ts           # API routes
│   └── storage.ts          # Data storage layer
├── shared/                 # Shared types and schemas
│   └── schema.ts           # Database schema and types
└── package.json
```

## Tech Stack

- **Frontend**: React, TailwindCSS, Recharts, Shadcn/UI
- **Backend**: Express.js, Node.js
- **Database**: PostgreSQL with Drizzle ORM
- **Language**: TypeScript
