# Migration Guide: Local to Remote

This guide explains how to migrate your local SciForce application and data to a remote production environment (e.g., Vercel + Neon/Supabase).

## 1. Deploying the Code

If you are using Vercel (Recommended):

1.  Push your code to GitHub.
2.  Import the project in Vercel.
3.  Set the Environment Variables in Vercel (`DATABASE_URL`, `NEXT_PUBLIC_MAIN_DOMAIN`, etc.).
4.  Vercel will build and deploy correctly (we just added the `postinstall` script to fix build errors).

## 2. Migrating the Database (Schema)

Before you can run the app, the remote database needs the correct tables.
Run this command from your local terminal, replacing the URL with your **production** connection string:

```bash
# Apply schema changes to production
DATABASE_URL="postgresql://user:pass@host/dbname" npx prisma migrate deploy
```

## 3. Migrating Data (PostgreSQL)

If you have local data (like the seed data) that you want to move to production, use `pg_dump`.

### Prerequisites

- You need `postgresql-client` installed (commands: `pg_dump`, `psql`).

### Step A: Export Local Data

Create a backup of your local `sciforce` database.

```bash
# Dump local data to a file
# -O: no owner (avoids permission errors)
# -x: no privileges
pg_dump "postgresql://postgres:postgres@localhost:5432/sciforce" -O -x -f backup.sql
```

### Step B: Import to Remote

Import that file into your production database.

```bash
# Import to remote
psql "postgresql://user:pass@remote-host/dbname" -f backup.sql
```

**Note**: If your remote database requires SSL, you might need to append `?sslmode=require` to the connection string.

## 4. Troubleshooting common errors

### "Relation already exists"

If you ran `prisma migrate deploy` AND then tried to import a dump that includes `CREATE TABLE` statements, you might get errors.

- **Solution**: Either use `prisma migrate deploy` (for schema only) + `seed scripts` (for data), OR use `pg_dump` (for everything).
- **Recommended**: If moving a full existing dataset, skip `prisma migrate deploy` and just use `pg_dump` / `psql` to overwrite the remote DB.

### "Prisma Client Error"

If you see errors about missing types (like `Recommendation`), it means the client is out of sync.

- Run `npx prisma generate` locally.
- The `postinstall` script handles this on Vercel.
