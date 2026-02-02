--
-- PostgreSQL database dump
--

\restrict KXbdAU0nZeyZpKqhdLZwLKLrBFD2LxqJZjKfa4gO6ZppVixfn55htH5nMIavMm2

-- Dumped from database version 17.7 (bdd1736)
-- Dumped by pg_dump version 18.1

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: neon_auth; Type: SCHEMA; Schema: -; Owner: neon_auth
--

CREATE SCHEMA neon_auth;


ALTER SCHEMA neon_auth OWNER TO neon_auth;

--
-- Name: public; Type: SCHEMA; Schema: -; Owner: neondb_owner
--

-- *not* creating schema, since initdb creates it


ALTER SCHEMA public OWNER TO neondb_owner;

--
-- Name: SCHEMA public; Type: COMMENT; Schema: -; Owner: neondb_owner
--

COMMENT ON SCHEMA public IS '';


--
-- Name: FileStage; Type: TYPE; Schema: public; Owner: neondb_owner
--

CREATE TYPE public."FileStage" AS ENUM (
    'SUBMISSION',
    'REVIEW_ATTACHMENT',
    'COPYEDITED',
    'PROOF',
    'OTHER',
    'GALLEY'
);


ALTER TYPE public."FileStage" OWNER TO neondb_owner;

--
-- Name: FileType; Type: TYPE; Schema: public; Owner: neondb_owner
--

CREATE TYPE public."FileType" AS ENUM (
    'MANUSCRIPT',
    'APPENDIX',
    'SUPPLEMENTARY'
);


ALTER TYPE public."FileType" OWNER TO neondb_owner;

--
-- Name: Recommendation; Type: TYPE; Schema: public; Owner: neondb_owner
--

CREATE TYPE public."Recommendation" AS ENUM (
    'ACCEPT',
    'REVISIONS_REQUIRED',
    'RESUBMIT_FOR_REVIEW',
    'DECLINE'
);


ALTER TYPE public."Recommendation" OWNER TO neondb_owner;

--
-- Name: ReviewStatus; Type: TYPE; Schema: public; Owner: neondb_owner
--

CREATE TYPE public."ReviewStatus" AS ENUM (
    'PENDING',
    'ACCEPTED',
    'DECLINED',
    'COMPLETED',
    'CANCELLED'
);


ALTER TYPE public."ReviewStatus" OWNER TO neondb_owner;

--
-- Name: Role; Type: TYPE; Schema: public; Owner: neondb_owner
--

CREATE TYPE public."Role" AS ENUM (
    'ADMIN',
    'EDITOR',
    'REVIEWER',
    'AUTHOR',
    'READER',
    'JOURNAL_MANAGER',
    'COPYEDITOR',
    'LAYOUT_EDITOR',
    'PROOFREADER',
    'SECTION_EDITOR',
    'PRODUCTION_EDITOR'
);


ALTER TYPE public."Role" OWNER TO neondb_owner;

--
-- Name: SubmissionStage; Type: TYPE; Schema: public; Owner: neondb_owner
--

CREATE TYPE public."SubmissionStage" AS ENUM (
    'SUBMISSION',
    'REVIEW',
    'COPYEDITING',
    'PRODUCTION'
);


ALTER TYPE public."SubmissionStage" OWNER TO neondb_owner;

--
-- Name: SubmissionStatus; Type: TYPE; Schema: public; Owner: neondb_owner
--

CREATE TYPE public."SubmissionStatus" AS ENUM (
    'SUBMITTED',
    'IN_REVIEW',
    'ACCEPTED',
    'REJECTED',
    'PUBLISHED',
    'ARCHIVED',
    'REVISIONS_REQUIRED'
);


ALTER TYPE public."SubmissionStatus" OWNER TO neondb_owner;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: account; Type: TABLE; Schema: neon_auth; Owner: neon_auth
--

CREATE TABLE neon_auth.account (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    "accountId" text NOT NULL,
    "providerId" text NOT NULL,
    "userId" uuid NOT NULL,
    "accessToken" text,
    "refreshToken" text,
    "idToken" text,
    "accessTokenExpiresAt" timestamp with time zone,
    "refreshTokenExpiresAt" timestamp with time zone,
    scope text,
    password text,
    "createdAt" timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp with time zone NOT NULL
);


ALTER TABLE neon_auth.account OWNER TO neon_auth;

--
-- Name: invitation; Type: TABLE; Schema: neon_auth; Owner: neon_auth
--

CREATE TABLE neon_auth.invitation (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    "organizationId" uuid NOT NULL,
    email text NOT NULL,
    role text,
    status text NOT NULL,
    "expiresAt" timestamp with time zone NOT NULL,
    "createdAt" timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "inviterId" uuid NOT NULL
);


ALTER TABLE neon_auth.invitation OWNER TO neon_auth;

--
-- Name: jwks; Type: TABLE; Schema: neon_auth; Owner: neon_auth
--

CREATE TABLE neon_auth.jwks (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    "publicKey" text NOT NULL,
    "privateKey" text NOT NULL,
    "createdAt" timestamp with time zone NOT NULL,
    "expiresAt" timestamp with time zone
);


ALTER TABLE neon_auth.jwks OWNER TO neon_auth;

--
-- Name: member; Type: TABLE; Schema: neon_auth; Owner: neon_auth
--

CREATE TABLE neon_auth.member (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    "organizationId" uuid NOT NULL,
    "userId" uuid NOT NULL,
    role text NOT NULL,
    "createdAt" timestamp with time zone NOT NULL
);


ALTER TABLE neon_auth.member OWNER TO neon_auth;

--
-- Name: organization; Type: TABLE; Schema: neon_auth; Owner: neon_auth
--

CREATE TABLE neon_auth.organization (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    slug text NOT NULL,
    logo text,
    "createdAt" timestamp with time zone NOT NULL,
    metadata text
);


ALTER TABLE neon_auth.organization OWNER TO neon_auth;

--
-- Name: project_config; Type: TABLE; Schema: neon_auth; Owner: neon_auth
--

CREATE TABLE neon_auth.project_config (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    endpoint_id text NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    trusted_origins jsonb NOT NULL,
    social_providers jsonb NOT NULL,
    email_provider jsonb,
    email_and_password jsonb,
    allow_localhost boolean NOT NULL
);


ALTER TABLE neon_auth.project_config OWNER TO neon_auth;

--
-- Name: session; Type: TABLE; Schema: neon_auth; Owner: neon_auth
--

CREATE TABLE neon_auth.session (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    "expiresAt" timestamp with time zone NOT NULL,
    token text NOT NULL,
    "createdAt" timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp with time zone NOT NULL,
    "ipAddress" text,
    "userAgent" text,
    "userId" uuid NOT NULL,
    "impersonatedBy" text,
    "activeOrganizationId" text
);


ALTER TABLE neon_auth.session OWNER TO neon_auth;

--
-- Name: user; Type: TABLE; Schema: neon_auth; Owner: neon_auth
--

CREATE TABLE neon_auth."user" (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    email text NOT NULL,
    "emailVerified" boolean NOT NULL,
    image text,
    "createdAt" timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    role text,
    banned boolean,
    "banReason" text,
    "banExpires" timestamp with time zone
);


ALTER TABLE neon_auth."user" OWNER TO neon_auth;

--
-- Name: verification; Type: TABLE; Schema: neon_auth; Owner: neon_auth
--

