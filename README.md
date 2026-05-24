# Unreliable Source ETL Pipeline

See `IMPLEMENTATION_NOTES.md` for setup instructions, implementation details, and design decisions.

## Overview

This repository contains a Node.js + TypeScript ETL pipeline that:

- extracts records from an unreliable upstream source,
- transforms and validates data into a normalized schema,
- and prepares the cleaned output for loading/storage.

## Run

Start the local chaos source:

```sh
npm run serve:chaos
```

Run the ETL app:

```sh
npm run start
```

Build TypeScript output:

```sh
npm run build
```

Run tests:

```sh
npm run test:run
```

## Project Goals

- resilient extraction with retries and failure handling,
- strict validation and normalization during transform,
- modular code that is easy to maintain and extend.
