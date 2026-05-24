# ETL Pipeline for Unreliable Data Sources

## Overview

An ETL pipeline built using TypeScript and Node that extracts data from chaotic mock API, transforms/validate and normalize it, and loads it into PostgreSQL Database.

**Built with:** Node.js, TypeScript, TypeORM, PostgreSQL, Zod

- Used a docker-compose file for PostgreSQL Database config/setup

---

## PREREQUISITES

- Node.js 24+ and npm
- Docker (for PostgreSQL)

1. install dependencies:

```bash
   npm install
```

2. Set up environment variables:
   Follow **.env.example**

3. Start PostgreSQL:

```bash
   docker-compose up -d
```

4. Start the chaos mock server:

```bash
npm run serve:chaos
```

5. **Run the ETL pipeline:**

```bash
   npm run start
```

**Note:**
Currently the max extracting page limit is set to 50, so the pipeline will extract 5000 records, validates/normalizes them and Loads into DB

---

## Project Structure

src/
├── extractor/ # Fetches data from chaos server with retry logic
├── transformer/ # Validates and normalizes data
├── loader/ # Inserts data into PostgreSQL
├── types/ # TypeScript type definitions
└── utils/ # Logger and helper utilities

---

## KEY DEPENDENCIES

- **TypeORM & PG** - Database ORM and Database Driver
- **Zod** - Schema validation
- **Pino** - Logging
- **csv-parser** - Parses CSV data
- **validator** - Email and URL validation

---

## Scripts

```bash
npm run start
npm run serve:chaos
```

---

## How It Works

1. Extract:
   Fetches records from the chaos server page by page. Handles rate limits, server errors, invalid responses, and both CSV and JSON payloads. Includes retry with exponential backoff.

2. Transform:
   Cleans and validates incoming records. Normalizes prices, statuses, tags, emails, dates, and other inconsistent fields. Invalid records are skipped.

3. Load:
   Stores valid records into PostgreSQL using TypeORM. Uses transactions and conflict handling (idempotency) to avoid duplicate records when the pipeline runs multiple times.

---

## Key Decisions

1. Why fetch page-by-page instead of parallel?
   - The chaos server has a 5-second rate limit between requests.
   - Parallel requests were triggering too many 429 responses and causing more retries, so sequential requests ended up being more stable and faster overall.

2. Why TypeORM over raw SQL?
   - Easier to work with entities and schema

3. Why exponential backoff?
   - The upstream service is unstable and rate-limits aggressively. Backoff reduces repeated failures.

4. Why reconstruct nested objects from CSV fields?
   - CSV responses are flat, so fields like `provider_metadata.node_id` arrive as string keys instead of nested object style.

5. Why transaction-based loading?
   - If a batch fails, the transaction rolls back everything. This is best to keep the data consistent.

---

## Testing Idempotency (MANUAL VERIFICATION NOTE)

To verify idempotency works:

1. Run the ETL pipeline:

```bash
   npm run start
```

Output:
inserted count should be around 5000

1. Run it again without clearing the database:

```bash
   npm run start
```

Output:
inserted count should be 0
skipped count should be around 5000 (All records should be skipped as they exist in the Database.)
