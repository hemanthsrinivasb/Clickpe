# LoanPicks Dashboard

A personalized loan comparison dashboard built for the "Loan Picks Dashboard (Frontend Intern) – Mission".

## Technologies
- **Framework**: Next.js 14+ (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS, shadcn/ui
- **Database**: PostgreSQL (via `pg` client)
- **AI**: OpenAI API integration
- **Validation**: Zod

## Architecture
- **Frontend**: 
  - `app/`: Contains the App Router pages (`/`, `/products`).
  - `components/`: Shared UI components and specific features (`LoanCard`, `AIAdvisor`).
  - `lib/`: Utilities for DB connection and validation.
- **Backend**:
  - `app/api/products`: Fetches products with filters.
  - `app/api/ai/ask`: Handles AI chat interaction, ensuring answers are grounded in product data.
- **Database**: 
  - Products, users, and chat messages are stored in PostgreSQL. 
  - `db/schema.sql` contains the schema.
  - `db/seed.ts` seeds initial realistic Indian loan data.

## Setup
1. **Clone & Install**
   ```bash
   git clone <repo>
   cd clickpe
   npm install
   ```

2. **Environment Variables**
   Copy `.env.example` to `.env` and configure your keys:
   ```bash
   cp .env.example .env
   # Add your DATABASE_URL and OPENAI_API_KEY in .env
   ```

3. **Database**
   You need a running PostgreSQL instance.
   
   **Option A: Using Docker (Recommended)**
   If you have Docker installed, simply run:
   ```bash
   docker-compose up -d
   ```
   
   **Option B: Local Installation**
   Ensure your local Postgres service is running and matches the credentials in `.env`.

   **After starting the DB:**
   ```bash
   # Run schema migration (manually or via tool)
   psql $DATABASE_URL -f db/schema.sql
   
   # Seed data
   npm run seed # (Requires adding script to package.json) -> or just:
   npx tsx db/seed.ts
   ```

4. **Run Development Server**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

## Features
- **Top 5 Dashboard**: Personalized loan picks with "Best Match" highlighting.
- **Dynamic Badges**: Badges like "Low APR", "Fast Disbursal" are calculated on the fly based on product rules.
- **AI Advisor**: Ask questions about any product. The AI is strictly grounded to the product's terms and FAQs to prevent hallucinations.
- **Filtering**: Filter by APR, Income, and Credit Score on the All Products page.

## AI Grounding Strategy
The `/api/ai/ask` endpoint fetches the specific product's full details (FAQs, Terms, Features) from the database and injects them into the System Prompt. The prompt explicitly instructs the AI to:
1. Use ONLY the provided data.
2. Admit ignorance if data is missing rather than inventing facts.
3. Maintain a professional advisor persona.

## Troubleshooting
**Docker Error: "The system cannot find the file specified"**
- This means **Docker Desktop is not running**. Please start Docker Desktop and wait for the engine to initialize.

**Database Connection Error**
- Ensure the `DATABASE_URL` in `.env` matches your running Postgres instance.
- If using Docker, the default URL `postgresql://postgres:postgres@localhost:5432/loan_dashboard` should work once the container is up.
