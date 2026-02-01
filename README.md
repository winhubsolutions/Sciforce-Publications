# SciForce: Modern Scholarly Publishing Platform

SciForce is a modern, high-aesthetic, and functional academic publishing platform inspired by Open Journal Systems (OJS). It is designed as a multi-tenant SaaS application that enables multiple journals to operate independently on a single deployment.

## ✨ Key Features

- **Multi-Tenancy**: Subdomain-based routing (e.g., `scidemo.localhost:3000`) for complete data isolation between journals.
- **Premium UI**: "Premium Flat" design language using Tailwind CSS, glassmorphism, and smooth transitions.
- **Editorial Guardrails**: Comprehensive `AuditLog` and `DecisionLog` systems to track every action and decision.
- **Publishing Workflow**:
  - Multi-step Author Submission Wizard.
  - Editor Dashboard with Plagiarism and DOI registration mocks.
  - Peer Review system with timestamped completions and recommendations.
  - Issue-based visibility logic (Articles are public only after Issue publication).
- **Interoperability**: OAI-PMH 2.0 compliant endpoint (`/oai`) for metadata harvesting by Google Scholar and other aggregators.
- **Analytics**: Built-in usage statistics (Views/Downloads) with COUNTER-ready reporting logic.
- **User Management**: Role-based access control (RBAC) with secure invitation flow and granular permissions.

## 🛠️ Tech Stack

- **Frontend**: Next.js 15 (App Router), React 19.
- **Styling**: Tailwind CSS 4.
- **Database**: PostgreSQL with Prisma ORM.
- **Types**: TypeScript.
- **Icons**: Lucide React.

## 🚀 Quick Start

### 1. Prerequisites

- Node.js (v20+ recommended).
- A running PostgreSQL instance.

### 2. Setup

```bash
# Install dependencies
npm install

# Setup Environment
cp .env.example .env
# Update DATABASE_URL in .env

# Database Setup
npx prisma migrate dev
npx prisma generate

# Seed Demo Data
npx prisma db execute --file prisma/seed_demo.sql
```

### 3. Run Development Server

```bash
npm run dev
```

## 🔍 Reviewer's Guide

To review the project, we recommend exploring the **`scidemo`** journal, which contains a pre-populated editorial lifecycle.

1. **Access the Journal**: Visit `http://scidemo.localhost:3000` (Ensure your local environment supports subdomains, or use `localhost:3000` and the app will attempt to resolve context).
2. **Public View**: Observe that only published articles are visible.
3. **Editor Dashboard**: Navigate to `/dashboard/editor` to see the submission queue, audit logs, and editorial tools.
4. **Submissions**: Review the _"Advancements in AI-Driven Reviewer Suggestions"_ paper to see the audit trail of reviewer assignments.

## 🔍 Dashboard Access

SciForce uses a role-based dashboard system. For the review, we recommend checking these paths on the `scidemo` journal:

- **Editor Dashboard**: `scidemo.localhost:3000/dashboard/editor`
  - _Purpose_: Manage submissions, assign reviewers, and publish issues.
- **Author Dashboard**: `scidemo.localhost:3000/dashboard/author`
  - _Purpose_: Submit new manuscripts and track their progress.
- **Reviewer Dashboard**: `scidemo.localhost:3000/dashboard/reviewer`
  - _Purpose_: Access assigned manuscripts and provide peer review feedback.
- **Admin Dashboard**: `scidemo.localhost:3000/dashboard/admin`
  - _Purpose_: Configure journal settings (ISSN, DOI prefix, sections).

## 📂 Project Structure

- `/src/app/[subdomain]`: Main entry for multi-tenant routing.
- `/src/lib/actions`: Server actions for submission, editorial, and AI logic.
- `/prisma/schema.prisma`: Central database definition.
- `/brain`: Project implementation plans and walkthroughs (Antigravity Artifacts).

---

Developed with ❤️ by Antigravity.
