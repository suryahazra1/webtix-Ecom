# Webtix Ecommerce

Welcome to the Webtix Ecommerce project! This is a modern, full-stack, production-ready ecommerce platform. 
It uses Next.js 14 for the frontend, Fastify for the backend, and PostgreSQL for the database.

## Prerequisites

Before you start, make sure you have the following installed on your computer:
1. **Node.js** (v18 or higher): [Download here](https://nodejs.org/)
2. **PostgreSQL**: [Download here](https://www.postgresql.org/download/)
3. **Git**: [Download here](https://git-scm.com/downloads)

## Getting Started (Beginner Friendly)

Follow these simple steps to run the project on your local machine:

### 1. Database Setup
1. Open pgAdmin or your PostgreSQL command line.
2. Create a new database named `webtix_ecommerce`.
   ```sql
   CREATE DATABASE webtix_ecommerce;
   ```
3. Make sure the database credentials match the `DATABASE_URL` in your `.env` file. By default, it looks for username `postgres` and password `password`. Update `.env` if yours are different!

### 2. Prepare the Database (Prisma)
Open your terminal in the `D:/webtix-Eommerce` folder and run:
```bash
npx prisma db push --schema=packages/database/prisma/schema.prisma
```
This will automatically create all the tables in your PostgreSQL database!

### 3. Start the Backend Server (API)
Open a terminal in `D:/webtix-Eommerce/apps/server` and run:
```bash
npm run dev
```
The backend server will start at `http://localhost:8000`. You can check if it's working by going to `http://localhost:8000/health` in your browser.

### 4. Start the Frontend Application
Open a **new** terminal in `D:/webtix-Eommerce/apps/client` and run:
```bash
npm run dev
```
The frontend website will start at `http://localhost:3000`. Open this in your browser to see the beautiful new homepage!

---

## Project Structure
This project uses a "monorepo" structure, which means multiple applications live in the same repository:
- `apps/client` - The Next.js frontend website.
- `apps/server` - The Node.js Fastify backend API.
- `packages/database` - The database schema and connection utilities.
- `packages/ui` - Reusable UI components.
- `packages/config` - Shared configuration files.

Happy coding! If you get stuck, always check the console for errors and ensure your PostgreSQL database is running.
