# SciForce: Technical Development Guide

This document provides a deep dive into the architecture and implementation details of the SciForce platform for developers and reviewers.

## 🏗️ Architecture Overview

SciForce is built as a **Multi-tenant SaaS** application using Next.js.

### 1. Multi-Tenancy (Subdomains)

Data isolation is enforced at the domain level.

- **Middleware**: `src/middleware.ts` extracts the subdomain from the request hostname and rewrites the internal path to scope the request.
- **Context Injection**: The `[subdomain]` dynamic route segment is used to fetch the relevant `Journal` record from the database.
- **Utilities**: `src/lib/journal.ts` provides helpers to resolve journal context based on the subdomain.

### 2. Database Schema

The schema (in `prisma/schema.prisma`) follows the OJS hierarchy:

- `Journal`: The root tenant.
- `Volume` & `Issue`: Bibliographic containers.
- `Submission`: The core mutable entity (Manuscripts).
- `UserJournalRole`: Enables a single `User` to have different roles (Admin, Editor, Reviewer, Author) across different journals.

### 3. Editorial Guardrails & Logging

To ensure transparency and prevent data tampering, we implemented:

- **`DecisionLog`**: Captures formal editorial transitions (e.g., IN_REVIEW -> ACCEPTED) with mandatory comments.
- **`AuditLog`**: A granular event trail for system actions like file uploads, reviewer assignments, and DOI registrations.

## 📡 Core API / Server Actions

Editorial logic is encapsulated in Server Actions within `src/lib/actions/`:

- **`submission.ts`**: Handles the multi-step submission flow.
- **`editorial.ts`**: Contains logic for decisions, issue publication, and third-party mocks (DOI, Plagiarism).
- **`ai.ts`**: Mocks the AI-assisted reviewer suggestion engine.

## 🎨 UI & Styling

- **Design System**: Traditional "Premium Flat" aesthetic with glassmorphic cards and a distinct Indigo/Slate palette.
- **Components**: Leverages `lucide-react` for semantic iconography and standard Tailwind utility classes for rapid, maintainable styling.

## 🛠️ Performance & Scalability

- **Prisma Client**: Utilizes a singleton pattern in `src/lib/prisma.ts` to prevent connection pooling issues in development.
- **Revalidation**: Uses `revalidatePath` to ensure dashboard states are updated immediately after editorial actions.

---

For setup instructions, please refer to the main [README.md](README.md).