CREATE TABLE neon_auth.verification (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    identifier text NOT NULL,
    value text NOT NULL,
    "expiresAt" timestamp with time zone NOT NULL,
    "createdAt" timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE neon_auth.verification OWNER TO neon_auth;

--
-- Name: AdminJob; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public."AdminJob" (
    id text NOT NULL,
    type text NOT NULL,
    status text NOT NULL,
    progress integer DEFAULT 0 NOT NULL,
    details jsonb,
    result jsonb,
    logs text,
    "startedAt" timestamp(3) without time zone,
    "completedAt" timestamp(3) without time zone,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."AdminJob" OWNER TO neondb_owner;

--
-- Name: Announcement; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public."Announcement" (
    id text NOT NULL,
    "journalId" text NOT NULL,
    title text NOT NULL,
    content text NOT NULL,
    "datePosted" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "isPublic" boolean DEFAULT true NOT NULL,
    "dateExpire" timestamp(3) without time zone,
    "shortDescription" text,
    type text DEFAULT 'NEWS'::text
);


ALTER TABLE public."Announcement" OWNER TO neondb_owner;

--
-- Name: AuditLog; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public."AuditLog" (
    id text NOT NULL,
    "submissionId" text,
    "journalId" text,
    "userId" text,
    action text NOT NULL,
    details text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."AuditLog" OWNER TO neondb_owner;

--
-- Name: BackupSchedule; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public."BackupSchedule" (
    id text NOT NULL,
    frequency text NOT NULL,
    "time" text NOT NULL,
    "keepCount" integer DEFAULT 7 NOT NULL,
    "isActive" boolean DEFAULT true NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."BackupSchedule" OWNER TO neondb_owner;

--
-- Name: Category; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public."Category" (
    id text NOT NULL,
    "journalId" text NOT NULL,
    "parentId" text,
    name text NOT NULL,
    path text NOT NULL,
    description text,
    image text,
    "sortOrder" integer DEFAULT 0 NOT NULL,
    "sortBy" text DEFAULT 'TITLE_ASC'::text NOT NULL
);


ALTER TABLE public."Category" OWNER TO neondb_owner;

--
-- Name: CategoryEditor; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public."CategoryEditor" (
    id text NOT NULL,
    "categoryId" text NOT NULL,
    "userId" text NOT NULL
);


ALTER TABLE public."CategoryEditor" OWNER TO neondb_owner;

--
-- Name: DatabaseBackup; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public."DatabaseBackup" (
    id text NOT NULL,
    filename text NOT NULL,
    size integer NOT NULL,
    "storagePath" text NOT NULL,
    status text DEFAULT 'AVAILABLE'::text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."DatabaseBackup" OWNER TO neondb_owner;

--
-- Name: DecisionLog; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public."DecisionLog" (
    id text NOT NULL,
    "submissionId" text NOT NULL,
    "editorId" text NOT NULL,
    decision public."SubmissionStatus" NOT NULL,
    comments text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "reviewRoundId" text,
    round integer DEFAULT 1 NOT NULL,
    stage public."SubmissionStage" DEFAULT 'SUBMISSION'::public."SubmissionStage" NOT NULL
);


ALTER TABLE public."DecisionLog" OWNER TO neondb_owner;

--
-- Name: Discussion; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public."Discussion" (
    id text NOT NULL,
    "submissionId" text NOT NULL,
    subject text NOT NULL,
    stage public."SubmissionStage" DEFAULT 'SUBMISSION'::public."SubmissionStage" NOT NULL,
    "isClosed" boolean DEFAULT false NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."Discussion" OWNER TO neondb_owner;

--
-- Name: DiscussionMessage; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public."DiscussionMessage" (
    id text NOT NULL,
    "discussionId" text NOT NULL,
    "userId" text NOT NULL,
    message text NOT NULL,
    attachments text[],
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."DiscussionMessage" OWNER TO neondb_owner;

--
-- Name: DiscussionParticipant; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public."DiscussionParticipant" (
    id text NOT NULL,
    "discussionId" text NOT NULL,
    "userId" text NOT NULL
);


ALTER TABLE public."DiscussionParticipant" OWNER TO neondb_owner;

--
-- Name: EmailLog; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public."EmailLog" (
    id text NOT NULL,
    "journalId" text NOT NULL,
    "to" text NOT NULL,
    subject text NOT NULL,
    body text NOT NULL,
    status text NOT NULL,
    error text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."EmailLog" OWNER TO neondb_owner;

--
-- Name: EmailTemplate; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public."EmailTemplate" (
    id text NOT NULL,
    "journalId" text NOT NULL,
    key text NOT NULL,
    name text NOT NULL,
    subject text NOT NULL,
    body text NOT NULL,
    "isCustom" boolean DEFAULT false NOT NULL
);


ALTER TABLE public."EmailTemplate" OWNER TO neondb_owner;

--
-- Name: Issue; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public."Issue" (
    id text NOT NULL,
    "journalId" text NOT NULL,
    "volumeId" text,
    number text NOT NULL,
    year integer NOT NULL,
    title text,
    "isPublished" boolean DEFAULT false NOT NULL,
    "datePublished" timestamp(3) without time zone,
    "coverImage" text,
    description text,
    "isCurrent" boolean DEFAULT false NOT NULL,
    "urlPath" text
);


ALTER TABLE public."Issue" OWNER TO neondb_owner;

--
-- Name: IssueGalley; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public."IssueGalley" (
    id text NOT NULL,
    "issueId" text NOT NULL,
    label text NOT NULL,
    locale text,
    "publisherId" text,
    "fileUrl" text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."IssueGalley" OWNER TO neondb_owner;

--
-- Name: Journal; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public."Journal" (
    id text NOT NULL,
    name text NOT NULL,
    subdomain text NOT NULL,
    description text,
    issn text,
    publisher text,
    "doiPrefix" text,
    "enableAiReview" boolean DEFAULT true NOT NULL,
    settings jsonb,
    abbreviation text,
    country text,
    "editorialTeam" text,
    initials text,
    "journalSummary" text,
    "onlineIssn" text,
    "printIssn" text,
    url text,
    "contactAddress" text,
    "contactAffiliation" text,
    "contactEmail" text,
    "contactName" text,
    "contactPhone" text,
    "supportEmail" text,
    "supportName" text,
    "supportPhone" text,
    "faviconUrl" text,
    "footerContent" text,
    "logoUrl" text,
    "themeSettings" jsonb,
    "accentColor" text DEFAULT '#005a8e'::text,
    "bodyFont" text DEFAULT 'Inter'::text,
    "facebookUrl" text,
    "headingFont" text DEFAULT 'Inter'::text,
    "instagramUrl" text,
    "linkedinUrl" text,
    "primaryColor" text DEFAULT '#007ab2'::text,
    "twitterUrl" text,
    "heroBackgroundUrl" text,
    "thumbnailUrl" text,
    "authorsInfo" text,
    "librariansInfo" text,
    "readersInfo" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "authorGuidelines" text,
    "reviewerInstructions" text,
    "submissionChecklist" text[]
);


ALTER TABLE public."Journal" OWNER TO neondb_owner;

--
-- Name: LibraryFile; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public."LibraryFile" (
    id text NOT NULL,
    "journalId" text NOT NULL,
    name text NOT NULL,
    type text NOT NULL,
    description text,
    "fileUrl" text NOT NULL,
    "publicAccess" boolean DEFAULT false NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."LibraryFile" OWNER TO neondb_owner;

--
-- Name: NavigationMenuItem; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public."NavigationMenuItem" (
    id text NOT NULL,
    "journalId" text,
    label text NOT NULL,
    url text,
    "pageId" text,
    "parentId" text,
    "order" integer DEFAULT 0 NOT NULL,
    type text DEFAULT 'PRIMARY'::text NOT NULL
);


ALTER TABLE public."NavigationMenuItem" OWNER TO neondb_owner;

--
-- Name: Payment; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public."Payment" (
    id text NOT NULL,
    "journalId" text NOT NULL,
    "userId" text NOT NULL,
    amount double precision NOT NULL,
    currency text DEFAULT 'USD'::text NOT NULL,
    status text DEFAULT 'PENDING'::text NOT NULL,
    type text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    description text,
    gateway text DEFAULT 'MANUAL'::text,
    "transactionId" text,
    "submissionId" text
);


ALTER TABLE public."Payment" OWNER TO neondb_owner;

--
-- Name: PlagiarismCheck; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public."PlagiarismCheck" (
    id text NOT NULL,
    "submissionId" text NOT NULL,
    score integer NOT NULL,
    provider text NOT NULL,
    "reportUrl" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."PlagiarismCheck" OWNER TO neondb_owner;

--
-- Name: ReviewAssignment; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public."ReviewAssignment" (
    id text NOT NULL,
    "submissionId" text NOT NULL,
    "reviewerId" text NOT NULL,
    status public."ReviewStatus" DEFAULT 'PENDING'::public."ReviewStatus" NOT NULL,
    score integer,
    comments text,
    "dateAssigned" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "dateCompleted" timestamp(3) without time zone,
    "commentsForAuthor" text,
    "commentsForEditor" text,
    "dateResponse" timestamp(3) without time zone,
    "reviewMethod" text DEFAULT 'DOUBLE_BLIND'::text NOT NULL,
    "dueAt" timestamp(3) without time zone,
    "responseDueAt" timestamp(3) without time zone,
    "reviewRoundId" text,
    recommendation public."Recommendation",
    "reviewFormId" text
);


ALTER TABLE public."ReviewAssignment" OWNER TO neondb_owner;

--
-- Name: ReviewForm; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public."ReviewForm" (
    id text NOT NULL,
    "journalId" text NOT NULL,
    title text NOT NULL,
    description text,
    "isActive" boolean DEFAULT true NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."ReviewForm" OWNER TO neondb_owner;

--
-- Name: ReviewFormElement; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public."ReviewFormElement" (
    id text NOT NULL,
    "formId" text NOT NULL,
    type text NOT NULL,
    question text NOT NULL,
    "isRequired" boolean DEFAULT true NOT NULL,
    options text,
    "order" integer DEFAULT 0 NOT NULL
);


ALTER TABLE public."ReviewFormElement" OWNER TO neondb_owner;

--
-- Name: ReviewFormResponse; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public."ReviewFormResponse" (
    id text NOT NULL,
    "assignmentId" text NOT NULL,
    "elementId" text NOT NULL,
    value text NOT NULL
);


ALTER TABLE public."ReviewFormResponse" OWNER TO neondb_owner;

--
-- Name: ReviewRound; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public."ReviewRound" (
    id text NOT NULL,
    "submissionId" text NOT NULL,
    "stageId" public."SubmissionStage" NOT NULL,
    round integer DEFAULT 1 NOT NULL,
    status integer
);


ALTER TABLE public."ReviewRound" OWNER TO neondb_owner;

--
-- Name: Section; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public."Section" (
    id text NOT NULL,
    "journalId" text NOT NULL,
    title text NOT NULL,
    abbrev text
);


ALTER TABLE public."Section" OWNER TO neondb_owner;

--
-- Name: SiteSetting; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public."SiteSetting" (
    key text NOT NULL,
    value text NOT NULL,
    type text
);


ALTER TABLE public."SiteSetting" OWNER TO neondb_owner;

--
-- Name: StageAssignment; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public."StageAssignment" (
    id text NOT NULL,
    "submissionId" text NOT NULL,
    "userId" text NOT NULL,
    role public."Role" NOT NULL,
    "stageId" public."SubmissionStage" NOT NULL,
    "dateAssigned" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."StageAssignment" OWNER TO neondb_owner;

--
-- Name: StaticPage; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public."StaticPage" (
    id text NOT NULL,
    "journalId" text,
    path text NOT NULL,
    title text NOT NULL,
    content text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    "isNoIndex" boolean DEFAULT false NOT NULL,
    keywords text,
    "metaDescription" text,
    "showInSitemap" boolean DEFAULT true NOT NULL,
    "headerImage" text,
    "showHeaderImage" boolean DEFAULT false NOT NULL
);


ALTER TABLE public."StaticPage" OWNER TO neondb_owner;

--
-- Name: StorageConfig; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public."StorageConfig" (
    id text NOT NULL,
    provider text NOT NULL,
    config jsonb NOT NULL,
    "isActive" boolean DEFAULT false NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."StorageConfig" OWNER TO neondb_owner;

--
-- Name: Submission; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public."Submission" (
    id text NOT NULL,
    "journalId" text NOT NULL,
    "sectionId" text,
    "authorId" text NOT NULL,
    title text NOT NULL,
    abstract text NOT NULL,
    language text DEFAULT 'en'::text NOT NULL,
    status public."SubmissionStatus" DEFAULT 'SUBMITTED'::public."SubmissionStatus" NOT NULL,
    "issueId" text,
    doi text,
    "dateSubmitted" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "datePublished" timestamp(3) without time zone,
    keywords text[],
    stage public."SubmissionStage" DEFAULT 'SUBMISSION'::public."SubmissionStage" NOT NULL,
    "authorsJson" jsonb,
    "coverImage" text,
    pages text,
    "coverImageAltText" text,
    "urlPath" text,
    citations text,
    prefix text,
    subtitle text,
    "copyrightHolder" text,
    "copyrightYear" text,
    "licenseUrl" text,
    agencies text[],
    coverage text,
    disciplines text[],
    languages text[],
    rights text,
    source text,
    subjects text[],
    type text
);


ALTER TABLE public."Submission" OWNER TO neondb_owner;

--
-- Name: SubmissionFile; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public."SubmissionFile" (
    id text NOT NULL,
    "submissionId" text NOT NULL,
    type public."FileType" NOT NULL,
    path text NOT NULL,
    "fileStage" public."FileStage" DEFAULT 'SUBMISSION'::public."FileStage" NOT NULL,
    revision integer DEFAULT 1 NOT NULL,
    "originalName" text,
    "isHtml" boolean DEFAULT false NOT NULL,
    "mimeType" text DEFAULT 'application/pdf'::text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "order" integer DEFAULT 0 NOT NULL
);


ALTER TABLE public."SubmissionFile" OWNER TO neondb_owner;

--
-- Name: Subscription; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public."Subscription" (
    id text NOT NULL,
    "journalId" text NOT NULL,
    "userId" text,
    "paymentId" text,
    type text NOT NULL,
    status text DEFAULT 'ACTIVE'::text NOT NULL,
    "startDate" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "endDate" timestamp(3) without time zone,
    "institutionalDetails" jsonb
);


ALTER TABLE public."Subscription" OWNER TO neondb_owner;

--
-- Name: UsageStat; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public."UsageStat" (
    id text NOT NULL,
    "journalId" text NOT NULL,
    "submissionId" text,
    "fileId" text,
    type text NOT NULL,
    ip text,
    date timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    city text,
    country text
);


ALTER TABLE public."UsageStat" OWNER TO neondb_owner;

--
-- Name: User; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public."User" (
    id text NOT NULL,
    email text NOT NULL,
    "passwordHash" text NOT NULL,
    "fullName" text NOT NULL,
    affiliation text,
    country text,
    "isSiteAdmin" boolean DEFAULT false NOT NULL,
    "twoFactorBackupCodes" text,
    "twoFactorEnabled" boolean DEFAULT false NOT NULL,
    "twoFactorSecret" text
);


ALTER TABLE public."User" OWNER TO neondb_owner;

--
-- Name: UserJournalRole; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public."UserJournalRole" (
    id text NOT NULL,
    "userId" text NOT NULL,
    "journalId" text NOT NULL,
    role public."Role" NOT NULL
);


ALTER TABLE public."UserJournalRole" OWNER TO neondb_owner;

--
-- Name: Volume; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public."Volume" (
    id text NOT NULL,
    "journalId" text NOT NULL,
    number integer NOT NULL,
    year integer NOT NULL,
    title text
);


ALTER TABLE public."Volume" OWNER TO neondb_owner;

--
-- Name: _CategoryToSubmission; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public."_CategoryToSubmission" (
    "A" text NOT NULL,
    "B" text NOT NULL
);


ALTER TABLE public."_CategoryToSubmission" OWNER TO neondb_owner;

--
-- Name: _prisma_migrations; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public._prisma_migrations (
    id character varying(36) NOT NULL,
    checksum character varying(64) NOT NULL,
    finished_at timestamp with time zone,
    migration_name character varying(255) NOT NULL,
    logs text,
    rolled_back_at timestamp with time zone,
    started_at timestamp with time zone DEFAULT now() NOT NULL,
    applied_steps_count integer DEFAULT 0 NOT NULL
);


ALTER TABLE public._prisma_migrations OWNER TO neondb_owner;

--
-- Data for Name: account; Type: TABLE DATA; Schema: neon_auth; Owner: neon_auth
--

COPY neon_auth.account (id, "accountId", "providerId", "userId", "accessToken", "refreshToken", "idToken", "accessTokenExpiresAt", "refreshTokenExpiresAt", scope, password, "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: invitation; Type: TABLE DATA; Schema: neon_auth; Owner: neon_auth
--

COPY neon_auth.invitation (id, "organizationId", email, role, status, "expiresAt", "createdAt", "inviterId") FROM stdin;
\.


--
-- Data for Name: jwks; Type: TABLE DATA; Schema: neon_auth; Owner: neon_auth
--

COPY neon_auth.jwks (id, "publicKey", "privateKey", "createdAt", "expiresAt") FROM stdin;
\.


--
-- Data for Name: member; Type: TABLE DATA; Schema: neon_auth; Owner: neon_auth
--

COPY neon_auth.member (id, "organizationId", "userId", role, "createdAt") FROM stdin;
\.


--
-- Data for Name: organization; Type: TABLE DATA; Schema: neon_auth; Owner: neon_auth
--

COPY neon_auth.organization (id, name, slug, logo, "createdAt", metadata) FROM stdin;
\.


--
-- Data for Name: project_config; Type: TABLE DATA; Schema: neon_auth; Owner: neon_auth
--

COPY neon_auth.project_config (id, name, endpoint_id, created_at, updated_at, trusted_origins, social_providers, email_provider, email_and_password, allow_localhost) FROM stdin;
543044d6-ce42-46b8-b29d-03ec5619f8a0	SciforcePublications	ep-jolly-silence-ahyou4dx	2026-02-01 11:30:36.057+00	2026-02-01 11:30:36.057+00	[]	[{"id": "google", "isShared": true}]	{"type": "shared"}	{"enabled": true, "disableSignUp": false, "emailVerificationMethod": "otp", "requireEmailVerification": false, "autoSignInAfterVerification": true, "sendVerificationEmailOnSignIn": false, "sendVerificationEmailOnSignUp": false}	t
\.


--
-- Data for Name: session; Type: TABLE DATA; Schema: neon_auth; Owner: neon_auth
--

COPY neon_auth.session (id, "expiresAt", token, "createdAt", "updatedAt", "ipAddress", "userAgent", "userId", "impersonatedBy", "activeOrganizationId") FROM stdin;
\.


--
-- Data for Name: user; Type: TABLE DATA; Schema: neon_auth; Owner: neon_auth
--

COPY neon_auth."user" (id, name, email, "emailVerified", image, "createdAt", "updatedAt", role, banned, "banReason", "banExpires") FROM stdin;
\.


--
-- Data for Name: verification; Type: TABLE DATA; Schema: neon_auth; Owner: neon_auth
--

COPY neon_auth.verification (id, identifier, value, "expiresAt", "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: AdminJob; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public."AdminJob" (id, type, status, progress, details, result, logs, "startedAt", "completedAt", "createdAt") FROM stdin;
cml56f3ae0000h6dxpkesszpi	DB_BACKUP	RUNNING	0	{"requestedBy": "admin@jbme.org"}	\N	Starting backup to backup-2026-02-02T12-59-12-546Z.sql...\nUsing DB: postgresql://neondb_owner:****@ep-jolly-silence-ahyou4dx-pooler.c-3.us-east-1.aws.neon.tech/neondb?sslmode=require\n	2026-02-02 12:59:11.84	\N	2026-02-02 12:59:11.845
\.


--
-- Data for Name: Announcement; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public."Announcement" (id, "journalId", title, content, "datePosted", "isPublic", "dateExpire", "shortDescription", type) FROM stdin;
cml3r6yq8007fml92stv00gqz	cml3r5sdg0008ml92zuc0b1jf	Call for Papers: Special Issue on AI in Healthcare	We are inviting submissions for our upcoming special issue labeled 'Artificial Intelligence in modern Healthcare Systems'. This issue aims to explore the intersection of machine learning, deep learning, and clinical practice.\n\nDeadline for submissions: June 30, 2024.\nGuest Editors: Dr. A. Smith and Prof. B. Jones.	2026-02-01 13:05:12.27	t	\N	\N	NEWS
cml3r6yq8007gml92p383gutg	cml3r5sdg0008ml92zuc0b1jf	Journal Impact Factor Update	We are proud to announce that the Journal of Biomedical Engineering has achieved a new Impact Factor of 4.5. This achievement reflects the high quality of research published by our community. We thank our authors, reviewers, and editorial board for their dedication.	2026-01-17 13:05:12.27	t	\N	\N	NEWS
cml3r6yq8007hml92evgg8093	cml3r5sdg0008ml92zuc0b1jf	New Editorial Board Members	We are pleased to welcome three new associate editors to our team:\n\n- Dr. Emily White (Stanford University)\n- Prof. David Black (MIT)\n- Dr. Sarah Green (Oxford University)\n\nTheir expertise in tissue engineering and biomechanics will be invaluable to the journal.	2025-12-18 13:05:12.27	t	\N	\N	NEWS
cml3r6yq8007iml92m9n5dkbp	cml3r5sdg0008ml92zuc0b1jf	Best Paper Award 2023	The editorial team is delighted to announce the winner of the 2023 Best Paper Award: 'Microfluidic advances in cell sorting' by Johnson et al. The committee selected this paper for its innovative approach and rigorous validation.	2025-10-04 13:05:12.27	t	\N	\N	NEWS
cml3r6yq8007jml92rhch75iz	cml3r5sdg0008ml92zuc0b1jf	Scheduled Maintenance for Submission System	Please be advised that the online submission system will be undergoing scheduled maintenance on Saturday, March 15th, from 02:00 to 06:00 UTC. During this time, users may experience intermittent access issues. We apologize for any inconvenience.	2025-07-16 13:05:12.27	t	\N	\N	NEWS
\.


--
-- Data for Name: AuditLog; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public."AuditLog" (id, "submissionId", "journalId", "userId", action, details, "createdAt") FROM stdin;
cml4ytowu0003ll6cubvgk4lm	cml3r6tbu006uml92i04ucaj4	\N	cml3r5kvx0000ml92ix4ujwrx	FILE_UPLOADED	A file "238-Manuscript-1452-1-10-20250429.pdf" was uploaded for submission cml3r6tbu006uml92i04ucaj4 by Dr. Admin User.	2026-02-02 09:26:36.126
cml4yu6v80009ll6cbowb886a	cml3r6tbu006uml92i04ucaj4	\N	cml3r5kvx0000ml92ix4ujwrx	EDITOR_DECISION	Editor recorded decision: SEND_TO_REVIEW.	2026-02-02 09:26:59.396
cml4yvl4c000dll6cn18wtesn	cml3r6tbu006uml92i04ucaj4	\N	cml3r5kvx0000ml92ix4ujwrx	EDITOR_DECISION	Editor recorded decision: ACCEPT_SUBMISSION.	2026-02-02 09:28:04.524
cml4yw39n0003izlm3jrpctcf	cml3r6tbu006uml92i04ucaj4	\N	cml3r5mbd0001ml92mpclmugy	PARTICIPANT_ASSIGNED	EDITOR assigned to stage SUBMISSION	2026-02-02 09:28:28.043
cml4ywvyu00032xkjicj4z75z	cml3r6tbu006uml92i04ucaj4	\N	cml3r5kvx0000ml92ix4ujwrx	FILE_UPLOADED	A file "238-Manuscript-1452-1-10-20250429.pdf" was uploaded for submission cml3r6tbu006uml92i04ucaj4 by Dr. Admin User.	2026-02-02 09:29:05.238
cml4yy9k00001gp2zd3v75czr	cml3r6tbu006uml92i04ucaj4	\N	cml3r5kvx0000ml92ix4ujwrx	FILE_DELETED	Deleted file: 238-Manuscript-1452-1-10-20250429.pdf (SUPPLEMENTARY)	2026-02-02 09:30:09.504
cml4z5mvw000fll6c2rasoqp5	cml3r6tuo006yml922xce4rqj	\N	\N	SUBMISSION_SCHEDULED	Submission scheduled for issue ID: cml3r6pmz0064ml92jowoe0uz	2026-02-02 09:35:53.372
cml4z5yyv000710dlutqxnt8b	cml3r6tuo006yml922xce4rqj	\N	\N	SUBMISSION_SCHEDULED	Submission scheduled for issue ID: cml3r6sze006sml92wncubgd1	2026-02-02 09:36:09.031
cml4z7ud6000hll6clb1dtm4r	cml3r6tuo006yml922xce4rqj	\N	\N	SUBMISSION_SCHEDULED	Submission scheduled for issue ID: cml3r6sze006sml92wncubgd1	2026-02-02 09:37:36.379
cml4z7yb9000b10dlvt5yrfkj	cml3r6tuo006yml922xce4rqj	\N	cml3r5mbd0001ml92mpclmugy	PARTICIPANT_ASSIGNED	EDITOR assigned to stage SUBMISSION	2026-02-02 09:37:41.494
cml4z809c0005izlmlhnp11rc	cml3r6tuo006yml922xce4rqj	\N	\N	SUBMISSION_SCHEDULED	Submission scheduled for issue ID: cml3r6sze006sml92wncubgd1	2026-02-02 09:37:44.017
cml4z9ia300072xkjcjg7zzo0	cml3r6tuo006yml922xce4rqj	\N	cml3r5mbd0001ml92mpclmugy	PARTICIPANT_ASSIGNED	EDITOR assigned to stage SUBMISSION	2026-02-02 09:38:54.027
cml4zj8z10003gp2zrgh6p2ve	cml3r6tuo006yml922xce4rqj	\N	\N	SUBMISSION_SCHEDULED	Submission scheduled for issue ID: cml3r6sze006sml92wncubgd1	2026-02-02 09:46:28.525
cml503e4a000d2x8juoxdrm02	cml4qty9w000ds2zy5knaz8oh	\N	cml3r5kvx0000ml92ix4ujwrx	GALLEY_UPLOADED	Galley file "238-Manuscript-1452-1-10-20250429.pdf" uploaded with label "PDF"	2026-02-02 10:02:08.315
cml50451s000f2x8j41m0fl90	cml4qty9w000ds2zy5knaz8oh	\N	cml3r5kvx0000ml92ix4ujwrx	FILE_DELETED	Deleted file: PDF (MANUSCRIPT)	2026-02-02 10:02:43.216
cml52uvke0001rt5bdb8dgq78	cml3r6udr0072ml92ok76em4k	\N	cml3r5kvx0000ml92ix4ujwrx	FILE_DELETED	Deleted file: article.pdf (MANUSCRIPT)	2026-02-02 11:19:29.865
cml52v8uz0005rt5bi53mx6w4	cml3r6udr0072ml92ok76em4k	\N	cml3r5kvx0000ml92ix4ujwrx	GALLEY_UPLOADED	Galley file "238-Manuscript-1452-1-10-20250429.pdf" uploaded with label "PDF"	2026-02-02 11:19:47.099
cml53ib5d000lrt5by38i3z11	cml3r6udr0072ml92ok76em4k	\N	\N	DOI_ASSIGNED	DOI assigned: 10.1234/jbme.v3i1.103	2026-02-02 11:37:43.149
\.


--
-- Data for Name: BackupSchedule; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public."BackupSchedule" (id, frequency, "time", "keepCount", "isActive", "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: Category; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public."Category" (id, "journalId", "parentId", name, path, description, image, "sortOrder", "sortBy") FROM stdin;
\.


--
-- Data for Name: CategoryEditor; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public."CategoryEditor" (id, "categoryId", "userId") FROM stdin;
\.


--
-- Data for Name: DatabaseBackup; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public."DatabaseBackup" (id, filename, size, "storagePath", status, "createdAt") FROM stdin;
\.


--
-- Data for Name: DecisionLog; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public."DecisionLog" (id, "submissionId", "editorId", decision, comments, "createdAt", "reviewRoundId", round, stage) FROM stdin;
cml4yu6ux0007ll6cvce2h1gl	cml3r6tbu006uml92i04ucaj4	cml3r5kvx0000ml92ix4ujwrx	IN_REVIEW		2026-02-02 09:26:59.386	cml4yu6ub0005ll6cxhkakunh	1	SUBMISSION
cml4yvl42000bll6cfzoy2tio	cml3r6tbu006uml92i04ucaj4	cml3r5kvx0000ml92ix4ujwrx	ACCEPTED		2026-02-02 09:28:04.515	\N	1	REVIEW
\.


--
-- Data for Name: Discussion; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public."Discussion" (id, "submissionId", subject, stage, "isClosed", "createdAt") FROM stdin;
cml4yxipy000110dlbfjpyixq	cml3r6tbu006uml92i04ucaj4	FDH	COPYEDITING	t	2026-02-02 09:29:34.727
\.


--
-- Data for Name: DiscussionMessage; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public."DiscussionMessage" (id, "discussionId", "userId", message, attachments, "createdAt") FROM stdin;
cml4yxipy000310dlruz30dia	cml4yxipy000110dlbfjpyixq	cml3r5mbd0001ml92mpclmugy	FH	{}	2026-02-02 09:29:34.727
\.


--
-- Data for Name: DiscussionParticipant; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public."DiscussionParticipant" (id, "discussionId", "userId") FROM stdin;
cml4yxipy000510dliewh2b1g	cml4yxipy000110dlbfjpyixq	cml3r5mbd0001ml92mpclmugy
\.


--
-- Data for Name: EmailLog; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public."EmailLog" (id, "journalId", "to", subject, body, status, error, "createdAt") FROM stdin;
\.


--
-- Data for Name: EmailTemplate; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public."EmailTemplate" (id, "journalId", key, name, subject, body, "isCustom") FROM stdin;
cml5607q60000byb3rf495lbc	cml3r5sdg0008ml92zuc0b1jf	SUBMISSION_ACK	Submission Acknowledgment	Submission Received: {$submissionTitle}	Dear {$authorName},\n\nThank you for submitting your manuscript, "{$submissionTitle}", to {$journalName}. You can track your submission progress at the link below.\n\nBest regards,\nEditorial Office	f
cml5607q60001byb3aiys7i78	cml3r5sdg0008ml92zuc0b1jf	REVIEW_REQUEST	Reviewer Invitation	Review Invitation: {$submissionTitle}	Dear {$reviewerName},\n\nI believe your expertise would be valuable for reviewing the manuscript "{$submissionTitle}". Please let us know if you can complete this review within 14 days.\n\nSincerely,\n{$editorName}	f
cml5607q60002byb3zhz4hstx	cml3r5sdg0008ml92zuc0b1jf	DECISION_ACCEPT	Decision: Accept	Acceptance Notice: {$submissionTitle}	Dear {$authorName},\n\nWe are pleased to inform you that your manuscript, "{$submissionTitle}", has been accepted for publication in {$journalName}.\n\nCongratulations!	f
cml5607q60003byb3qavv8l1m	cml3r5sdg0008ml92zuc0b1jf	DECISION_REVISIONS	Decision: Revisions Required	Revisions Required: {$submissionTitle}	Dear {$authorName},\n\nOur editorial team has reviewed your manuscript, "{$submissionTitle}". We believe it has potential but requires revisions based on the reviewer comments provided below.\n\nPlease submit your revised manuscript within 30 days.\n\nSincerely,\n{$editorName}	f
cml5607q60004byb3snkihl2e	cml3r5sdg0008ml92zuc0b1jf	DECISION_RESUBMIT	Decision: Resubmit for Review	Resubmit for Review: {$submissionTitle}	Dear {$authorName},\n\nThank you for submitting "{$submissionTitle}" to {$journalName}. After initial review, the editors have decided that the manuscript requires major revisions and must be resubmitted for a new round of peer review if you wish to proceed.\n\nBest regards,\n{$editorName}	f
cml5607q60005byb3p1s8ctpl	cml3r5sdg0008ml92zuc0b1jf	DECISION_DECLINE	Decision: Decline	Editorial Decision: {$submissionTitle}	Dear {$authorName},\n\nThank you for giving us the opportunity to consider your manuscript, "{$submissionTitle}". Unfortunately, after careful review, we are unable to accept it for publication in {$journalName} at this time.\n\nWe wish you the best of luck with your research.\n\nSincerely,\n{$editorName}	f
\.


--
-- Data for Name: Issue; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public."Issue" (id, "journalId", "volumeId", number, year, title, "isPublished", "datePublished", "coverImage", description, "isCurrent", "urlPath") FROM stdin;
cml3r5xyv000oml92poejl9x5	cml3r5sdg0008ml92zuc0b1jf	cml3r5xa2000mml92eg59z17h	1	2022	\N	t	2022-02-14 18:30:00	\N	\N	f	\N
cml3r62o3001iml92tcmu7p3f	cml3r5sdg0008ml92zuc0b1jf	cml3r5xa2000mml92eg59z17h	2	2022	\N	t	2022-05-14 18:30:00	\N	\N	f	\N
cml3r66of002cml92wdkx86a6	cml3r5sdg0008ml92zuc0b1jf	cml3r5xa2000mml92eg59z17h	3	2022	\N	t	2022-08-14 18:30:00	\N	\N	f	\N
cml3r6a1r002yml92chs0483k	cml3r5sdg0008ml92zuc0b1jf	cml3r5xa2000mml92eg59z17h	4	2022	\N	t	2022-11-14 18:30:00	\N	\N	f	\N
cml3r6eeu003uml92f1zxiac4	cml3r5sdg0008ml92zuc0b1jf	cml3r6e2d003sml92tp2g1mm6	1	2023	\N	t	2023-02-14 18:30:00	\N	\N	f	\N
cml3r6hw9004kml92ju4vfl4w	cml3r5sdg0008ml92zuc0b1jf	cml3r6e2d003sml92tp2g1mm6	2	2023	\N	t	2023-05-14 18:30:00	\N	\N	f	\N
cml3r6llq005aml92eymp30j8	cml3r5sdg0008ml92zuc0b1jf	cml3r6e2d003sml92tp2g1mm6	3	2023	\N	t	2023-08-14 18:30:00	\N	\N	f	\N
cml3r6pmz0064ml92jowoe0uz	cml3r5sdg0008ml92zuc0b1jf	cml3r6e2d003sml92tp2g1mm6	4	2023	\N	t	2023-11-14 18:30:00	\N	\N	f	\N
cml3r6sze006sml92wncubgd1	cml3r5sdg0008ml92zuc0b1jf	cml3r6smx006qml92wokywqc6	1	2024	Inaugural Issue	t	2024-02-14 18:30:00	\N	\N	f	\N
\.


--
-- Data for Name: IssueGalley; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public."IssueGalley" (id, "issueId", label, locale, "publisherId", "fileUrl", "createdAt") FROM stdin;
\.


--
-- Data for Name: Journal; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public."Journal" (id, name, subdomain, description, issn, publisher, "doiPrefix", "enableAiReview", settings, abbreviation, country, "editorialTeam", initials, "journalSummary", "onlineIssn", "printIssn", url, "contactAddress", "contactAffiliation", "contactEmail", "contactName", "contactPhone", "supportEmail", "supportName", "supportPhone", "faviconUrl", "footerContent", "logoUrl", "themeSettings", "accentColor", "bodyFont", "facebookUrl", "headingFont", "instagramUrl", "linkedinUrl", "primaryColor", "twitterUrl", "heroBackgroundUrl", "thumbnailUrl", "authorsInfo", "librariansInfo", "readersInfo", "createdAt", "authorGuidelines", "reviewerInstructions", "submissionChecklist") FROM stdin;
cml40bi880000ahxdo338g8db	ABC	abc	dsf	\N	\N	\N	t	\N	\N	\N	\N	ABC	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	#005a8e	Inter	\N	Inter	\N	\N	#007ab2	\N	\N	\N	\N	\N	\N	2026-02-01 17:20:40.713	\N	\N	\N
cml3r5sdg0008ml92zuc0b1jf	Journal of Biomedical Engineering	jbme	A leading international venue for peer-reviewed research in biomedical engineering, biotechnology, and clinical applications.	2345-6789	Sciforce Publications	10.1234	t	{"access": {"registrationMode": "manager", "restrictSiteAccess": true, "restrictArticleAccess": false}, "apc_amount": 0, "license_url": "http://creativecommons.org/licenses/by/4.0/", "apc_currency": "USD", "indexing_tags": "", "apc_instructions": "", "copyright_holder": "Publisher"}	\N	\N	\N	\N	\N	\N	\N	\N	123 Research Parkway\nSuite 400\nInnovation District, CA 94043\nUSA	Department of Biomedical Engineering, Tech University	editor@jbme.sciforce.org	Dr. Sarah Mitchell	+1 (555) 123-4567	support@sciforce.org	Journal Support Team	+1 (555) 987-6543				{"fontBody": "Inter", "accentColor": "#1a2b3c", "fontHeading": "Inter", "borderRadius": "0.25rem", "primaryColor": "#007ab2"}	#005a8e	Inter		Inter			#007ab2		https://nvlpcurgmosecehl.public.blob.vercel-storage.com/branding/cml3r5sdg0008ml92zuc0b1jf/hero-1769981310690.png					2026-02-01 13:04:17.38	\N	\N	\N
cml3v1p2p0000g6cxwmv3gf1b	JAS	jas	DSF	\N	\N	\N	t	\N	\N	\N	\N	jAS	\N	\N	\N	\N	123 Research Parkway\nSuite 400\nInnovation District, CA 94043\nUSA	Department of Biomedical Engineering, Tech University	editor@jbme.sciforce.org	Dr. Sarah Mitchell	+1 (555) 123-4567	support@sciforce.org	Journal Support Team	+1 (555) 987-6543	\N	\N	\N	\N	#005a8e	Inter	\N	Inter	\N	\N	#007ab2	\N	\N	\N	\N	\N	\N	2026-02-01 14:53:04.946	\N	\N	\N
\.


--
-- Data for Name: LibraryFile; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public."LibraryFile" (id, "journalId", name, type, description, "fileUrl", "publicAccess", "createdAt") FROM stdin;
cml53pth7000nrt5bpt7md3t5	cml3r5sdg0008ml92zuc0b1jf	fg	Permissions		https://nvlpcurgmosecehl.public.blob.vercel-storage.com/library/cml3r5sdg0008ml92zuc0b1jf/1770032612051-37d01116-ea9a-43f7-b4a0-0bb90b0eeaaa.png	f	2026-02-02 11:43:33.275
\.


--
-- Data for Name: NavigationMenuItem; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public."NavigationMenuItem" (id, "journalId", label, url, "pageId", "parentId", "order", type) FROM stdin;
\.


--
-- Data for Name: Payment; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public."Payment" (id, "journalId", "userId", amount, currency, status, type, "createdAt", description, gateway, "transactionId", "submissionId") FROM stdin;
\.


--
-- Data for Name: PlagiarismCheck; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public."PlagiarismCheck" (id, "submissionId", score, provider, "reportUrl", "createdAt") FROM stdin;
\.


--
-- Data for Name: ReviewAssignment; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public."ReviewAssignment" (id, "submissionId", "reviewerId", status, score, comments, "dateAssigned", "dateCompleted", "commentsForAuthor", "commentsForEditor", "dateResponse", "reviewMethod", "dueAt", "responseDueAt", "reviewRoundId", recommendation, "reviewFormId") FROM stdin;
\.


--
-- Data for Name: ReviewForm; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public."ReviewForm" (id, "journalId", title, description, "isActive", "createdAt", "updatedAt") FROM stdin;
cml55ztqn0001al4gnvlviwgf	cml3r5sdg0008ml92zuc0b1jf	Review Form	\N	t	2026-02-02 12:47:19.627	2026-02-02 12:47:19.627
\.


--
-- Data for Name: ReviewFormElement; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public."ReviewFormElement" (id, "formId", type, question, "isRequired", options, "order") FROM stdin;
\.


--
-- Data for Name: ReviewFormResponse; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public."ReviewFormResponse" (id, "assignmentId", "elementId", value) FROM stdin;
\.


--
-- Data for Name: ReviewRound; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public."ReviewRound" (id, "submissionId", "stageId", round, status) FROM stdin;
cml4yu6ub0005ll6cxhkakunh	cml3r6tbu006uml92i04ucaj4	REVIEW	1	1
\.


--
-- Data for Name: Section; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public."Section" (id, "journalId", title, abbrev) FROM stdin;
cml3r5vcf000eml92bhsforz5	cml3r5sdg0008ml92zuc0b1jf	Research Articles	RES
cml3r5vv1000gml92u3nz5aou	cml3r5sdg0008ml92zuc0b1jf	Review Articles	REV
cml3r5w7h000iml9268176gpd	cml3r5sdg0008ml92zuc0b1jf	Case Studies	CAS
cml3r5wrc000kml92gs4n0fsn	cml3r5sdg0008ml92zuc0b1jf	Editorial	EDI
\.


--
-- Data for Name: SiteSetting; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public."SiteSetting" (key, value, type) FROM stdin;
siteDescription	A leading platform for scientific research and open access journals.	string
primaryColor	#007ab2	string
supportEmail	support@sciforce.org	string
footerLinks	[{"label":"Privacy Policy","url":"/privacy"},{"label":"Terms of Service","url":"/terms"},{"label":"Contact Us","url":"/contact"}]	json
navigationItems	[{"label":"Home","url":"/"},{"label":"Journals","url":"/#journals"},{"label":"About","url":"/about"}]	json
siteTitle	SciForce Publications	string
contactEmail	winhubsolutions@gmail.com	\N
logoUrl	https://nvlpcurgmosecehl.public.blob.vercel-storage.com/branding/site-global/logo-1769980445020.png	\N
faviconUrl		\N
footerContent	© 2026 SciForce Publications. All Rights Reserved.	string
copyrightText	© 2026 SciForce	\N
heroTitle	Welcome to SciForce	string
heroDescription	Discover the latest in biomedical and scientific research.	string
showHeroSection	false	boolean
\.


--
-- Data for Name: StageAssignment; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public."StageAssignment" (id, "submissionId", "userId", role, "stageId", "dateAssigned") FROM stdin;
cml4yw38z0001izlmy97a2t45	cml3r6tbu006uml92i04ucaj4	cml3r5mbd0001ml92mpclmugy	EDITOR	SUBMISSION	2026-02-02 09:28:28.019
cml4z7yan000910dlkb8f82l9	cml3r6tuo006yml922xce4rqj	cml3r5mbd0001ml92mpclmugy	EDITOR	SUBMISSION	2026-02-02 09:37:41.468
\.


--
-- Data for Name: StaticPage; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public."StaticPage" (id, "journalId", path, title, content, "createdAt", "updatedAt", "isNoIndex", keywords, "metaDescription", "showInSitemap", "headerImage", "showHeaderImage") FROM stdin;
cml3r6xvb007eml92oq9m6exv	cml3r5sdg0008ml92zuc0b1jf	editorial-board	Editorial Board	<h2>Editor-in-Chief</h2><p>Prof. Sarah Editor, University of Medical Sciences</p><h2>Associate Editors</h2><ul><li>Dr. John Doe, Tech Institute</li><li>Dr. Mei Chen, Institute of Molecular Biology</li></ul>	2026-02-01 13:05:11.159	2026-02-01 13:05:11.159	f	\N	\N	t	\N	f
cml3r6wh3007cml92xeep4fgk	cml3r5sdg0008ml92zuc0b1jf	about	About the Journal	<h2>Focus and Scope</h2><p>The <strong>Journal of Biomedical Engineering</strong> is committed to publishing high-quality research...</p>	2026-02-01 13:05:09.114	2026-02-02 12:32:24.215	f	\N	\N	t	\N	f
\.


--
-- Data for Name: StorageConfig; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public."StorageConfig" (id, provider, config, "isActive", "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: Submission; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public."Submission" (id, "journalId", "sectionId", "authorId", title, abstract, language, status, "issueId", doi, "dateSubmitted", "datePublished", keywords, stage, "authorsJson", "coverImage", pages, "coverImageAltText", "urlPath", citations, prefix, subtitle, "copyrightHolder", "copyrightYear", "licenseUrl", agencies, coverage, disciplines, languages, rights, source, subjects, type) FROM stdin;
cml3r5yo0000qml92e839fdn6	cml3r5sdg0008ml92zuc0b1jf	cml3r5vv1000gml92u3nz5aou	cml3r5rii0007ml929s72ztad	Optimizing Tissue Scaffolds using Deep Learning	This study explores optimizing tissue scaffolds using deep learning. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml3r5xyv000oml92poejl9x5	10.1234/jbme.v1i1.101	2021-12-16 18:30:00	2022-02-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml3r5zjc000uml92kdnwd9fz	cml3r5sdg0008ml92zuc0b1jf	cml3r5vcf000eml92bhsforz5	cml3r5owi0004ml92qvfopa2b	Analysis of MRI Sequences in Vivo	This study explores analysis of mri sequences in vivo. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml3r5xyv000oml92poejl9x5	10.1234/jbme.v1i1.102	2021-12-16 18:30:00	2022-02-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml3r6025000yml92abcu82pb	cml3r5sdg0008ml92zuc0b1jf	cml3r5w7h000iml9268176gpd	cml3r5qng0006ml92ku9qoy7q	Review of Gene Editing Tools using CRISPR-Cas9	This study explores review of gene editing tools using crispr-cas9. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml3r5xyv000oml92poejl9x5	10.1234/jbme.v1i1.103	2021-12-16 18:30:00	2022-02-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml3r60kt0012ml92ge8n5xbd	cml3r5sdg0008ml92zuc0b1jf	cml3r5w7h000iml9268176gpd	cml3r5n6a0002ml928yo1m2i4	Optimizing Cardiac Valves using Deep Learning	This study explores optimizing cardiac valves using deep learning. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml3r5xyv000oml92poejl9x5	10.1234/jbme.v1i1.104	2021-12-16 18:30:00	2022-02-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml3r613l0016ml92bkpg6stq	cml3r5sdg0008ml92zuc0b1jf	cml3r5vv1000gml92u3nz5aou	cml3r5qng0006ml92ku9qoy7q	Analysis of Microfluidic Pumps using CRISPR-Cas9	This study explores analysis of microfluidic pumps using crispr-cas9. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml3r5xyv000oml92poejl9x5	10.1234/jbme.v1i1.105	2021-12-16 18:30:00	2022-02-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml3r61mf001aml92exjh0z01	cml3r5sdg0008ml92zuc0b1jf	cml3r5wrc000kml92gs4n0fsn	cml3r5o1c0003ml92l5oizvwv	Simulation of Biosensors for Low-Resource Settings	This study explores simulation of biosensors for low-resource settings. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml3r5xyv000oml92poejl9x5	10.1234/jbme.v1i1.106	2021-12-16 18:30:00	2022-02-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml3r6258001eml92169drylo	cml3r5sdg0008ml92zuc0b1jf	cml3r5vv1000gml92u3nz5aou	cml3r5o1c0003ml92l5oizvwv	Characterization of Neural Networks in Vitro	This study explores characterization of neural networks in vitro. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml3r5xyv000oml92poejl9x5	10.1234/jbme.v1i1.107	2021-12-16 18:30:00	2022-02-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml3r630o001kml92kwouewvg	cml3r5sdg0008ml92zuc0b1jf	cml3r5wrc000kml92gs4n0fsn	cml3r5o1c0003ml92l5oizvwv	Investigation into Wearable Monitors using Deep Learning	This study explores investigation into wearable monitors using deep learning. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml3r62o3001iml92tcmu7p3f	10.1234/jbme.v1i2.101	2022-03-15 18:30:00	2022-05-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml3r63jh001oml92cdl05p1z	cml3r5sdg0008ml92zuc0b1jf	cml3r5vcf000eml92bhsforz5	cml3r5owi0004ml92qvfopa2b	Simulation of Tissue Scaffolds in Vitro	This study explores simulation of tissue scaffolds in vitro. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml3r62o3001iml92tcmu7p3f	10.1234/jbme.v1i2.102	2022-03-15 18:30:00	2022-05-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml3r642a001sml92jcy94zro	cml3r5sdg0008ml92zuc0b1jf	cml3r5w7h000iml9268176gpd	cml3r5owi0004ml92qvfopa2b	Development of Tissue Scaffolds using CRISPR-Cas9	This study explores development of tissue scaffolds using crispr-cas9. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml3r62o3001iml92tcmu7p3f	10.1234/jbme.v1i2.103	2022-03-15 18:30:00	2022-05-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml3r64l0001wml92yjxxh01q	cml3r5sdg0008ml92zuc0b1jf	cml3r5w7h000iml9268176gpd	cml3r5o1c0003ml92l5oizvwv	Optimizing Wearable Monitors in Pediatric Patients	This study explores optimizing wearable monitors in pediatric patients. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml3r62o3001iml92tcmu7p3f	10.1234/jbme.v1i2.104	2022-03-15 18:30:00	2022-05-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml3r653x0020ml923vnvi75n	cml3r5sdg0008ml92zuc0b1jf	cml3r5w7h000iml9268176gpd	cml3r5owi0004ml92qvfopa2b	Review of Cardiac Valves using Deep Learning	This study explores review of cardiac valves using deep learning. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml3r62o3001iml92tcmu7p3f	10.1234/jbme.v1i2.105	2022-03-15 18:30:00	2022-05-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml3r65mr0024ml92lgpuq3k2	cml3r5sdg0008ml92zuc0b1jf	cml3r5vv1000gml92u3nz5aou	cml3r5o1c0003ml92l5oizvwv	Analysis of Prosthetic Limbs using Deep Learning	This study explores analysis of prosthetic limbs using deep learning. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml3r62o3001iml92tcmu7p3f	10.1234/jbme.v1i2.106	2022-03-15 18:30:00	2022-05-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml3r665l0028ml92o1wio428	cml3r5sdg0008ml92zuc0b1jf	cml3r5vv1000gml92u3nz5aou	cml3r5rii0007ml929s72ztad	Optimizing Drug Delivery Systems with Nanoparticle Conjugates	This study explores optimizing drug delivery systems with nanoparticle conjugates. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml3r62o3001iml92tcmu7p3f	10.1234/jbme.v1i2.107	2022-03-15 18:30:00	2022-05-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml3r670w002eml92idtg1flt	cml3r5sdg0008ml92zuc0b1jf	cml3r5wrc000kml92gs4n0fsn	cml3r5n6a0002ml928yo1m2i4	Investigation into Tissue Scaffolds for Low-Resource Settings	This study explores investigation into tissue scaffolds for low-resource settings. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml3r66of002cml92wdkx86a6	10.1234/jbme.v1i3.101	2022-06-15 18:30:00	2022-08-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml3r67jq002iml92lnht39fk	cml3r5sdg0008ml92zuc0b1jf	cml3r5w7h000iml9268176gpd	cml3r5owi0004ml92qvfopa2b	Optimizing Drug Delivery Systems using Deep Learning	This study explores optimizing drug delivery systems using deep learning. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml3r66of002cml92wdkx86a6	10.1234/jbme.v1i3.102	2022-06-15 18:30:00	2022-08-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml3r682k002mml92scjl5tvs	cml3r5sdg0008ml92zuc0b1jf	cml3r5vcf000eml92bhsforz5	cml3r5n6a0002ml928yo1m2i4	Simulation of MRI Sequences using CRISPR-Cas9	This study explores simulation of mri sequences using crispr-cas9. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml3r66of002cml92wdkx86a6	10.1234/jbme.v1i3.103	2022-06-15 18:30:00	2022-08-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml3r6904002qml92ufpbcenc	cml3r5sdg0008ml92zuc0b1jf	cml3r5vv1000gml92u3nz5aou	cml3r5qng0006ml92ku9qoy7q	Simulation of Wearable Monitors in Vivo	This study explores simulation of wearable monitors in vivo. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml3r66of002cml92wdkx86a6	10.1234/jbme.v1i3.105	2022-06-15 18:30:00	2022-08-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml3r69iy002uml929a6ko8mm	cml3r5sdg0008ml92zuc0b1jf	cml3r5vv1000gml92u3nz5aou	cml3r5qng0006ml92ku9qoy7q	Comparative Study of Cardiac Valves in Vivo	This study explores comparative study of cardiac valves in vivo. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml3r66of002cml92wdkx86a6	10.1234/jbme.v1i3.106	2022-06-15 18:30:00	2022-08-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml3r6aeb0030ml927z8k27cz	cml3r5sdg0008ml92zuc0b1jf	cml3r5vv1000gml92u3nz5aou	cml3r5n6a0002ml928yo1m2i4	Simulation of Prosthetic Limbs for Low-Resource Settings	This study explores simulation of prosthetic limbs for low-resource settings. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml3r6a1r002yml92chs0483k	10.1234/jbme.v1i4.101	2022-09-15 18:30:00	2022-11-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml3r6ax70034ml92pok43lou	cml3r5sdg0008ml92zuc0b1jf	cml3r5vv1000gml92u3nz5aou	cml3r5pry0005ml92dysws8u8	Evaluating the Efficacy of Prosthetic Limbs in Pediatric Patients	This study explores evaluating the efficacy of prosthetic limbs in pediatric patients. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml3r6a1r002yml92chs0483k	10.1234/jbme.v1i4.102	2022-09-15 18:30:00	2022-11-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml3r6bfx0038ml92vnveukz3	cml3r5sdg0008ml92zuc0b1jf	cml3r5w7h000iml9268176gpd	cml3r5rii0007ml929s72ztad	Analysis of Biosensors via 3D Bioprinting	This study explores analysis of biosensors via 3d bioprinting. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml3r6a1r002yml92chs0483k	10.1234/jbme.v1i4.103	2022-09-15 18:30:00	2022-11-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml3r6byo003cml92qptn460a	cml3r5sdg0008ml92zuc0b1jf	cml3r5w7h000iml9268176gpd	cml3r5o1c0003ml92l5oizvwv	Evaluating the Efficacy of Gene Editing Tools using Deep Learning	This study explores evaluating the efficacy of gene editing tools using deep learning. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml3r6a1r002yml92chs0483k	10.1234/jbme.v1i4.104	2022-09-15 18:30:00	2022-11-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml3r6chi003gml92j8phezaw	cml3r5sdg0008ml92zuc0b1jf	cml3r5vcf000eml92bhsforz5	cml3r5owi0004ml92qvfopa2b	Comparative Study of MRI Sequences under Flow Conditions	This study explores comparative study of mri sequences under flow conditions. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml3r6a1r002yml92chs0483k	10.1234/jbme.v1i4.105	2022-09-15 18:30:00	2022-11-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml3r6d0a003kml92kiyntzfe	cml3r5sdg0008ml92zuc0b1jf	cml3r5w7h000iml9268176gpd	cml3r5o1c0003ml92l5oizvwv	Development of Wearable Monitors with Nanoparticle Conjugates	This study explores development of wearable monitors with nanoparticle conjugates. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml3r6a1r002yml92chs0483k	10.1234/jbme.v1i4.106	2022-09-15 18:30:00	2022-11-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml3r6djk003oml92vc1lqqdo	cml3r5sdg0008ml92zuc0b1jf	cml3r5wrc000kml92gs4n0fsn	cml3r5rii0007ml929s72ztad	Comparative Study of Tissue Scaffolds for Low-Resource Settings	This study explores comparative study of tissue scaffolds for low-resource settings. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml3r6a1r002yml92chs0483k	10.1234/jbme.v1i4.107	2022-09-15 18:30:00	2022-11-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml3r6era003wml92n3rhz60l	cml3r5sdg0008ml92zuc0b1jf	cml3r5vv1000gml92u3nz5aou	cml3r5n6a0002ml928yo1m2i4	Investigation into Neural Networks with Nanoparticle Conjugates	This study explores investigation into neural networks with nanoparticle conjugates. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml3r6eeu003uml92f1zxiac4	10.1234/jbme.v2i1.101	2022-12-16 18:30:00	2023-02-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml3r6fa30040ml926fkik39t	cml3r5sdg0008ml92zuc0b1jf	cml3r5vcf000eml92bhsforz5	cml3r5qng0006ml92ku9qoy7q	Evaluating the Efficacy of Wearable Monitors under Flow Conditions	This study explores evaluating the efficacy of wearable monitors under flow conditions. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml3r6eeu003uml92f1zxiac4	10.1234/jbme.v2i1.102	2022-12-16 18:30:00	2023-02-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml3r6fsv0044ml92k85rkqvl	cml3r5sdg0008ml92zuc0b1jf	cml3r5vcf000eml92bhsforz5	cml3r5pry0005ml92dysws8u8	Characterization of Tissue Scaffolds with Nanoparticle Conjugates	This study explores characterization of tissue scaffolds with nanoparticle conjugates. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml3r6eeu003uml92f1zxiac4	10.1234/jbme.v2i1.103	2022-12-16 18:30:00	2023-02-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml3r6gbq0048ml92w6iv0bva	cml3r5sdg0008ml92zuc0b1jf	cml3r5vv1000gml92u3nz5aou	cml3r5owi0004ml92qvfopa2b	Optimizing Wearable Monitors in Vivo	This study explores optimizing wearable monitors in vivo. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml3r6eeu003uml92f1zxiac4	10.1234/jbme.v2i1.104	2022-12-16 18:30:00	2023-02-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml3r6guk004cml92laakdc5v	cml3r5sdg0008ml92zuc0b1jf	cml3r5vv1000gml92u3nz5aou	cml3r5owi0004ml92qvfopa2b	Investigation into Microfluidic Pumps using Deep Learning	This study explores investigation into microfluidic pumps using deep learning. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml3r6eeu003uml92f1zxiac4	10.1234/jbme.v2i1.105	2022-12-16 18:30:00	2023-02-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml3r6hdf004gml92meag1pum	cml3r5sdg0008ml92zuc0b1jf	cml3r5vv1000gml92u3nz5aou	cml3r5owi0004ml92qvfopa2b	Optimizing Tissue Scaffolds in Pediatric Patients	This study explores optimizing tissue scaffolds in pediatric patients. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml3r6eeu003uml92f1zxiac4	10.1234/jbme.v2i1.106	2022-12-16 18:30:00	2023-02-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml3r6i8v004mml92yb3op9k8	cml3r5sdg0008ml92zuc0b1jf	cml3r5vv1000gml92u3nz5aou	cml3r5qng0006ml92ku9qoy7q	Review of Wearable Monitors for Low-Resource Settings	This study explores review of wearable monitors for low-resource settings. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml3r6hw9004kml92ju4vfl4w	10.1234/jbme.v2i2.101	2023-03-15 18:30:00	2023-05-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml3r6irl004qml921klqi28y	cml3r5sdg0008ml92zuc0b1jf	cml3r5wrc000kml92gs4n0fsn	cml3r5rii0007ml929s72ztad	Simulation of Biosensors under Flow Conditions	This study explores simulation of biosensors under flow conditions. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml3r6hw9004kml92ju4vfl4w	10.1234/jbme.v2i2.102	2023-03-15 18:30:00	2023-05-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml3r6jad004uml92dghu5rpj	cml3r5sdg0008ml92zuc0b1jf	cml3r5vv1000gml92u3nz5aou	cml3r5n6a0002ml928yo1m2i4	Novel Method for Cardiac Valves with Nanoparticle Conjugates	This study explores novel method for cardiac valves with nanoparticle conjugates. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml3r6hw9004kml92ju4vfl4w	10.1234/jbme.v2i2.103	2023-03-15 18:30:00	2023-05-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml3r6jtz004yml92s5wjn0zc	cml3r5sdg0008ml92zuc0b1jf	cml3r5wrc000kml92gs4n0fsn	cml3r5pry0005ml92dysws8u8	Investigation into Microfluidic Pumps in Vitro	This study explores investigation into microfluidic pumps in vitro. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml3r6hw9004kml92ju4vfl4w	10.1234/jbme.v2i2.104	2023-03-15 18:30:00	2023-05-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml3r6kk80052ml926qmlej1x	cml3r5sdg0008ml92zuc0b1jf	cml3r5vcf000eml92bhsforz5	cml3r5rii0007ml929s72ztad	Comparative Study of Neural Networks using CRISPR-Cas9	This study explores comparative study of neural networks using crispr-cas9. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml3r6hw9004kml92ju4vfl4w	10.1234/jbme.v2i2.105	2023-03-15 18:30:00	2023-05-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml3r6l2w0056ml921xpsei5x	cml3r5sdg0008ml92zuc0b1jf	cml3r5w7h000iml9268176gpd	cml3r5rii0007ml929s72ztad	Characterization of Drug Delivery Systems with Nanoparticle Conjugates	This study explores characterization of drug delivery systems with nanoparticle conjugates. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml3r6hw9004kml92ju4vfl4w	10.1234/jbme.v2i2.106	2023-03-15 18:30:00	2023-05-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml3r6ly6005cml925k96ib3z	cml3r5sdg0008ml92zuc0b1jf	cml3r5w7h000iml9268176gpd	cml3r5pry0005ml92dysws8u8	Evaluating the Efficacy of Gene Editing Tools via 3D Bioprinting	This study explores evaluating the efficacy of gene editing tools via 3d bioprinting. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml3r6llq005aml92eymp30j8	10.1234/jbme.v2i3.101	2023-06-15 18:30:00	2023-08-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml3r6mh1005gml92glm98lzg	cml3r5sdg0008ml92zuc0b1jf	cml3r5vcf000eml92bhsforz5	cml3r5owi0004ml92qvfopa2b	Simulation of Gene Editing Tools in Pediatric Patients	This study explores simulation of gene editing tools in pediatric patients. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml3r6llq005aml92eymp30j8	10.1234/jbme.v2i3.102	2023-06-15 18:30:00	2023-08-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml3r6mzv005kml92rz7fkg03	cml3r5sdg0008ml92zuc0b1jf	cml3r5wrc000kml92gs4n0fsn	cml3r5rii0007ml929s72ztad	Characterization of Prosthetic Limbs in Vivo	This study explores characterization of prosthetic limbs in vivo. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml3r6llq005aml92eymp30j8	10.1234/jbme.v2i3.103	2023-06-15 18:30:00	2023-08-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml3r6nip005oml925ncpxifo	cml3r5sdg0008ml92zuc0b1jf	cml3r5vv1000gml92u3nz5aou	cml3r5rii0007ml929s72ztad	Novel Method for Gene Editing Tools using Deep Learning	This study explores novel method for gene editing tools using deep learning. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml3r6llq005aml92eymp30j8	10.1234/jbme.v2i3.104	2023-06-15 18:30:00	2023-08-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml3r6o1j005sml92n3fo61ri	cml3r5sdg0008ml92zuc0b1jf	cml3r5vcf000eml92bhsforz5	cml3r5n6a0002ml928yo1m2i4	Comparative Study of Tissue Scaffolds using Deep Learning	This study explores comparative study of tissue scaffolds using deep learning. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml3r6llq005aml92eymp30j8	10.1234/jbme.v2i3.105	2023-06-15 18:30:00	2023-08-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml3r6ol8005wml92fso3zbzg	cml3r5sdg0008ml92zuc0b1jf	cml3r5vv1000gml92u3nz5aou	cml3r5o1c0003ml92l5oizvwv	Review of Biosensors in Vivo	This study explores review of biosensors in vivo. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml3r6llq005aml92eymp30j8	10.1234/jbme.v2i3.106	2023-06-15 18:30:00	2023-08-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml3r6p440060ml926y7m04hp	cml3r5sdg0008ml92zuc0b1jf	cml3r5wrc000kml92gs4n0fsn	cml3r5pry0005ml92dysws8u8	Optimizing Wearable Monitors using Deep Learning	This study explores optimizing wearable monitors using deep learning. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml3r6llq005aml92eymp30j8	10.1234/jbme.v2i3.107	2023-06-15 18:30:00	2023-08-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml3r6pzk0066ml92gjfxpmbe	cml3r5sdg0008ml92zuc0b1jf	cml3r5wrc000kml92gs4n0fsn	cml3r5rii0007ml929s72ztad	Characterization of Microfluidic Pumps under Flow Conditions	This study explores characterization of microfluidic pumps under flow conditions. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml3r6pmz0064ml92jowoe0uz	10.1234/jbme.v2i4.101	2023-09-15 18:30:00	2023-11-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml3r6qj4006aml92pczqdgmq	cml3r5sdg0008ml92zuc0b1jf	cml3r5vcf000eml92bhsforz5	cml3r5owi0004ml92qvfopa2b	Simulation of Biosensors with Nanoparticle Conjugates	This study explores simulation of biosensors with nanoparticle conjugates. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml3r6pmz0064ml92jowoe0uz	10.1234/jbme.v2i4.102	2023-09-15 18:30:00	2023-11-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml3r6r2d006eml92vz2yl0kt	cml3r5sdg0008ml92zuc0b1jf	cml3r5w7h000iml9268176gpd	cml3r5qng0006ml92ku9qoy7q	Development of Tissue Scaffolds in Pediatric Patients	This study explores development of tissue scaffolds in pediatric patients. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml3r6pmz0064ml92jowoe0uz	10.1234/jbme.v2i4.103	2023-09-15 18:30:00	2023-11-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml3r6rl7006iml92eggk20f0	cml3r5sdg0008ml92zuc0b1jf	cml3r5w7h000iml9268176gpd	cml3r5qng0006ml92ku9qoy7q	Development of Cardiac Valves using CRISPR-Cas9	This study explores development of cardiac valves using crispr-cas9. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml3r6pmz0064ml92jowoe0uz	10.1234/jbme.v2i4.104	2023-09-15 18:30:00	2023-11-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml3r6s42006mml92gl8wkt93	cml3r5sdg0008ml92zuc0b1jf	cml3r5w7h000iml9268176gpd	cml3r5rii0007ml929s72ztad	Development of Microfluidic Pumps in Vitro	This study explores development of microfluidic pumps in vitro. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml3r6pmz0064ml92jowoe0uz	10.1234/jbme.v2i4.105	2023-09-15 18:30:00	2023-11-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml3r6uwi0076ml92sz4oyh2h	cml3r5sdg0008ml92zuc0b1jf	cml3r5vcf000eml92bhsforz5	cml3r5pry0005ml92dysws8u8	Machine Learning Approaches for EEG Signal Classification	Electroencephalography (EEG) signals are complex and non-stationary...	en	PUBLISHED	cml3r6sze006sml92wncubgd1	10.1234/jbme.v3i1.104	2023-12-16 18:30:00	2024-02-14 18:30:00	{"machine learning",EEG,BCI}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml454bew00019qb1c6cl07pm	cml3v1p2p0000g6cxwmv3gf1b	\N	cml3r5kvx0000ml92ix4ujwrx	Untitled Submission		en	SUBMITTED	\N	\N	2026-02-01 19:35:03.367	\N	\N	SUBMISSION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml4qty9w000ds2zy5knaz8oh	cml3r5sdg0008ml92zuc0b1jf	\N	cml3r5kvx0000ml92ix4ujwrx	Untitled Submission		en	SUBMITTED	\N	\N	2026-02-02 05:42:51.328	\N	\N	SUBMISSION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml3r6tbu006uml92i04ucaj4	cml3r5sdg0008ml92zuc0b1jf	cml3r5vcf000eml92bhsforz5	cml3r5n6a0002ml928yo1m2i4	Novel Microfluidic Devices for Circulating Tumor Cell Detection	We present a novel microfluidic platform capable of high-throughput isolation of circulating tumor cells (CTCs) from whole blood...MGBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC	en	PUBLISHED	cml3r6sze006sml92wncubgd1	10.1234/jbme.v3i1.101	2023-12-16 18:30:00	2024-02-15 00:00:00	{microfluidics,cancer,"liquid biopsy"}	COPYEDITING	\N	https://nvlpcurgmosecehl.public.blob.vercel-storage.com/issues/1770024847059-banner-2.webp				\N	HGK		\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml3r6tuo006yml922xce4rqj	cml3r5sdg0008ml92zuc0b1jf	cml3r5vv1000gml92u3nz5aou	cml3r5o1c0003ml92l5oizvwv	Graphene-based Biosensors: A Comprehensive Review	Graphene has emerged as a revolutionary material in the field of biosensing...	en	ACCEPTED	cml3r6sze006sml92wncubgd1	10.1234/jbme.v3i1.102	2023-12-16 18:30:00	2024-02-15 00:00:00	{graphene,biosensors,nanotechnology}	PRODUCTION	\N	https://nvlpcurgmosecehl.public.blob.vercel-storage.com/issues/1770024926472-banner-2.webp		CVN		\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml53dlxe000jrt5bsuvs9cu7	cml3r5sdg0008ml92zuc0b1jf	\N	cml3r5kvx0000ml92ix4ujwrx	Untitled Submission		en	SUBMITTED	\N	\N	2026-02-02 11:34:03.811	\N	\N	SUBMISSION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml3r6udr0072ml92ok76em4k	cml3r5sdg0008ml92zuc0b1jf	cml3r5vcf000eml92bhsforz5	cml3r5owi0004ml92qvfopa2b	3D Bioprinting of Vascularized Tissue Constructs	The fabrication of thick, vascularized tissue constructs remains a major challenge...	en	PUBLISHED	cml3r6sze006sml92wncubgd1	10.1234/jbme.v3i1.103	2023-12-16 18:30:00	2024-02-14 18:30:00	{"3D bioprinting","tissue engineering"}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
\.


--
-- Data for Name: SubmissionFile; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public."SubmissionFile" (id, "submissionId", type, path, "fileStage", revision, "originalName", "isHtml", "mimeType", "createdAt", "order") FROM stdin;
cml3r5z0l000sml922lyeyy4q	cml3r5yo0000qml92e839fdn6	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-01 13:04:25.989	0
cml3r5zpk000wml92jlfo9aqe	cml3r5zjc000uml92kdnwd9fz	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-01 13:04:26.888	0
cml3r608f0010ml92mq495zav	cml3r6025000yml92abcu82pb	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-01 13:04:27.568	0
cml3r60r30014ml92awoz7g13	cml3r60kt0012ml92ge8n5xbd	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-01 13:04:28.239	0
cml3r619w0018ml92s28cl6wc	cml3r613l0016ml92bkpg6stq	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-01 13:04:28.916	0
cml3r61sq001cml92gu3ipie7	cml3r61mf001aml92exjh0z01	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-01 13:04:29.594	0
cml3r62bk001gml92cticqcke	cml3r6258001eml92169drylo	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-01 13:04:30.272	0
cml3r636z001mml92yhtsvujl	cml3r630o001kml92kwouewvg	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-01 13:04:31.403	0
cml3r63pr001qml92k8g4w36u	cml3r63jh001oml92cdl05p1z	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-01 13:04:32.079	0
cml3r648k001uml92ejwj0v89	cml3r642a001sml92jcy94zro	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-01 13:04:32.757	0
cml3r64rd001yml923ddv4pvh	cml3r64l0001wml92yjxxh01q	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-01 13:04:33.434	0
cml3r65a90022ml928aopcvyo	cml3r653x0020ml923vnvi75n	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-01 13:04:34.114	0
cml3r65t20026ml92uc9100gm	cml3r65mr0024ml92lgpuq3k2	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-01 13:04:34.79	0
cml3r66c0002aml929v1wwpko	cml3r665l0028ml92o1wio428	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-01 13:04:35.472	0
cml3r6776002gml92vc4lp9tz	cml3r670w002eml92idtg1flt	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-01 13:04:36.595	0
cml3r67q1002kml92wea6xc62	cml3r67jq002iml92lnht39fk	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-01 13:04:37.274	0
cml3r688w002oml927ebuvs0y	cml3r682k002mml92scjl5tvs	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-01 13:04:37.952	0
cml3r696g002sml9248mzuwow	cml3r6904002qml92ufpbcenc	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-01 13:04:39.16	0
cml3r69p8002wml92ocay7489	cml3r69iy002uml929a6ko8mm	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-01 13:04:39.837	0
cml3r6akm0032ml92mmhluspl	cml3r6aeb0030ml927z8k27cz	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-01 13:04:40.967	0
cml3r6b3i0036ml9287pm8q96	cml3r6ax70034ml92pok43lou	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-01 13:04:41.646	0
cml3r6bm5003aml92wzfyj7mp	cml3r6bfx0038ml92vnveukz3	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-01 13:04:42.318	0
cml3r6c50003eml92uucclp46	cml3r6byo003cml92qptn460a	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-01 13:04:42.996	0
cml3r6cnt003iml92qbsb86a3	cml3r6chi003gml92j8phezaw	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-01 13:04:43.673	0
cml3r6d72003mml92km1pzkfq	cml3r6d0a003kml92kiyntzfe	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-01 13:04:44.366	0
cml3r6dpv003qml927ubicf23	cml3r6djk003oml92vc1lqqdo	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-01 13:04:45.043	0
cml3r6exl003yml92rhiz6ww9	cml3r6era003wml92n3rhz60l	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-01 13:04:46.618	0
cml3r6fgc0042ml92n7htgp3d	cml3r6fa30040ml926fkik39t	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-01 13:04:47.292	0
cml3r6fz70046ml92tdkxf3j5	cml3r6fsv0044ml92k85rkqvl	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-01 13:04:47.971	0
cml3r6gi1004aml92zei4clgw	cml3r6gbq0048ml92w6iv0bva	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-01 13:04:48.65	0
cml3r6h0v004eml92fbr6ivjz	cml3r6guk004cml92laakdc5v	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-01 13:04:49.328	0
cml3r6hjp004iml927kuf1byr	cml3r6hdf004gml92meag1pum	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-01 13:04:50.006	0
cml3r6if7004oml927zy3n0d6	cml3r6i8v004mml92yb3op9k8	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-01 13:04:51.14	0
cml3r6ixv004sml92bzb6gx3u	cml3r6irl004qml921klqi28y	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-01 13:04:51.812	0
cml3r6jgp004wml92e6d52qpw	cml3r6jad004uml92dghu5rpj	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-01 13:04:52.49	0
cml3r6k1k0050ml92mlxhirmc	cml3r6jtz004yml92s5wjn0zc	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-01 13:04:53.241	0
cml3r6kqg0054ml92v1uejq77	cml3r6kk80052ml926qmlej1x	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-01 13:04:54.137	0
cml3r6l970058ml92ax4lr6r2	cml3r6l2w0056ml921xpsei5x	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-01 13:04:54.811	0
cml3r6m4i005eml92swyk1p1q	cml3r6ly6005cml925k96ib3z	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-01 13:04:55.938	0
cml3r6mnc005iml92ngs9gwqy	cml3r6mh1005gml92glm98lzg	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-01 13:04:56.616	0
cml3r6n67005mml92gfucvlwk	cml3r6mzv005kml92rz7fkg03	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-01 13:04:57.295	0
cml3r6np0005qml92wluke0zp	cml3r6nip005oml925ncpxifo	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-01 13:04:57.973	0
cml3r6o8h005uml922zn725vd	cml3r6o1j005sml92n3fo61ri	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-01 13:04:58.673	0
cml3r6ork005yml92mk76nf29	cml3r6ol8005wml92fso3zbzg	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-01 13:04:59.36	0
cml3r6paf0062ml92dbcjux6b	cml3r6p440060ml926y7m04hp	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-01 13:05:00.04	0
cml3r6q680068ml92in32g55l	cml3r6pzk0066ml92gjfxpmbe	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-01 13:05:01.185	0
cml3r6qpd006cml92p9ohr5ze	cml3r6qj4006aml92pczqdgmq	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-01 13:05:01.874	0
cml3r6r8p006gml92yklctg4x	cml3r6r2d006eml92vz2yl0kt	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-01 13:05:02.569	0
cml3r6rrk006kml92wm2q46my	cml3r6rl7006iml92eggk20f0	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-01 13:05:03.248	0
cml3r6sad006oml92u1ks4iel	cml3r6s42006mml92gl8wkt93	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-01 13:05:03.926	0
cml3r6ti6006wml92pfpdxice	cml3r6tbu006uml92i04ucaj4	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-01 13:05:05.502	0
cml3r6u100070ml92jo8g8kpq	cml3r6tuo006yml922xce4rqj	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-01 13:05:06.18	0
cml3r6v2r0078ml92hokorqir	cml3r6uwi0076ml92sz4oyh2h	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-01 13:05:07.54	0
cml4ytowj0001ll6chuo2zxb7	cml3r6tbu006uml92i04ucaj4	SUPPLEMENTARY	https://nvlpcurgmosecehl.public.blob.vercel-storage.com/submissions/cml3r6tbu006uml92i04ucaj4/cml3r6tbu006uml92i04ucaj4-SUPPLEMENTARY-1770024395807-238-Manuscript-1452-1-10-20250429.pdf	SUBMISSION	1	238-Manuscript-1452-1-10-20250429.pdf	f	application/pdf	2026-02-02 09:26:36.115	0
cml52v8iu0003rt5boel4j5sr	cml3r6udr0072ml92ok76em4k	MANUSCRIPT	https://nvlpcurgmosecehl.public.blob.vercel-storage.com/submissions/cml3r6udr0072ml92ok76em4k/galleys/galley-cml3r6udr0072ml92ok76em4k-1770031182881-238-Manuscript-1452-1-10-20250429.pdf	GALLEY	1	PDF	f	application/pdf	2026-02-02 11:19:46.662	0
\.


--
-- Data for Name: Subscription; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public."Subscription" (id, "journalId", "userId", "paymentId", type, status, "startDate", "endDate", "institutionalDetails") FROM stdin;
\.


--
-- Data for Name: UsageStat; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public."UsageStat" (id, "journalId", "submissionId", "fileId", type, ip, date, city, country) FROM stdin;
cml3s44dr0001114m0up67zbj	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	::1	2026-02-01 13:30:59.025	\N	\N
cml403hf70001ptc40pm8r7af	cml3v1p2p0000g6cxwmv3gf1b	\N	\N	JOURNAL_HOME	49.37.147.70	2026-02-01 17:14:26.416	\N	\N
cml403o6s0003ptc40s14p8ft	cml3v1p2p0000g6cxwmv3gf1b	\N	\N	JOURNAL_HOME	49.37.147.70	2026-02-01 17:14:35.188	\N	\N
cml40525x0005ptc41v182mao	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	49.37.147.70	2026-02-01 17:15:39.955	\N	\N
cml405lwu0007ptc4ggkazl0m	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	49.37.147.70	2026-02-01 17:16:05.548	\N	\N
cml405nrg0009ptc45detvehm	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	49.37.147.70	2026-02-01 17:16:07.949	\N	\N
cml40l1280001145ca0en1fkd	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	::1	2026-02-01 17:28:05.017	\N	\N
cml40lydx0003145cq419htp2	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	::1	2026-02-01 17:28:48.213	\N	\N
cml40mb850005145cfnjlt56k	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	::1	2026-02-01 17:29:04.853	\N	\N
cml40ntut0007145cbn0h4zb0	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	::1	2026-02-01 17:30:15.653	\N	\N
cml40pcxc0009145c7e4pveqz	cml3r5sdg0008ml92zuc0b1jf	cml3r6tbu006uml92i04ucaj4	\N	ABSTRACT_VIEW	::1	2026-02-01 17:31:23.974	\N	\N
cml40xhqg000b145cz8sbxcls	cml40bi880000ahxdo338g8db	\N	\N	JOURNAL_HOME	::1	2026-02-01 17:37:46.264	\N	\N
cml413j3t000d145crwsa02rq	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	::1	2026-02-01 17:42:28.217	\N	\N
cml413uao000f145c41cusihl	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	::1	2026-02-01 17:42:42.72	\N	\N
cml41dqs6000h145cuyha0c2n	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	::1	2026-02-01 17:50:24.726	\N	\N
cml41eigy000j145c3jro3mg6	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	::1	2026-02-01 17:51:00.61	\N	\N
cml41jzsr000l145c2rs2izbd	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	::1	2026-02-01 17:55:16.347	\N	\N
cml41lymc000n145cuhwyx516	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	::1	2026-02-01 17:56:48.132	\N	\N
cml41q5w4000p145cuswtjabh	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	::1	2026-02-01 18:00:03.944	\N	\N
cml41saj3000r145csvaz9a7b	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	::1	2026-02-01 18:01:43.503	\N	\N
cml41wfq2000t145cyi8x1l6z	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	::1	2026-02-01 18:04:56.858	\N	\N
cml41wmpo000v145chxummasa	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	::1	2026-02-01 18:05:05.695	\N	\N
cml41x8l9000x145cuhcz81en	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	::1	2026-02-01 18:05:34.269	\N	\N
cml423xsc000z145c1xnd45is	cml3r5sdg0008ml92zuc0b1jf	\N	\N	ISSUE_VIEW	::1	2026-02-01 18:10:46.861	\N	\N
cml427u2a0011145cceq41xqo	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	::1	2026-02-01 18:13:48.659	\N	\N
cml42jh3y0013145cp2xkbdl6	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	::1	2026-02-01 18:22:51.742	\N	\N
cml43074c0001xvslc5xj31v5	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	::1	2026-02-01 18:35:51.942	\N	\N
cml4334fr0003xvslizaod2xy	cml3r5sdg0008ml92zuc0b1jf	\N	\N	ISSUE_VIEW	::1	2026-02-01 18:38:08.44	\N	\N
cml437q790005xvslsbyzggf5	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	::1	2026-02-01 18:41:43.27	\N	\N
cml439yv20007xvslbswhvp3i	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	::1	2026-02-01 18:43:27.806	\N	\N
cml43amdx0009xvslkbzdw37q	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	::1	2026-02-01 18:43:58.293	\N	\N
cml43f322000bxvsl5juh7q6p	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	::1	2026-02-01 18:47:26.522	\N	\N
cml43mn1n0001ixezwprpnwyh	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	49.37.147.70	2026-02-01 18:53:19.016	\N	\N
cml43x0vu0003ixezfled9aua	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	49.37.147.70	2026-02-01 19:01:23.489	\N	\N
cml43x5df0005ixezbz0lvfq2	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	49.37.147.70	2026-02-01 19:01:29.332	\N	\N
cml440mp90007ixezj9yj3pvb	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	49.37.147.70	2026-02-01 19:04:11.756	\N	\N
cml44r6ir0001o5gwtyfvgnp8	cml3v1p2p0000g6cxwmv3gf1b	\N	\N	JOURNAL_HOME	49.37.147.70	2026-02-01 19:24:50.496	\N	\N
cml44rpau0003o5gw6tj4iav5	cml3v1p2p0000g6cxwmv3gf1b	\N	\N	JOURNAL_HOME	49.37.147.70	2026-02-01 19:25:14.836	\N	\N
cml44rwi10005o5gw8xgxcghs	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	49.37.147.70	2026-02-01 19:25:24.169	\N	\N
cml44s3gc0007o5gw0qb8tf3t	cml3r5sdg0008ml92zuc0b1jf	cml3r6tbu006uml92i04ucaj4	\N	ABSTRACT_VIEW	49.37.147.70	2026-02-01 19:25:33.178	\N	\N
cml450too0001osxus6z5stq3	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	::1	2026-02-01 19:32:20.42	\N	\N
cml45ao6a0003osxuakpci5l6	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	::1	2026-02-01 19:39:59.842	\N	\N
cml45oe480001nel8tcogeedd	cml3v1p2p0000g6cxwmv3gf1b	\N	\N	JOURNAL_HOME	49.37.147.70	2026-02-01 19:50:39.989	\N	\N
cml45pnbb0003nel85ajx0llu	cml3v1p2p0000g6cxwmv3gf1b	\N	\N	JOURNAL_HOME	49.37.147.70	2026-02-01 19:51:38.565	\N	\N
cml45pps40005nel80srdebs5	cml3v1p2p0000g6cxwmv3gf1b	\N	\N	JOURNAL_HOME	49.37.147.70	2026-02-01 19:51:41.765	\N	\N
cml45s9et0007nel8r6r3fkf3	cml3v1p2p0000g6cxwmv3gf1b	\N	\N	JOURNAL_HOME	49.37.147.70	2026-02-01 19:53:40.515	\N	\N
cml45sbbm0009nel8cgaol7z4	cml3v1p2p0000g6cxwmv3gf1b	\N	\N	JOURNAL_HOME	49.37.147.70	2026-02-01 19:53:42.994	\N	\N
cml45wjyx000bnel86wvnhejk	cml3v1p2p0000g6cxwmv3gf1b	\N	\N	JOURNAL_HOME	49.37.147.70	2026-02-01 19:57:00.801	\N	\N
cml45wqm700017l8lydn4ro06	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	::1	2026-02-01 19:57:09.439	\N	\N
cml4693fq000dnel8md4wj6tr	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	49.37.147.70	2026-02-01 20:06:45.924	\N	\N
cml48vm8w00012ypkuzgn8p4r	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	49.37.147.70	2026-02-01 21:20:15.964	\N	\N
cml48vojb00032ypk7t9tuy4s	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	49.37.147.70	2026-02-01 21:20:18.935	\N	\N
cml48vz0h00052ypk8h05ovpy	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	49.37.147.70	2026-02-01 21:20:32.511	\N	\N
cml4901tl0001ezngx3uwlj52	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	::1	2026-02-01 21:23:42.773	\N	\N
cml496dza00072ypkkm1lvl3i	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	49.37.147.70	2026-02-01 21:28:38.467	\N	\N
cml496h4s00092ypk933s0mno	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	49.37.147.70	2026-02-01 21:28:42.557	\N	\N
cml497wq100016ibahz24lzw4	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	::1	2026-02-01 21:29:49.408	\N	\N
cml498n4b00036ibaglymvsjp	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	::1	2026-02-01 21:30:23.628	\N	\N
cml49ceo500056iba1n6zvjy8	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	::1	2026-02-01 21:33:19.053	\N	\N
cml49cgf900076iba50navrvq	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	::1	2026-02-01 21:33:21.574	\N	\N
cml49cv1800096ibaswvi1pwn	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	::1	2026-02-01 21:33:40.508	\N	\N
cml49ejv1000b6ibak94m43vw	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	::1	2026-02-01 21:34:59.341	\N	\N
cml49gfvc000d6ibat946zw0k	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	::1	2026-02-01 21:36:27.48	\N	\N
cml49i3be000f6ibazoq74m8l	cml3v1p2p0000g6cxwmv3gf1b	\N	\N	JOURNAL_HOME	::1	2026-02-01 21:37:44.298	\N	\N
cml49imng000h6ibajtftxd1p	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	::1	2026-02-01 21:38:09.58	\N	\N
cml49rxmj000113ioz1why995	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	49.37.147.70	2026-02-01 21:45:23.694	\N	\N
cml49sca9000313ioz5n5i6j8	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	49.37.147.70	2026-02-01 21:45:42.696	\N	\N
cml49z9kg000513iojxb9ghaz	cml40bi880000ahxdo338g8db	\N	\N	JOURNAL_HOME	49.37.147.70	2026-02-01 21:51:05.745	\N	\N
cml4a23tp000713io8kbvfgrq	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	49.37.147.70	2026-02-01 21:53:18.299	\N	\N
cml4a2b06000913io3misdamb	cml3v1p2p0000g6cxwmv3gf1b	\N	\N	JOURNAL_HOME	49.37.147.70	2026-02-01 21:53:27.607	\N	\N
cml4anb7d0001emrjgd944ptn	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	49.37.147.70	2026-02-01 22:09:47.637	\N	\N
cml4bb8mz0009wr2zpmkcb04a	cml3r5sdg0008ml92zuc0b1jf	cml3r6tbu006uml92i04ucaj4	\N	ABSTRACT_VIEW	49.37.147.70	2026-02-01 22:28:24.058	\N	\N
cml4bbwii000fwr2zaz0v7vvs	cml3r5sdg0008ml92zuc0b1jf	cml3r6tbu006uml92i04ucaj4	\N	ABSTRACT_VIEW	49.37.147.70	2026-02-01 22:28:55.003	\N	\N
cml4aqs4l0003emrjw8s6fz00	cml3v1p2p0000g6cxwmv3gf1b	\N	\N	JOURNAL_HOME	49.37.147.70	2026-02-01 22:12:29.539	\N	\N
cml4as1pa0001wr2z4q9tciyd	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	49.37.147.70	2026-02-01 22:13:28.602	\N	\N
cml4asc0l0003wr2zd176xv6e	cml3r5sdg0008ml92zuc0b1jf	\N	\N	ISSUE_VIEW	49.37.147.70	2026-02-01 22:13:41.974	\N	\N
cml4at3d10005wr2z1ozvedul	cml3r5sdg0008ml92zuc0b1jf	\N	\N	ISSUE_VIEW	49.37.147.70	2026-02-01 22:14:17.411	\N	\N
cml4axe4l0007wr2zje8ah880	cml3v1p2p0000g6cxwmv3gf1b	\N	\N	JOURNAL_HOME	49.37.147.70	2026-02-01 22:17:37.987	\N	\N
cml4bbli2000bwr2ze5pn358f	cml3r5sdg0008ml92zuc0b1jf	cml3r6tbu006uml92i04ucaj4	\N	ABSTRACT_VIEW	49.37.147.70	2026-02-01 22:28:40.728	\N	\N
cml4bbtox000dwr2zxzdpmqnw	cml3r5sdg0008ml92zuc0b1jf	cml3r6tbu006uml92i04ucaj4	cml3r6ti6006wml92pfpdxice	FILE_DOWNLOAD	49.37.147.70	2026-02-01 22:28:51.346	\N	\N
cml4bc8bc000hwr2z7rvq2roy	cml3r5sdg0008ml92zuc0b1jf	cml3r6nip005oml925ncpxifo	\N	ABSTRACT_VIEW	49.37.147.70	2026-02-01 22:29:10.294	\N	\N
cml4bcm7g000jwr2zvyquzv3f	cml3r5sdg0008ml92zuc0b1jf	cml3r6jad004uml92dghu5rpj	\N	ABSTRACT_VIEW	49.37.147.70	2026-02-01 22:29:28.298	\N	\N
cml4bcse5000lwr2z6sli6ae5	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	49.37.147.70	2026-02-01 22:29:36.317	\N	\N
cml4bcwov000nwr2zl0sj6ut0	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	49.37.147.70	2026-02-01 22:29:41.887	\N	\N
cml4bd1ju000pwr2zwq4s3nil	cml3r5sdg0008ml92zuc0b1jf	cml3r6uwi0076ml92sz4oyh2h	\N	ABSTRACT_VIEW	49.37.147.70	2026-02-01 22:29:48.184	\N	\N
cml4bd4bg000rwr2zn52gehl6	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	49.37.147.70	2026-02-01 22:29:51.772	\N	\N
cml4l98es0001xhvf4fvn8skw	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	49.37.147.70	2026-02-02 03:06:46.609	\N	\N
cml4l9kne0003xhvftj3k7jvl	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	49.37.147.70	2026-02-02 03:07:02.472	\N	\N
cml4mkqn3000111pyvc6zb2ht	cml3v1p2p0000g6cxwmv3gf1b	\N	\N	JOURNAL_HOME	49.37.147.70	2026-02-02 03:43:43.068	\N	\N
cml4mqls1000311pyldbllcd8	cml3r5sdg0008ml92zuc0b1jf	cml3r6tbu006uml92i04ucaj4	\N	ABSTRACT_VIEW	49.37.147.70	2026-02-02 03:48:16.703	\N	\N
cml4mr1sw000511pypsr70qvr	cml3r5sdg0008ml92zuc0b1jf	\N	\N	ANNOUNCEMENTS	49.37.147.70	2026-02-02 03:48:37.471	\N	\N
cml4mr3qv000711pydnbk2ifa	cml3r5sdg0008ml92zuc0b1jf	cml3r6tbu006uml92i04ucaj4	\N	ABSTRACT_VIEW	49.37.147.70	2026-02-02 03:48:39.992	\N	\N
cml4mr6m6000911pybf51rxqw	cml3r5sdg0008ml92zuc0b1jf	\N	\N	ANNOUNCEMENTS	49.37.147.70	2026-02-02 03:48:43.684	\N	\N
cml4ms59i000b11pym5u6i342	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	49.37.147.70	2026-02-02 03:49:28.612	\N	\N
cml4ms8l3000d11pykh12rzou	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	49.37.147.70	2026-02-02 03:49:32.919	\N	\N
cml4muocf000f11pyrb8ogvgl	cml3r5sdg0008ml92zuc0b1jf	\N	\N	STATIC_PAGE_VIEW	49.37.147.70	2026-02-02 03:51:26.653	\N	\N
cml4mwpb4000h11pytmxxjqzu	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	49.37.147.70	2026-02-02 03:53:01.214	\N	\N
cml4mwu5d000j11py5a7ldj9e	cml3r5sdg0008ml92zuc0b1jf	\N	\N	ANNOUNCEMENTS	49.37.147.70	2026-02-02 03:53:07.49	\N	\N
cml4mx5lc000l11py6fznq4dk	cml3r5sdg0008ml92zuc0b1jf	\N	\N	ANNOUNCEMENTS	49.37.147.70	2026-02-02 03:53:22.318	\N	\N
cml4mxau1000n11py9xc86dax	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	49.37.147.70	2026-02-02 03:53:29.113	\N	\N
cml4p0t4g0001mlp58ij2btb8	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	49.37.147.70	2026-02-02 04:52:12.013	\N	\N
cml4p0vcq0003mlp5vo17okk1	cml3r5sdg0008ml92zuc0b1jf	\N	\N	ANNOUNCEMENTS	49.37.147.70	2026-02-02 04:52:14.906	\N	\N
cml4p4ol70001s2zywukpcgs3	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	::1	2026-02-02 04:55:12.759	\N	\N
cml4pw3dw0003s2zyg8lwaph2	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	::1	2026-02-02 05:16:31.283	\N	\N
cml4pxahx0005s2zywc6w7o8i	cml3r5sdg0008ml92zuc0b1jf	cml3r6tbu006uml92i04ucaj4	cml3r6ti6006wml92pfpdxice	FILE_DOWNLOAD	::1	2026-02-02 05:17:27.259	\N	\N
cml4pxo4z0007s2zyl0kbnneb	cml3r5sdg0008ml92zuc0b1jf	cml3r6tbu006uml92i04ucaj4	\N	ABSTRACT_VIEW	::1	2026-02-02 05:17:45.203	\N	\N
cml4pzvqm0009s2zygggwl5g7	cml3r5sdg0008ml92zuc0b1jf	\N	\N	ISSUE_VIEW	::1	2026-02-02 05:19:28.366	\N	\N
cml4q3yi800017apfa6g6atk3	cml3r5sdg0008ml92zuc0b1jf	cml3r5yo0000qml92e839fdn6	\N	ABSTRACT_VIEW	49.37.147.70	2026-02-02 05:22:38.572	\N	\N
cml4q4bdn00037apftbp5ta3r	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	49.37.147.70	2026-02-02 05:22:55.257	\N	\N
cml4q52mz00057apfmi6oy1yv	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	49.37.147.70	2026-02-02 05:23:30.585	\N	\N
cml4qpmge0001p68fey4zo125	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	49.37.147.70	2026-02-02 05:39:29.387	\N	\N
cml4qpojb0003p68ffmk5p7ph	cml3r5sdg0008ml92zuc0b1jf	cml3r6tbu006uml92i04ucaj4	\N	ABSTRACT_VIEW	49.37.147.70	2026-02-02 05:39:32.087	\N	\N
cml4qq6aw0005p68fefcltt8a	cml3r5sdg0008ml92zuc0b1jf	cml3r6tbu006uml92i04ucaj4	cml3r6ti6006wml92pfpdxice	FILE_DOWNLOAD	49.37.147.70	2026-02-02 05:39:55.112	\N	\N
cml4qtcgl000bs2zy1igcy12z	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	::1	2026-02-02 05:42:23.06	\N	\N
cml4t98350001j3gfyb4r3tsv	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	49.37.147.70	2026-02-02 06:50:43.118	\N	\N
cml4t9ad80003j3gf2rs2zje8	cml3r5sdg0008ml92zuc0b1jf	cml3r6tbu006uml92i04ucaj4	\N	ABSTRACT_VIEW	49.37.147.70	2026-02-02 06:50:46.076	\N	\N
cml4t9i3s0005j3gf85m6gn13	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	49.37.147.70	2026-02-02 06:50:56.104	\N	\N
cml4t9krq0007j3gfbmmdfflo	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	49.37.147.70	2026-02-02 06:50:59.556	\N	\N
cml4t9ncq0009j3gfbxe328f8	cml3r5sdg0008ml92zuc0b1jf	\N	\N	ANNOUNCEMENTS	49.37.147.70	2026-02-02 06:51:02.906	\N	\N
cml4t9q8t000bj3gfxq6x2r73	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	49.37.147.70	2026-02-02 06:51:06.654	\N	\N
cml4t9vmg000dj3gfu7hcwv3r	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	49.37.147.70	2026-02-02 06:51:13.624	\N	\N
cml4tab42000fj3gfk6b58w3w	cml3r5sdg0008ml92zuc0b1jf	cml3r6tbu006uml92i04ucaj4	\N	ABSTRACT_VIEW	49.37.147.70	2026-02-02 06:51:33.696	\N	\N
cml4ttvpu0001xsdjp7ob7n8u	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	49.37.147.70	2026-02-02 07:06:46.862	\N	\N
cml4uvwi80001m3hfy70gvyy7	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	49.37.147.70	2026-02-02 07:36:20.812	\N	\N
cml4y05y700014is2kr3npcdl	cml3r5sdg0008ml92zuc0b1jf	cml3r6tbu006uml92i04ucaj4	cml3r6ti6006wml92pfpdxice	FILE_DOWNLOAD	49.37.147.70	2026-02-02 09:03:38.526	\N	\N
cml4y05z800034is21f8zimya	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	49.37.147.70	2026-02-02 09:03:38.564	\N	\N
cml4yd8wg00054is2og89vy2j	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	49.37.147.70	2026-02-02 09:13:48.861	\N	\N
cml4ydcc300074is2lk86tlcw	cml3r5sdg0008ml92zuc0b1jf	cml3r6tbu006uml92i04ucaj4	\N	ABSTRACT_VIEW	49.37.147.70	2026-02-02 09:13:53.331	\N	\N
cml4yiymv00094is29zjca2tt	cml3r5sdg0008ml92zuc0b1jf	cml3r6tbu006uml92i04ucaj4	\N	ABSTRACT_VIEW	49.37.147.70	2026-02-02 09:18:15.461	\N	\N
cml4yjutp000b4is2hcrvbbzd	cml3r5sdg0008ml92zuc0b1jf	cml3r6jad004uml92dghu5rpj	\N	ABSTRACT_VIEW	49.37.147.70	2026-02-02 09:18:57.227	\N	\N
cml4yk7gw0001880o17mhyjaf	cml3r5sdg0008ml92zuc0b1jf	\N	\N	ISSUE_VIEW	49.37.147.70	2026-02-02 09:19:13.612	\N	\N
cml4ykgym0003880o2x8cmrup	cml3r5sdg0008ml92zuc0b1jf	cml3r6udr0072ml92ok76em4k	\N	ABSTRACT_VIEW	49.37.147.70	2026-02-02 09:19:25.918	\N	\N
cml4ykw2d0005880ot3nlbz4y	cml3r5sdg0008ml92zuc0b1jf	cml3r6udr0072ml92ok76em4k	\N	ABSTRACT_VIEW	49.37.147.70	2026-02-02 09:19:45.485	\N	\N
cml4ym5ik0007880oy0z4fdn5	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	49.37.147.70	2026-02-02 09:20:44.394	\N	\N
cml4ym9vr0009880oo1rcbjl2	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	49.37.147.70	2026-02-02 09:20:50.056	\N	\N
cml4ymg8g000d880oqsc21ayf	cml3r5sdg0008ml92zuc0b1jf	cml3r6tbu006uml92i04ucaj4	cml3r6ti6006wml92pfpdxice	FILE_DOWNLOAD	49.37.147.70	2026-02-02 09:20:58.288	\N	\N
cml4z1gid000j880op8rz72nd	cml3r5sdg0008ml92zuc0b1jf	cml3r6tbu006uml92i04ucaj4	\N	ABSTRACT_VIEW	49.37.147.70	2026-02-02 09:32:38.482	\N	\N
cml4z28la000n880osakexi01	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	49.37.147.70	2026-02-02 09:33:14.875	\N	\N
cml4z7eyf0019880o7peo9nu1	cml3r5sdg0008ml92zuc0b1jf	\N	\N	ISSUE_VIEW	49.37.147.70	2026-02-02 09:37:16.405	\N	\N
cml4z7m9p001b880o7umqwml6	cml3r5sdg0008ml92zuc0b1jf	\N	\N	ISSUE_VIEW	49.37.147.70	2026-02-02 09:37:25.885	\N	\N
cml4z8hoh001d880opl0xje2j	cml3r5sdg0008ml92zuc0b1jf	\N	\N	ISSUE_VIEW	49.37.147.70	2026-02-02 09:38:06.592	\N	\N
cml4z8k39001f880opedp2bfb	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	49.37.147.70	2026-02-02 09:38:09.717	\N	\N
cml4zalfi001h880onbg6n5xy	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	49.37.147.70	2026-02-02 09:39:44.764	\N	\N
cml4zaofp001j880ol6mslnko	cml3r5sdg0008ml92zuc0b1jf	cml3r6uwi0076ml92sz4oyh2h	\N	ABSTRACT_VIEW	49.37.147.70	2026-02-02 09:39:48.662	\N	\N
cml4zbu74001l880oulgskzos	cml3r5sdg0008ml92zuc0b1jf	\N	\N	ISSUE_VIEW	49.37.147.70	2026-02-02 09:40:42.782	\N	\N
cml4zbwhn001n880ode5lo5ju	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	49.37.147.70	2026-02-02 09:40:45.755	\N	\N
cml4zc4k8001p880ol5avigur	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	49.37.147.70	2026-02-02 09:40:56.216	\N	\N
cml4zcs9w001r880oio5d6plv	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	49.37.147.70	2026-02-02 09:41:26.922	\N	\N
cml4zfoc0001t880od1o0e9i4	cml3r5sdg0008ml92zuc0b1jf	cml3r6udr0072ml92ok76em4k	\N	ABSTRACT_VIEW	49.37.147.70	2026-02-02 09:43:41.806	\N	\N
cml4zfuwt001v880o53r03yus	cml3r5sdg0008ml92zuc0b1jf	\N	\N	ANNOUNCEMENTS	49.37.147.70	2026-02-02 09:43:50.333	\N	\N
cml4zxoqk00072x8jro1qjzux	cml3r5sdg0008ml92zuc0b1jf	cml3r6uwi0076ml92sz4oyh2h	\N	ABSTRACT_VIEW	::1	2026-02-02 09:57:42.141	\N	\N
cml4zyf4j00092x8jt79yemp1	cml3r5sdg0008ml92zuc0b1jf	cml3r6uwi0076ml92sz4oyh2h	\N	ABSTRACT_VIEW	::1	2026-02-02 09:58:16.339	\N	\N
cml4ymegh000b880og13ly1ba	cml3r5sdg0008ml92zuc0b1jf	cml3r6tbu006uml92i04ucaj4	\N	ABSTRACT_VIEW	49.37.147.70	2026-02-02 09:20:55.986	\N	\N
cml4yse24000f880oezktfe8t	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	49.37.147.70	2026-02-02 09:25:35.372	\N	\N
cml4yzl3j000h880ozmwqnvai	cml3r5sdg0008ml92zuc0b1jf	cml3r6tbu006uml92i04ucaj4	\N	ABSTRACT_VIEW	49.37.147.70	2026-02-02 09:31:11.085	\N	\N
cml4z1u96000l880owicy8y1b	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	49.37.147.70	2026-02-02 09:32:56.295	\N	\N
cml4z2jtf000p880o6oo1u72a	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	49.37.147.70	2026-02-02 09:33:29.427	\N	\N
cml4z2ulf000r880ob42at8a0	cml3r5sdg0008ml92zuc0b1jf	cml3r6tbu006uml92i04ucaj4	\N	ABSTRACT_VIEW	49.37.147.70	2026-02-02 09:33:43.393	\N	\N
cml4z3pyh000t880o1kolk9h5	cml3r5sdg0008ml92zuc0b1jf	cml3r6tbu006uml92i04ucaj4	\N	ABSTRACT_VIEW	49.37.147.70	2026-02-02 09:34:24.038	\N	\N
cml4z3y9d000v880oj0yhsg00	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	49.37.147.70	2026-02-02 09:34:34.802	\N	\N
cml4z42rj000x880op275a790	cml3r5sdg0008ml92zuc0b1jf	\N	\N	ISSUE_VIEW	49.37.147.70	2026-02-02 09:34:40.637	\N	\N
cml4z585q000z880otaf5sepf	cml3r5sdg0008ml92zuc0b1jf	\N	\N	ISSUE_VIEW	49.37.147.70	2026-02-02 09:35:34.283	\N	\N
cml4z5qnf0011880o76g7ang6	cml3r5sdg0008ml92zuc0b1jf	\N	\N	ISSUE_VIEW	49.37.147.70	2026-02-02 09:35:58.249	\N	\N
cml4z631t0013880o9l34raks	cml3r5sdg0008ml92zuc0b1jf	\N	\N	ISSUE_VIEW	49.37.147.70	2026-02-02 09:36:14.297	\N	\N
cml4z6eau0015880o0rijko1z	cml3r5sdg0008ml92zuc0b1jf	\N	\N	ISSUE_VIEW	49.37.147.70	2026-02-02 09:36:28.903	\N	\N
cml4z6gup0017880oz2pbbhr8	cml3r5sdg0008ml92zuc0b1jf	\N	\N	ISSUE_VIEW	49.37.147.70	2026-02-02 09:36:32.207	\N	\N
cml4zhl5e001x880odlwdboo8	cml3r5sdg0008ml92zuc0b1jf	\N	\N	ISSUE_VIEW	49.37.147.70	2026-02-02 09:45:10.992	\N	\N
cml4zoyah00012x8j97xd8dnx	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	::1	2026-02-02 09:50:54.612	\N	\N
cml4zvqw900032x8jw4mhxj2c	cml3r5sdg0008ml92zuc0b1jf	cml3r6uwi0076ml92sz4oyh2h	\N	ABSTRACT_VIEW	::1	2026-02-02 09:56:11.625	\N	\N
cml4zwlf000052x8j0busha4p	cml3r5sdg0008ml92zuc0b1jf	cml3r6uwi0076ml92sz4oyh2h	\N	ABSTRACT_VIEW	::1	2026-02-02 09:56:51.18	\N	\N
cml52dyxo000111s6460s0csy	cml3r5sdg0008ml92zuc0b1jf	\N	\N	ANNOUNCEMENTS	49.37.147.70	2026-02-02 11:06:21.08	\N	\N
cml52vn3g0007rt5bd4k75lf0	cml3r5sdg0008ml92zuc0b1jf	cml3r6udr0072ml92ok76em4k	\N	ABSTRACT_VIEW	::1	2026-02-02 11:20:05.326	\N	\N
cml52wlu80009rt5bvj34x6y1	cml3r5sdg0008ml92zuc0b1jf	cml3r6udr0072ml92ok76em4k	cml52v8iu0003rt5boel4j5sr	FILE_DOWNLOAD	::1	2026-02-02 11:20:50.576	\N	\N
cml52wyp3000brt5b20ixau77	cml3r5sdg0008ml92zuc0b1jf	cml3r6udr0072ml92ok76em4k	cml52v8iu0003rt5boel4j5sr	FILE_DOWNLOAD	::1	2026-02-02 11:21:07.24	\N	\N
cml52xghl000drt5bji262u5x	cml3r5sdg0008ml92zuc0b1jf	cml3r5yo0000qml92e839fdn6	cml3r5z0l000sml922lyeyy4q	FILE_DOWNLOAD	::1	2026-02-02 11:21:30.297	\N	\N
cml52xyvt000frt5bzsmewh4y	cml3r5sdg0008ml92zuc0b1jf	cml3r6udr0072ml92ok76em4k	\N	ABSTRACT_VIEW	::1	2026-02-02 11:21:54.137	\N	\N
cml52yjqj000hrt5b2me3mumd	cml3r5sdg0008ml92zuc0b1jf	cml3r6udr0072ml92ok76em4k	cml52v8iu0003rt5boel4j5sr	FILE_DOWNLOAD	::1	2026-02-02 11:22:21.163	\N	\N
cml53wdzg000prt5bdj7nokqf	cml3r5sdg0008ml92zuc0b1jf	cml3r6tuo006yml922xce4rqj	\N	ABSTRACT_VIEW	::1	2026-02-02 11:48:40.009	\N	\N
cml53wqlj000rrt5b9kakqz3q	cml3r5sdg0008ml92zuc0b1jf	cml3r6tuo006yml922xce4rqj	\N	ABSTRACT_VIEW	::1	2026-02-02 11:48:56.359	\N	\N
cml54vtt40001zl8enwt23syl	cml3r5sdg0008ml92zuc0b1jf	\N	\N	ANNOUNCEMENTS	49.37.147.70	2026-02-02 12:16:13.477	\N	\N
cml54xb190001jsrl9sqc77my	cml3r5sdg0008ml92zuc0b1jf	cml3r6tuo006yml922xce4rqj	\N	ABSTRACT_VIEW	::1	2026-02-02 12:17:22.456	\N	\N
cml55bfon0001htgxhgtg7dqn	cml40bi880000ahxdo338g8db	\N	\N	JOURNAL_HOME	49.37.147.70	2026-02-02 12:28:21.667	\N	\N
cml55fe3z0003htgxzr5ebxgd	cml3r5sdg0008ml92zuc0b1jf	cml3r6tuo006yml922xce4rqj	\N	ABSTRACT_VIEW	49.37.147.70	2026-02-02 12:31:26.253	\N	\N
cml55ftcx0005htgxespr6h2m	cml3r5sdg0008ml92zuc0b1jf	cml3r6tuo006yml922xce4rqj	cml3r6u100070ml92jo8g8kpq	FILE_DOWNLOAD	49.37.147.70	2026-02-02 12:31:46.018	\N	\N
cml55g0qb0007htgxwpel1wt3	cml3r5sdg0008ml92zuc0b1jf	cml3r6tuo006yml922xce4rqj	\N	ABSTRACT_VIEW	49.37.147.70	2026-02-02 12:31:55.571	\N	\N
cml55jytx0009htgx1qvt3sg5	cml3r5sdg0008ml92zuc0b1jf	cml3r6udr0072ml92ok76em4k	\N	ABSTRACT_VIEW	49.37.147.70	2026-02-02 12:34:59.699	\N	\N
cml55r2km000bhtgx9hndxb2t	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	49.37.147.70	2026-02-02 12:40:31.143	\N	\N
cml55r7hb000dhtgxryu2od1i	cml3r5sdg0008ml92zuc0b1jf	\N	\N	ANNOUNCEMENTS	49.37.147.70	2026-02-02 12:40:37.535	\N	\N
cml55rchq000fhtgxbulgkp1q	cml3r5sdg0008ml92zuc0b1jf	\N	\N	JOURNAL_HOME	49.37.147.70	2026-02-02 12:40:44.03	\N	\N
\.


--
-- Data for Name: User; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public."User" (id, email, "passwordHash", "fullName", affiliation, country, "isSiteAdmin", "twoFactorBackupCodes", "twoFactorEnabled", "twoFactorSecret") FROM stdin;
cml3r5mbd0001ml92mpclmugy	editor@jbme.org	$2b$10$5P9RHjc8Tu63at1VDziIn.TzytobMzTqzvUwz7QD2iuVF7fUWCpUC	Prof. Sarah Editor	University of Medical Sciences	GB	f	\N	f	\N
cml3r5n6a0002ml928yo1m2i4	j.doe@university.edu	$2b$10$5P9RHjc8Tu63at1VDziIn.TzytobMzTqzvUwz7QD2iuVF7fUWCpUC	John Doe	Tech Institute, Dept. of Bioengineering	US	f	\N	f	\N
cml3r5o1c0003ml92l5oizvwv	m.chen@research.org	$2b$10$5P9RHjc8Tu63at1VDziIn.TzytobMzTqzvUwz7QD2iuVF7fUWCpUC	Mei Chen	Institute of Molecular Biology	US	f	\N	f	\N
cml3r5owi0004ml92qvfopa2b	a.smith@hospital.org	$2b$10$5P9RHjc8Tu63at1VDziIn.TzytobMzTqzvUwz7QD2iuVF7fUWCpUC	Alice Smith	General Hospital, Clinical Research Unit	US	f	\N	f	\N
cml3r5pry0005ml92dysws8u8	r.gupta@tech.in	$2b$10$5P9RHjc8Tu63at1VDziIn.TzytobMzTqzvUwz7QD2iuVF7fUWCpUC	Rahul Gupta	Indian Institute of Technology	US	f	\N	f	\N
cml3r5qng0006ml92ku9qoy7q	k.tanaka@tokyo.ac.jp	$2b$10$5P9RHjc8Tu63at1VDziIn.TzytobMzTqzvUwz7QD2iuVF7fUWCpUC	Kenji Tanaka	University of Tokyo	US	f	\N	f	\N
cml3r5rii0007ml929s72ztad	s.kim@kaist.ac.kr	$2b$10$5P9RHjc8Tu63at1VDziIn.TzytobMzTqzvUwz7QD2iuVF7fUWCpUC	Soo-Jin Kim	KAIST	US	f	\N	f	\N
cml3r5kvx0000ml92ix4ujwrx	admin@jbme.org	$2b$10$5P9RHjc8Tu63at1VDziIn.TzytobMzTqzvUwz7QD2iuVF7fUWCpUC	Dr. Admin User	JBME Editorial Office	US	t	\N	f	\N
cml4myevl000p11pyrtzhprtc	eligeti.vinay@gmail.com	$2b$10$MK5QDTPESldGDD2sqQPBHOOIr0qyCPVlS/svpic7MEmzXBXJN8TmO	Aarushi Eligeti	Jntu	IN	f	\N	f	\N
\.


--
-- Data for Name: UserJournalRole; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public."UserJournalRole" (id, "userId", "journalId", role) FROM stdin;
cml3r5sqt000aml92ea4193ju	cml3r5kvx0000ml92ix4ujwrx	cml3r5sdg0008ml92zuc0b1jf	ADMIN
cml3r5u49000cml92juj43lhn	cml3r5mbd0001ml92mpclmugy	cml3r5sdg0008ml92zuc0b1jf	EDITOR
cml4myevt000r11pyvvb4463y	cml4myevl000p11pyrtzhprtc	cml3r5sdg0008ml92zuc0b1jf	READER
\.


--
-- Data for Name: Volume; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public."Volume" (id, "journalId", number, year, title) FROM stdin;
cml3r5xa2000mml92eg59z17h	cml3r5sdg0008ml92zuc0b1jf	1	2022	\N
cml3r6e2d003sml92tp2g1mm6	cml3r5sdg0008ml92zuc0b1jf	2	2023	\N
cml3r6smx006qml92wokywqc6	cml3r5sdg0008ml92zuc0b1jf	3	2024	\N
\.


--
-- Data for Name: _CategoryToSubmission; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public."_CategoryToSubmission" ("A", "B") FROM stdin;
\.


--
-- Data for Name: _prisma_migrations; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public._prisma_migrations (id, checksum, finished_at, migration_name, logs, rolled_back_at, started_at, applied_steps_count) FROM stdin;
5d767881-3b59-41af-8a22-a5e3279d0a45	155c2f81e89fac35b5f57a5799e5e720fa011b25f452655c4342ebf1528aea60	2026-02-01 13:03:12.284166+00	20260131090538_add_publication_fields	\N	\N	2026-02-01 13:03:11.183537+00	1
4f333987-7088-4fa4-a4e1-74f4e34ce75e	efb961ed6c5273eedce6d7fbad6a6d6a563ef77435547fe88a30e00268d482ec	2026-02-01 13:02:31.945567+00	20260130062517_init	\N	\N	2026-02-01 13:02:30.780511+00	1
d29dc3d0-2b3b-45ee-a2dc-eb221d299b23	dc35da1f3faa2bcfb0f7009073b2588b74d22112e1fbaf921f2e3530a8bb620c	2026-02-01 13:02:52.220499+00	20260130143845_add_html_galley_and_orcid	\N	\N	2026-02-01 13:02:51.120326+00	1
f1a20d9e-66f8-4779-99c0-a945d8a8661d	ec89be29286ca82d3337effb7f5a38ad2ae324c9153e00ad0264a1d0dfe209b1	2026-02-01 13:02:33.523948+00	20260130065810_add_logging_and_history	\N	\N	2026-02-01 13:02:32.40675+00	1
147f4225-87a2-4daa-942c-ffe647a957dd	80738a7d449c308d48a7446bbbf5d335beb150d498545f2f92829fabb1380033	2026-02-01 13:02:35.072972+00	20260130105713_ojs_schema_alignment	\N	\N	2026-02-01 13:02:33.96814+00	1
7f8522bc-5263-42aa-8d01-79fb8c6086fa	b8d9e4d24efcbb5e95b3e43bf74254cdc70748dd3109ada37acaff9227e90691	2026-02-01 13:03:04.574997+00	20260130224136_add_2fa	\N	\N	2026-02-01 13:03:03.479544+00	1
cf121031-01e6-4e65-9241-161a4d21b4c5	d7b44447d1e938819fbc315563101dd8349cc7bdb2db45a863a7cf21b638bcdf	2026-02-01 13:02:36.651122+00	20260130122317_master_parity_schema_fixed	\N	\N	2026-02-01 13:02:35.512566+00	1
c954d566-25a8-44b3-93ce-a42078c57610	5e730729bb7f7493be09cce3c6671ac39774ff76170cc00a63d82256a86e6e2e	2026-02-01 13:02:53.777885+00	20260130170729_add_website_customization	\N	\N	2026-02-01 13:02:52.66485+00	1
bc093d7d-7342-4618-8056-45dbd15d5ce5	6c49681ad557e3a4e22fdd460ee8e5af63c456cc8b62b51d2d6881c484ec9d15	2026-02-01 13:02:38.226148+00	20260130123518_add_galley_stage_original_name	\N	\N	2026-02-01 13:02:37.086945+00	1
2aacd072-f9bd-4a05-8def-e229fb4ec9c5	aebc61036be03046a11a53978472c7076ec52ada1e85784e6bf36cbfc0ae16bf	2026-02-01 13:02:39.768424+00	20260130131758_add_announcement_fields	\N	\N	2026-02-01 13:02:38.669934+00	1
c6bd182e-a608-4196-9667-ae6a1672e681	a4982edeb3fa846d5582f396b0653c96dfc0642a05f4696d559a609cfbcd89d3	2026-02-01 13:02:41.31321+00	20260130132638_add_masthead_fields	\N	\N	2026-02-01 13:02:40.209124+00	1
afa09cc3-e10b-4e19-ac1c-bfa6d6488a79	2a87772380a8b98e78fb2744d9763d1f000d6f8b8cf84f0a67a5de2d8f06662f	2026-02-01 13:02:55.321918+00	20260130173253_add_theme_and_social_fields	\N	\N	2026-02-01 13:02:54.222153+00	1
60fcc36a-9393-4b36-beda-5095bd2dc4a3	62de2e7f6c0108181e821d09de9133a3bcb6888bf9763cd781906de8efad684c	2026-02-01 13:02:42.853773+00	20260130133008_add_contact_fields	\N	\N	2026-02-01 13:02:41.753283+00	1
31f2f130-6361-46e4-aa3b-72a81e8edf3f	55b127163d2538f0cb08a7841136b2e68301f5b9af918dce9b13e2ab42c71512	2026-02-01 13:02:44.430865+00	20260130133438_add_categories_module_retry	\N	\N	2026-02-01 13:02:43.30866+00	1
1fb32e1b-cb5a-4f71-93f1-166c983c3d06	ff24b007fbe6bb61289376ca8205539c925a7def2007ea979e7b3491ffd69e19	2026-02-01 13:02:46.022033+00	20260130134320_fix_payment_relation	\N	\N	2026-02-01 13:02:44.870542+00	1
b7140aa4-2a60-413e-8bf4-33bd0a3e2a88	0a1aeea95ff4fea3d2a673c9d17613bf81135a738649a5ba77b554c672c74a77	2026-02-01 13:02:56.870993+00	20260130173649_add_static_page_seo_fields	\N	\N	2026-02-01 13:02:55.771725+00	1
aa648cde-ae0f-4666-9d32-9a6cbad18a11	1aee31c61ed403bb28f34b56d42141da9f40f1b1c7f0c2c9f7fc9929da67131f	2026-02-01 13:02:47.562502+00	20260130135500_add_usage_stats_and_fix_xml_actions_retry	\N	\N	2026-02-01 13:02:46.457828+00	1
162ed102-c02a-46a9-822d-394c84bf56e8	2a12f9355bdac3a9e30c75a432a42eda5f7c7f3ac066b00c737eec53b7b743ca	2026-02-01 13:02:49.118049+00	20260130135824_add_static_pages	\N	\N	2026-02-01 13:02:48.002318+00	1
1fd325c8-48ab-46ef-a5b0-c610b2aca749	10568c2ddc34a168c4086708886d8628b62ecf3ef39f74d9c21aa38b9e7697a2	2026-02-01 13:03:06.107183+00	20260131072726_add_extended_roles	\N	\N	2026-02-01 13:03:05.011128+00	1
cd4f8cd8-ff1c-47e4-98c3-f7fd1431ee6b	3637b8876ffae3fff1e6c00dd05bd261f6dab65175ac910d699454872a1d5f5f	2026-02-01 13:02:50.6765+00	20260130140302_update_payment_model	\N	\N	2026-02-01 13:02:49.554957+00	1
e6cfaa8a-e172-48ac-a2c9-dbe74c933205	8696713fbcd622ac9ea4bc54cd612946ab5f8b14257110dea52198e400266fcc	2026-02-01 13:02:58.423089+00	20260130174413_add_static_page_header_fields	\N	\N	2026-02-01 13:02:57.306529+00	1
e8b55d1e-67bc-4d1c-8627-8002c706f774	cff096d7314c6a9092a72624d6f5d73550d8e08900e6a6fe87d7f0630600b9f2	2026-02-01 13:02:59.961897+00	20260130193817_add_article_meta	\N	\N	2026-02-01 13:02:58.862002+00	1
06de2a98-4da3-4518-9253-4bcaba066c9e	c55e96c01e65ef926d5d216c4e06fb39b925fdd81f114ce91c7a649a377f6871	2026-02-01 13:03:01.498786+00	20260130200725_add_site_admin	\N	\N	2026-02-01 13:03:00.398805+00	1
3826c573-f2b2-4f4e-bcc4-55ac9ffb07d4	826d4538b4186f76697a524274dacde582ec68ae20f66cb17f48258d65330c87	2026-02-01 13:03:07.650268+00	20260131080710_add_category_editor_join_table	\N	\N	2026-02-01 13:03:06.542946+00	1
f050598f-307a-49dc-a16e-975085df19ad	7a79948968e1b7782eb535605f05463ab0e2bb5c3cec9b2da765fec2d0032e01	2026-02-01 13:03:03.043524+00	20260130203030_add_site_settings	\N	\N	2026-02-01 13:03:01.943125+00	1
53c54d64-04ae-4c50-95cd-639fe52ad7d8	611a23aa6c60dc7a48e7eb56007422f22c19819b5ff60c5d53912f4a16de0a21	2026-02-01 13:03:13.81992+00	20260131091357_add_publication_metadata_fields	\N	\N	2026-02-01 13:03:12.719494+00	1
525be54b-b7a2-423c-bac2-82dc98ae103a	2f60251582d049e58b50edf901f668e8c6631c8c397b9d94a28fdd342e344ac7	2026-02-01 13:03:09.190633+00	20260131082208_add_issue_galley	\N	\N	2026-02-01 13:03:08.086556+00	1
a7ad5d68-75ec-435a-b613-04da1d7788fd	ca4cf62a46020d4c1eef392b6190bff584ef9710534530a028f497267a9a1ea5	2026-02-01 13:03:10.744118+00	20260131083753_add_discussions	\N	\N	2026-02-01 13:03:09.627486+00	1
05bc9c7e-6253-4219-b840-dc9824e6e351	4e2133129dd5ea3812c53e307b4731d850ae4630f2f7c1bf262dcdd08131d359	2026-02-01 13:03:18.501538+00	20260131190454_add_information_blurbs	\N	\N	2026-02-01 13:03:17.392169+00	1
65d3d062-0f06-4717-aaa9-06148ee6cc2e	d2763a89fec649a5a58f990d94b3482d59b416e9ce1288fa854be60da63afccd	2026-02-01 13:03:15.402206+00	20260131091517_add_copyright_fields	\N	\N	2026-02-01 13:03:14.289875+00	1
20347e3c-f74b-4e33-9545-b41083744f92	88e1001886e45c2ad53b8a88d5d2daaa5380dc1bc1e8b7477e8a11dfa1d9ba66	2026-02-01 13:03:55.83652+00	20260201130353_init_schema_v2	\N	\N	2026-02-01 13:03:54.632552+00	1
497f3d8c-fb59-483b-9db5-4e6bdff42c98	1c0f183b165e499f7b343db4227de62016b83dc00910629e30aa2fc302ee53a4	2026-02-01 13:03:16.956429+00	20260131184342_sync_schema	\N	\N	2026-02-01 13:03:15.838501+00	1
ef7d4d99-9fa3-4605-9f89-641b7daad011	56f055424c400b7492f2e4e1b74e9efc3669d6ef699cceb8a0d501cf47a04005	2026-02-01 13:03:20.041441+00	20260131192023_site_admin_navigation_pages	\N	\N	2026-02-01 13:03:18.947896+00	1
\.


--
-- Name: account account_pkey; Type: CONSTRAINT; Schema: neon_auth; Owner: neon_auth
--

ALTER TABLE ONLY neon_auth.account
    ADD CONSTRAINT account_pkey PRIMARY KEY (id);


--
-- Name: invitation invitation_pkey; Type: CONSTRAINT; Schema: neon_auth; Owner: neon_auth
--

ALTER TABLE ONLY neon_auth.invitation
    ADD CONSTRAINT invitation_pkey PRIMARY KEY (id);


--
-- Name: jwks jwks_pkey; Type: CONSTRAINT; Schema: neon_auth; Owner: neon_auth
--

ALTER TABLE ONLY neon_auth.jwks
    ADD CONSTRAINT jwks_pkey PRIMARY KEY (id);


--
-- Name: member member_pkey; Type: CONSTRAINT; Schema: neon_auth; Owner: neon_auth
--

ALTER TABLE ONLY neon_auth.member
    ADD CONSTRAINT member_pkey PRIMARY KEY (id);


--
-- Name: organization organization_pkey; Type: CONSTRAINT; Schema: neon_auth; Owner: neon_auth
--

ALTER TABLE ONLY neon_auth.organization
    ADD CONSTRAINT organization_pkey PRIMARY KEY (id);


--
-- Name: organization organization_slug_key; Type: CONSTRAINT; Schema: neon_auth; Owner: neon_auth
--

ALTER TABLE ONLY neon_auth.organization
    ADD CONSTRAINT organization_slug_key UNIQUE (slug);


--
-- Name: project_config project_config_endpoint_id_key; Type: CONSTRAINT; Schema: neon_auth; Owner: neon_auth
--

ALTER TABLE ONLY neon_auth.project_config
    ADD CONSTRAINT project_config_endpoint_id_key UNIQUE (endpoint_id);


--
-- Name: project_config project_config_pkey; Type: CONSTRAINT; Schema: neon_auth; Owner: neon_auth
--

ALTER TABLE ONLY neon_auth.project_config
    ADD CONSTRAINT project_config_pkey PRIMARY KEY (id);


--
-- Name: session session_pkey; Type: CONSTRAINT; Schema: neon_auth; Owner: neon_auth
--

ALTER TABLE ONLY neon_auth.session
    ADD CONSTRAINT session_pkey PRIMARY KEY (id);


--
-- Name: session session_token_key; Type: CONSTRAINT; Schema: neon_auth; Owner: neon_auth
--

ALTER TABLE ONLY neon_auth.session
    ADD CONSTRAINT session_token_key UNIQUE (token);


--
-- Name: user user_email_key; Type: CONSTRAINT; Schema: neon_auth; Owner: neon_auth
--

ALTER TABLE ONLY neon_auth."user"
    ADD CONSTRAINT user_email_key UNIQUE (email);


--
-- Name: user user_pkey; Type: CONSTRAINT; Schema: neon_auth; Owner: neon_auth
--

ALTER TABLE ONLY neon_auth."user"
    ADD CONSTRAINT user_pkey PRIMARY KEY (id);


--
-- Name: verification verification_pkey; Type: CONSTRAINT; Schema: neon_auth; Owner: neon_auth
--

ALTER TABLE ONLY neon_auth.verification
    ADD CONSTRAINT verification_pkey PRIMARY KEY (id);


--
-- Name: AdminJob AdminJob_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."AdminJob"
    ADD CONSTRAINT "AdminJob_pkey" PRIMARY KEY (id);


--
-- Name: Announcement Announcement_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."Announcement"
    ADD CONSTRAINT "Announcement_pkey" PRIMARY KEY (id);


--
-- Name: AuditLog AuditLog_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."AuditLog"
    ADD CONSTRAINT "AuditLog_pkey" PRIMARY KEY (id);


--
-- Name: BackupSchedule BackupSchedule_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."BackupSchedule"
    ADD CONSTRAINT "BackupSchedule_pkey" PRIMARY KEY (id);


--
-- Name: CategoryEditor CategoryEditor_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."CategoryEditor"
    ADD CONSTRAINT "CategoryEditor_pkey" PRIMARY KEY (id);


--
-- Name: Category Category_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."Category"
    ADD CONSTRAINT "Category_pkey" PRIMARY KEY (id);


--
-- Name: DatabaseBackup DatabaseBackup_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."DatabaseBackup"
    ADD CONSTRAINT "DatabaseBackup_pkey" PRIMARY KEY (id);


--
-- Name: DecisionLog DecisionLog_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."DecisionLog"
    ADD CONSTRAINT "DecisionLog_pkey" PRIMARY KEY (id);


--
-- Name: DiscussionMessage DiscussionMessage_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."DiscussionMessage"
    ADD CONSTRAINT "DiscussionMessage_pkey" PRIMARY KEY (id);


--
-- Name: DiscussionParticipant DiscussionParticipant_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."DiscussionParticipant"
    ADD CONSTRAINT "DiscussionParticipant_pkey" PRIMARY KEY (id);


--
-- Name: Discussion Discussion_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."Discussion"
    ADD CONSTRAINT "Discussion_pkey" PRIMARY KEY (id);


--
-- Name: EmailLog EmailLog_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."EmailLog"
    ADD CONSTRAINT "EmailLog_pkey" PRIMARY KEY (id);


--
-- Name: EmailTemplate EmailTemplate_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."EmailTemplate"
    ADD CONSTRAINT "EmailTemplate_pkey" PRIMARY KEY (id);


--
-- Name: IssueGalley IssueGalley_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."IssueGalley"
    ADD CONSTRAINT "IssueGalley_pkey" PRIMARY KEY (id);


--
-- Name: Issue Issue_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."Issue"
    ADD CONSTRAINT "Issue_pkey" PRIMARY KEY (id);


--
-- Name: Journal Journal_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."Journal"
    ADD CONSTRAINT "Journal_pkey" PRIMARY KEY (id);


--
-- Name: LibraryFile LibraryFile_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."LibraryFile"
    ADD CONSTRAINT "LibraryFile_pkey" PRIMARY KEY (id);


--
-- Name: NavigationMenuItem NavigationMenuItem_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."NavigationMenuItem"
    ADD CONSTRAINT "NavigationMenuItem_pkey" PRIMARY KEY (id);


--
-- Name: Payment Payment_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."Payment"
    ADD CONSTRAINT "Payment_pkey" PRIMARY KEY (id);


--
-- Name: PlagiarismCheck PlagiarismCheck_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."PlagiarismCheck"
    ADD CONSTRAINT "PlagiarismCheck_pkey" PRIMARY KEY (id);


--
-- Name: ReviewAssignment ReviewAssignment_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."ReviewAssignment"
    ADD CONSTRAINT "ReviewAssignment_pkey" PRIMARY KEY (id);


--
-- Name: ReviewFormElement ReviewFormElement_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."ReviewFormElement"
    ADD CONSTRAINT "ReviewFormElement_pkey" PRIMARY KEY (id);


--
-- Name: ReviewFormResponse ReviewFormResponse_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."ReviewFormResponse"
    ADD CONSTRAINT "ReviewFormResponse_pkey" PRIMARY KEY (id);


--
-- Name: ReviewForm ReviewForm_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."ReviewForm"
    ADD CONSTRAINT "ReviewForm_pkey" PRIMARY KEY (id);


--
-- Name: ReviewRound ReviewRound_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."ReviewRound"
    ADD CONSTRAINT "ReviewRound_pkey" PRIMARY KEY (id);


--
-- Name: Section Section_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."Section"
    ADD CONSTRAINT "Section_pkey" PRIMARY KEY (id);


--
-- Name: SiteSetting SiteSetting_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."SiteSetting"
    ADD CONSTRAINT "SiteSetting_pkey" PRIMARY KEY (key);


--
-- Name: StageAssignment StageAssignment_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."StageAssignment"
    ADD CONSTRAINT "StageAssignment_pkey" PRIMARY KEY (id);


--
-- Name: StaticPage StaticPage_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."StaticPage"
    ADD CONSTRAINT "StaticPage_pkey" PRIMARY KEY (id);


--
-- Name: StorageConfig StorageConfig_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."StorageConfig"
    ADD CONSTRAINT "StorageConfig_pkey" PRIMARY KEY (id);


--
-- Name: SubmissionFile SubmissionFile_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."SubmissionFile"
    ADD CONSTRAINT "SubmissionFile_pkey" PRIMARY KEY (id);


--
-- Name: Submission Submission_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."Submission"
    ADD CONSTRAINT "Submission_pkey" PRIMARY KEY (id);


--
-- Name: Subscription Subscription_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."Subscription"
    ADD CONSTRAINT "Subscription_pkey" PRIMARY KEY (id);


--
-- Name: UsageStat UsageStat_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."UsageStat"
    ADD CONSTRAINT "UsageStat_pkey" PRIMARY KEY (id);


--
-- Name: UserJournalRole UserJournalRole_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."UserJournalRole"
    ADD CONSTRAINT "UserJournalRole_pkey" PRIMARY KEY (id);


--
-- Name: User User_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."User"
    ADD CONSTRAINT "User_pkey" PRIMARY KEY (id);


--
-- Name: Volume Volume_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."Volume"
    ADD CONSTRAINT "Volume_pkey" PRIMARY KEY (id);


--
-- Name: _prisma_migrations _prisma_migrations_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public._prisma_migrations
    ADD CONSTRAINT _prisma_migrations_pkey PRIMARY KEY (id);


--
-- Name: account_userId_idx; Type: INDEX; Schema: neon_auth; Owner: neon_auth
--

CREATE INDEX "account_userId_idx" ON neon_auth.account USING btree ("userId");


--
-- Name: invitation_email_idx; Type: INDEX; Schema: neon_auth; Owner: neon_auth
--

CREATE INDEX invitation_email_idx ON neon_auth.invitation USING btree (email);


--
-- Name: invitation_organizationId_idx; Type: INDEX; Schema: neon_auth; Owner: neon_auth
--

CREATE INDEX "invitation_organizationId_idx" ON neon_auth.invitation USING btree ("organizationId");


--
-- Name: member_organizationId_idx; Type: INDEX; Schema: neon_auth; Owner: neon_auth
--

CREATE INDEX "member_organizationId_idx" ON neon_auth.member USING btree ("organizationId");


--
-- Name: member_userId_idx; Type: INDEX; Schema: neon_auth; Owner: neon_auth
--

CREATE INDEX "member_userId_idx" ON neon_auth.member USING btree ("userId");


--
-- Name: organization_slug_uidx; Type: INDEX; Schema: neon_auth; Owner: neon_auth
--

CREATE UNIQUE INDEX organization_slug_uidx ON neon_auth.organization USING btree (slug);


--
-- Name: session_userId_idx; Type: INDEX; Schema: neon_auth; Owner: neon_auth
--

CREATE INDEX "session_userId_idx" ON neon_auth.session USING btree ("userId");


--
-- Name: verification_identifier_idx; Type: INDEX; Schema: neon_auth; Owner: neon_auth
--

CREATE INDEX verification_identifier_idx ON neon_auth.verification USING btree (identifier);


--
-- Name: CategoryEditor_categoryId_userId_key; Type: INDEX; Schema: public; Owner: neondb_owner
--

CREATE UNIQUE INDEX "CategoryEditor_categoryId_userId_key" ON public."CategoryEditor" USING btree ("categoryId", "userId");


--
-- Name: DiscussionParticipant_discussionId_userId_key; Type: INDEX; Schema: public; Owner: neondb_owner
--

CREATE UNIQUE INDEX "DiscussionParticipant_discussionId_userId_key" ON public."DiscussionParticipant" USING btree ("discussionId", "userId");


--
-- Name: EmailTemplate_journalId_key_key; Type: INDEX; Schema: public; Owner: neondb_owner
--

CREATE UNIQUE INDEX "EmailTemplate_journalId_key_key" ON public."EmailTemplate" USING btree ("journalId", key);


--
-- Name: Journal_subdomain_key; Type: INDEX; Schema: public; Owner: neondb_owner
--

CREATE UNIQUE INDEX "Journal_subdomain_key" ON public."Journal" USING btree (subdomain);


--
-- Name: NavigationMenuItem_journalId_idx; Type: INDEX; Schema: public; Owner: neondb_owner
--

CREATE INDEX "NavigationMenuItem_journalId_idx" ON public."NavigationMenuItem" USING btree ("journalId");


--
-- Name: ReviewFormResponse_assignmentId_elementId_key; Type: INDEX; Schema: public; Owner: neondb_owner
--

CREATE UNIQUE INDEX "ReviewFormResponse_assignmentId_elementId_key" ON public."ReviewFormResponse" USING btree ("assignmentId", "elementId");


--
-- Name: ReviewRound_submissionId_stageId_round_key; Type: INDEX; Schema: public; Owner: neondb_owner
--

CREATE UNIQUE INDEX "ReviewRound_submissionId_stageId_round_key" ON public."ReviewRound" USING btree ("submissionId", "stageId", round);


--
-- Name: StageAssignment_submissionId_userId_role_stageId_key; Type: INDEX; Schema: public; Owner: neondb_owner
--

CREATE UNIQUE INDEX "StageAssignment_submissionId_userId_role_stageId_key" ON public."StageAssignment" USING btree ("submissionId", "userId", role, "stageId");


--
-- Name: StaticPage_journalId_path_key; Type: INDEX; Schema: public; Owner: neondb_owner
--

CREATE UNIQUE INDEX "StaticPage_journalId_path_key" ON public."StaticPage" USING btree ("journalId", path);


--
-- Name: UserJournalRole_userId_journalId_role_key; Type: INDEX; Schema: public; Owner: neondb_owner
--

CREATE UNIQUE INDEX "UserJournalRole_userId_journalId_role_key" ON public."UserJournalRole" USING btree ("userId", "journalId", role);


--
-- Name: User_email_key; Type: INDEX; Schema: public; Owner: neondb_owner
--

CREATE UNIQUE INDEX "User_email_key" ON public."User" USING btree (email);


--
-- Name: _CategoryToSubmission_AB_unique; Type: INDEX; Schema: public; Owner: neondb_owner
--

CREATE UNIQUE INDEX "_CategoryToSubmission_AB_unique" ON public."_CategoryToSubmission" USING btree ("A", "B");


--
-- Name: _CategoryToSubmission_B_index; Type: INDEX; Schema: public; Owner: neondb_owner
--

CREATE INDEX "_CategoryToSubmission_B_index" ON public."_CategoryToSubmission" USING btree ("B");


--
-- Name: account account_userId_fkey; Type: FK CONSTRAINT; Schema: neon_auth; Owner: neon_auth
--

ALTER TABLE ONLY neon_auth.account
    ADD CONSTRAINT "account_userId_fkey" FOREIGN KEY ("userId") REFERENCES neon_auth."user"(id) ON DELETE CASCADE;


--
-- Name: invitation invitation_inviterId_fkey; Type: FK CONSTRAINT; Schema: neon_auth; Owner: neon_auth
--

ALTER TABLE ONLY neon_auth.invitation
    ADD CONSTRAINT "invitation_inviterId_fkey" FOREIGN KEY ("inviterId") REFERENCES neon_auth."user"(id) ON DELETE CASCADE;


--
-- Name: invitation invitation_organizationId_fkey; Type: FK CONSTRAINT; Schema: neon_auth; Owner: neon_auth
--

ALTER TABLE ONLY neon_auth.invitation
    ADD CONSTRAINT "invitation_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES neon_auth.organization(id) ON DELETE CASCADE;


--
-- Name: member member_organizationId_fkey; Type: FK CONSTRAINT; Schema: neon_auth; Owner: neon_auth
--

ALTER TABLE ONLY neon_auth.member
    ADD CONSTRAINT "member_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES neon_auth.organization(id) ON DELETE CASCADE;


--
-- Name: member member_userId_fkey; Type: FK CONSTRAINT; Schema: neon_auth; Owner: neon_auth
--

ALTER TABLE ONLY neon_auth.member
    ADD CONSTRAINT "member_userId_fkey" FOREIGN KEY ("userId") REFERENCES neon_auth."user"(id) ON DELETE CASCADE;


--
-- Name: session session_userId_fkey; Type: FK CONSTRAINT; Schema: neon_auth; Owner: neon_auth
--

ALTER TABLE ONLY neon_auth.session
    ADD CONSTRAINT "session_userId_fkey" FOREIGN KEY ("userId") REFERENCES neon_auth."user"(id) ON DELETE CASCADE;


--
-- Name: Announcement Announcement_journalId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."Announcement"
    ADD CONSTRAINT "Announcement_journalId_fkey" FOREIGN KEY ("journalId") REFERENCES public."Journal"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: AuditLog AuditLog_journalId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."AuditLog"
    ADD CONSTRAINT "AuditLog_journalId_fkey" FOREIGN KEY ("journalId") REFERENCES public."Journal"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: AuditLog AuditLog_submissionId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."AuditLog"
    ADD CONSTRAINT "AuditLog_submissionId_fkey" FOREIGN KEY ("submissionId") REFERENCES public."Submission"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: AuditLog AuditLog_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."AuditLog"
    ADD CONSTRAINT "AuditLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: CategoryEditor CategoryEditor_categoryId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."CategoryEditor"
    ADD CONSTRAINT "CategoryEditor_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES public."Category"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: CategoryEditor CategoryEditor_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."CategoryEditor"
    ADD CONSTRAINT "CategoryEditor_userId_fkey" FOREIGN KEY ("userId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: Category Category_journalId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."Category"
    ADD CONSTRAINT "Category_journalId_fkey" FOREIGN KEY ("journalId") REFERENCES public."Journal"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: Category Category_parentId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."Category"
    ADD CONSTRAINT "Category_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES public."Category"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: DecisionLog DecisionLog_editorId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."DecisionLog"
    ADD CONSTRAINT "DecisionLog_editorId_fkey" FOREIGN KEY ("editorId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: DecisionLog DecisionLog_reviewRoundId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."DecisionLog"
    ADD CONSTRAINT "DecisionLog_reviewRoundId_fkey" FOREIGN KEY ("reviewRoundId") REFERENCES public."ReviewRound"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: DecisionLog DecisionLog_submissionId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."DecisionLog"
    ADD CONSTRAINT "DecisionLog_submissionId_fkey" FOREIGN KEY ("submissionId") REFERENCES public."Submission"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: DiscussionMessage DiscussionMessage_discussionId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."DiscussionMessage"
    ADD CONSTRAINT "DiscussionMessage_discussionId_fkey" FOREIGN KEY ("discussionId") REFERENCES public."Discussion"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: DiscussionMessage DiscussionMessage_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."DiscussionMessage"
    ADD CONSTRAINT "DiscussionMessage_userId_fkey" FOREIGN KEY ("userId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: DiscussionParticipant DiscussionParticipant_discussionId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."DiscussionParticipant"
    ADD CONSTRAINT "DiscussionParticipant_discussionId_fkey" FOREIGN KEY ("discussionId") REFERENCES public."Discussion"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: DiscussionParticipant DiscussionParticipant_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."DiscussionParticipant"
    ADD CONSTRAINT "DiscussionParticipant_userId_fkey" FOREIGN KEY ("userId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: Discussion Discussion_submissionId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."Discussion"
    ADD CONSTRAINT "Discussion_submissionId_fkey" FOREIGN KEY ("submissionId") REFERENCES public."Submission"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: EmailLog EmailLog_journalId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."EmailLog"
    ADD CONSTRAINT "EmailLog_journalId_fkey" FOREIGN KEY ("journalId") REFERENCES public."Journal"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: EmailTemplate EmailTemplate_journalId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."EmailTemplate"
    ADD CONSTRAINT "EmailTemplate_journalId_fkey" FOREIGN KEY ("journalId") REFERENCES public."Journal"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: IssueGalley IssueGalley_issueId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."IssueGalley"
    ADD CONSTRAINT "IssueGalley_issueId_fkey" FOREIGN KEY ("issueId") REFERENCES public."Issue"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: Issue Issue_journalId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."Issue"
    ADD CONSTRAINT "Issue_journalId_fkey" FOREIGN KEY ("journalId") REFERENCES public."Journal"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: Issue Issue_volumeId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."Issue"
    ADD CONSTRAINT "Issue_volumeId_fkey" FOREIGN KEY ("volumeId") REFERENCES public."Volume"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: LibraryFile LibraryFile_journalId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."LibraryFile"
    ADD CONSTRAINT "LibraryFile_journalId_fkey" FOREIGN KEY ("journalId") REFERENCES public."Journal"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: NavigationMenuItem NavigationMenuItem_journalId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."NavigationMenuItem"
    ADD CONSTRAINT "NavigationMenuItem_journalId_fkey" FOREIGN KEY ("journalId") REFERENCES public."Journal"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: NavigationMenuItem NavigationMenuItem_pageId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."NavigationMenuItem"
    ADD CONSTRAINT "NavigationMenuItem_pageId_fkey" FOREIGN KEY ("pageId") REFERENCES public."StaticPage"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: NavigationMenuItem NavigationMenuItem_parentId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."NavigationMenuItem"
    ADD CONSTRAINT "NavigationMenuItem_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES public."NavigationMenuItem"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: Payment Payment_journalId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."Payment"
    ADD CONSTRAINT "Payment_journalId_fkey" FOREIGN KEY ("journalId") REFERENCES public."Journal"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: Payment Payment_submissionId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."Payment"
    ADD CONSTRAINT "Payment_submissionId_fkey" FOREIGN KEY ("submissionId") REFERENCES public."Submission"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: Payment Payment_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."Payment"
    ADD CONSTRAINT "Payment_userId_fkey" FOREIGN KEY ("userId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: PlagiarismCheck PlagiarismCheck_submissionId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."PlagiarismCheck"
    ADD CONSTRAINT "PlagiarismCheck_submissionId_fkey" FOREIGN KEY ("submissionId") REFERENCES public."Submission"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: ReviewAssignment ReviewAssignment_reviewFormId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."ReviewAssignment"
    ADD CONSTRAINT "ReviewAssignment_reviewFormId_fkey" FOREIGN KEY ("reviewFormId") REFERENCES public."ReviewForm"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: ReviewAssignment ReviewAssignment_reviewRoundId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."ReviewAssignment"
    ADD CONSTRAINT "ReviewAssignment_reviewRoundId_fkey" FOREIGN KEY ("reviewRoundId") REFERENCES public."ReviewRound"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: ReviewAssignment ReviewAssignment_reviewerId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."ReviewAssignment"
    ADD CONSTRAINT "ReviewAssignment_reviewerId_fkey" FOREIGN KEY ("reviewerId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: ReviewAssignment ReviewAssignment_submissionId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."ReviewAssignment"
    ADD CONSTRAINT "ReviewAssignment_submissionId_fkey" FOREIGN KEY ("submissionId") REFERENCES public."Submission"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: ReviewFormElement ReviewFormElement_formId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."ReviewFormElement"
    ADD CONSTRAINT "ReviewFormElement_formId_fkey" FOREIGN KEY ("formId") REFERENCES public."ReviewForm"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: ReviewFormResponse ReviewFormResponse_assignmentId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."ReviewFormResponse"
    ADD CONSTRAINT "ReviewFormResponse_assignmentId_fkey" FOREIGN KEY ("assignmentId") REFERENCES public."ReviewAssignment"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: ReviewFormResponse ReviewFormResponse_elementId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."ReviewFormResponse"
    ADD CONSTRAINT "ReviewFormResponse_elementId_fkey" FOREIGN KEY ("elementId") REFERENCES public."ReviewFormElement"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: ReviewForm ReviewForm_journalId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."ReviewForm"
    ADD CONSTRAINT "ReviewForm_journalId_fkey" FOREIGN KEY ("journalId") REFERENCES public."Journal"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: ReviewRound ReviewRound_submissionId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."ReviewRound"
    ADD CONSTRAINT "ReviewRound_submissionId_fkey" FOREIGN KEY ("submissionId") REFERENCES public."Submission"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: Section Section_journalId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."Section"
    ADD CONSTRAINT "Section_journalId_fkey" FOREIGN KEY ("journalId") REFERENCES public."Journal"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: StageAssignment StageAssignment_submissionId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."StageAssignment"
    ADD CONSTRAINT "StageAssignment_submissionId_fkey" FOREIGN KEY ("submissionId") REFERENCES public."Submission"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: StageAssignment StageAssignment_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."StageAssignment"
    ADD CONSTRAINT "StageAssignment_userId_fkey" FOREIGN KEY ("userId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: StaticPage StaticPage_journalId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."StaticPage"
    ADD CONSTRAINT "StaticPage_journalId_fkey" FOREIGN KEY ("journalId") REFERENCES public."Journal"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: SubmissionFile SubmissionFile_submissionId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."SubmissionFile"
    ADD CONSTRAINT "SubmissionFile_submissionId_fkey" FOREIGN KEY ("submissionId") REFERENCES public."Submission"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: Submission Submission_authorId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."Submission"
    ADD CONSTRAINT "Submission_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: Submission Submission_issueId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."Submission"
    ADD CONSTRAINT "Submission_issueId_fkey" FOREIGN KEY ("issueId") REFERENCES public."Issue"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: Submission Submission_journalId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."Submission"
    ADD CONSTRAINT "Submission_journalId_fkey" FOREIGN KEY ("journalId") REFERENCES public."Journal"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: Submission Submission_sectionId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."Submission"
    ADD CONSTRAINT "Submission_sectionId_fkey" FOREIGN KEY ("sectionId") REFERENCES public."Section"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: Subscription Subscription_journalId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."Subscription"
    ADD CONSTRAINT "Subscription_journalId_fkey" FOREIGN KEY ("journalId") REFERENCES public."Journal"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: Subscription Subscription_paymentId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."Subscription"
    ADD CONSTRAINT "Subscription_paymentId_fkey" FOREIGN KEY ("paymentId") REFERENCES public."Payment"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: Subscription Subscription_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."Subscription"
    ADD CONSTRAINT "Subscription_userId_fkey" FOREIGN KEY ("userId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: UsageStat UsageStat_fileId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."UsageStat"
    ADD CONSTRAINT "UsageStat_fileId_fkey" FOREIGN KEY ("fileId") REFERENCES public."SubmissionFile"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: UsageStat UsageStat_journalId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."UsageStat"
    ADD CONSTRAINT "UsageStat_journalId_fkey" FOREIGN KEY ("journalId") REFERENCES public."Journal"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: UsageStat UsageStat_submissionId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."UsageStat"
    ADD CONSTRAINT "UsageStat_submissionId_fkey" FOREIGN KEY ("submissionId") REFERENCES public."Submission"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: UserJournalRole UserJournalRole_journalId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."UserJournalRole"
    ADD CONSTRAINT "UserJournalRole_journalId_fkey" FOREIGN KEY ("journalId") REFERENCES public."Journal"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: UserJournalRole UserJournalRole_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."UserJournalRole"
    ADD CONSTRAINT "UserJournalRole_userId_fkey" FOREIGN KEY ("userId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: Volume Volume_journalId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."Volume"
    ADD CONSTRAINT "Volume_journalId_fkey" FOREIGN KEY ("journalId") REFERENCES public."Journal"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: _CategoryToSubmission _CategoryToSubmission_A_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."_CategoryToSubmission"
    ADD CONSTRAINT "_CategoryToSubmission_A_fkey" FOREIGN KEY ("A") REFERENCES public."Category"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: _CategoryToSubmission _CategoryToSubmission_B_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public."_CategoryToSubmission"
    ADD CONSTRAINT "_CategoryToSubmission_B_fkey" FOREIGN KEY ("B") REFERENCES public."Submission"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: SCHEMA public; Type: ACL; Schema: -; Owner: neondb_owner
--

REVOKE USAGE ON SCHEMA public FROM PUBLIC;


--
-- PostgreSQL database dump complete
--

\unrestrict KXbdAU0nZeyZpKqhdLZwLKLrBFD2LxqJZjKfa4gO6ZppVixfn55htH5nMIavMm2

