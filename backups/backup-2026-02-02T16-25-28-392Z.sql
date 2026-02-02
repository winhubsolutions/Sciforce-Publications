--
-- PostgreSQL database dump
--

\restrict 29eVlr5ujlp8BYGarzEbKehORA1j7B5TI0BIpZgdf2fnnzmP39xg78CLsG8Uxkk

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
    "twoFactorSecret" text,
    "isSuperUser" boolean DEFAULT false NOT NULL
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
cml5dscq50008h6dxqsp1wt6a	DB_BACKUP	RUNNING	0	{"requestedBy": "tech-support@sciforce.org"}	\N	Starting backup to backup-2026-02-02T16-25-28-392Z.sql...\nUsing DB: postgresql://neondb_owner:****@ep-jolly-silence-ahyou4dx-pooler.c-3.us-east-1.aws.neon.tech/neondb?sslmode=require\n	2026-02-02 16:25:27.911	\N	2026-02-02 16:25:27.917
\.


--
-- Data for Name: Announcement; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public."Announcement" (id, "journalId", title, content, "datePosted", "isPublic", "dateExpire", "shortDescription", type) FROM stdin;
cml5c0j2g006rbhox9qwfzjep	cml5bzfh10008bhoxa2v8x6cg	Call for Papers: Special Issue on AI in Healthcare	We are inviting submissions for our upcoming special issue labeled 'Artificial Intelligence in modern Healthcare Systems'. This issue aims to explore the intersection of machine learning, deep learning, and clinical practice.\n\nDeadline for submissions: June 30, 2024.\nGuest Editors: Dr. A. Smith and Prof. B. Jones.	2026-02-02 15:35:49.926	t	\N	\N	NEWS
cml5c0j2g006sbhoxwxuhpc68	cml5bzfh10008bhoxa2v8x6cg	Journal Impact Factor Update	We are proud to announce that the Journal of Biomedical Engineering has achieved a new Impact Factor of 4.5. This achievement reflects the high quality of research published by our community. We thank our authors, reviewers, and editorial board for their dedication.	2026-01-18 15:35:49.926	t	\N	\N	NEWS
cml5c0j2g006tbhox51x1rrku	cml5bzfh10008bhoxa2v8x6cg	New Editorial Board Members	We are pleased to welcome three new associate editors to our team:\n\n- Dr. Emily White (Stanford University)\n- Prof. David Black (MIT)\n- Dr. Sarah Green (Oxford University)\n\nTheir expertise in tissue engineering and biomechanics will be invaluable to the journal.	2025-12-19 15:35:49.926	t	\N	\N	NEWS
cml5c0j2g006ubhoxcvjn49vl	cml5bzfh10008bhoxa2v8x6cg	Best Paper Award 2023	The editorial team is delighted to announce the winner of the 2023 Best Paper Award: 'Microfluidic advances in cell sorting' by Johnson et al. The committee selected this paper for its innovative approach and rigorous validation.	2025-10-05 15:35:49.926	t	\N	\N	NEWS
cml5c0j2g006vbhoxqx9s514u	cml5bzfh10008bhoxa2v8x6cg	Scheduled Maintenance for Submission System	Please be advised that the online submission system will be undergoing scheduled maintenance on Saturday, March 15th, from 02:00 to 06:00 UTC. During this time, users may experience intermittent access issues. We apologize for any inconvenience.	2025-07-17 15:35:49.926	t	\N	\N	NEWS
cml5c0qcb005n10ldw6y0y712	cml5bzfh10008bhoxa2v8x6cg	Call for Papers: Special Issue on AI in Healthcare	We are inviting submissions for our upcoming special issue labeled 'Artificial Intelligence in modern Healthcare Systems'. This issue aims to explore the intersection of machine learning, deep learning, and clinical practice.\n\nDeadline for submissions: June 30, 2024.\nGuest Editors: Dr. A. Smith and Prof. B. Jones.	2026-02-02 15:35:59.578	t	\N	\N	NEWS
cml5c0qcb005o10ldi79khj5l	cml5bzfh10008bhoxa2v8x6cg	Journal Impact Factor Update	We are proud to announce that the Journal of Biomedical Engineering has achieved a new Impact Factor of 4.5. This achievement reflects the high quality of research published by our community. We thank our authors, reviewers, and editorial board for their dedication.	2026-01-18 15:35:59.578	t	\N	\N	NEWS
cml5c0qcb005p10lduztg9pt6	cml5bzfh10008bhoxa2v8x6cg	New Editorial Board Members	We are pleased to welcome three new associate editors to our team:\n\n- Dr. Emily White (Stanford University)\n- Prof. David Black (MIT)\n- Dr. Sarah Green (Oxford University)\n\nTheir expertise in tissue engineering and biomechanics will be invaluable to the journal.	2025-12-19 15:35:59.578	t	\N	\N	NEWS
cml5c0qcb005q10ld4c8yihjj	cml5bzfh10008bhoxa2v8x6cg	Best Paper Award 2023	The editorial team is delighted to announce the winner of the 2023 Best Paper Award: 'Microfluidic advances in cell sorting' by Johnson et al. The committee selected this paper for its innovative approach and rigorous validation.	2025-10-05 15:35:59.578	t	\N	\N	NEWS
cml5c0qcb005r10ldylulmxj8	cml5bzfh10008bhoxa2v8x6cg	Scheduled Maintenance for Submission System	Please be advised that the online submission system will be undergoing scheduled maintenance on Saturday, March 15th, from 02:00 to 06:00 UTC. During this time, users may experience intermittent access issues. We apologize for any inconvenience.	2025-07-17 15:35:59.578	t	\N	\N	NEWS
\.


--
-- Data for Name: AuditLog; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public."AuditLog" (id, "submissionId", "journalId", "userId", action, details, "createdAt") FROM stdin;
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
\.


--
-- Data for Name: Discussion; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public."Discussion" (id, "submissionId", subject, stage, "isClosed", "createdAt") FROM stdin;
\.


--
-- Data for Name: DiscussionMessage; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public."DiscussionMessage" (id, "discussionId", "userId", message, attachments, "createdAt") FROM stdin;
\.


--
-- Data for Name: DiscussionParticipant; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public."DiscussionParticipant" (id, "discussionId", "userId") FROM stdin;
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
\.


--
-- Data for Name: Issue; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public."Issue" (id, "journalId", "volumeId", number, year, title, "isPublished", "datePublished", "coverImage", description, "isCurrent", "urlPath") FROM stdin;
cml5bzl47000obhox7qmr8id7	cml5bzfh10008bhoxa2v8x6cg	cml5bzkeq000mbhoxnbm9gyi7	1	2022	\N	t	2022-02-14 18:30:00	\N	\N	f	\N
cml5bzq28001ibhox1101w41b	cml5bzfh10008bhoxa2v8x6cg	cml5bzkeq000mbhoxnbm9gyi7	2	2022	\N	t	2022-05-14 18:30:00	\N	\N	f	\N
cml5bzt120024bhoxvo3y70mb	cml5bzfh10008bhoxa2v8x6cg	cml5bzkeq000mbhoxnbm9gyi7	3	2022	\N	t	2022-08-14 18:30:00	\N	\N	f	\N
cml5bzw7d002qbhoxlacfau8w	cml5bzfh10008bhoxa2v8x6cg	cml5bzkeq000mbhoxnbm9gyi7	4	2022	\N	t	2022-11-14 18:30:00	\N	\N	f	\N
cml5bzzir003ebhox3ffr81y1	cml5bzfh10008bhoxa2v8x6cg	cml5bzz67003cbhoxlldpo8cx	1	2023	\N	t	2023-02-14 18:30:00	\N	\N	f	\N
cml5c02jz0040bhoxpm7val0g	cml5bzfh10008bhoxa2v8x6cg	cml5bzz67003cbhoxlldpo8cx	2	2023	\N	t	2023-05-14 18:30:00	\N	\N	f	\N
cml5c05is004mbhoxyn89e9k8	cml5bzfh10008bhoxa2v8x6cg	cml5bzz67003cbhoxlldpo8cx	3	2023	\N	t	2023-08-14 18:30:00	\N	\N	f	\N
cml5c09wd005gbhoxx1mgdbnh	cml5bzfh10008bhoxa2v8x6cg	cml5bzz67003cbhoxlldpo8cx	4	2023	\N	t	2023-11-14 18:30:00	\N	\N	f	\N
cml5c0d8p0064bhoxog00lnjh	cml5bzfh10008bhoxa2v8x6cg	cml5c0cvq0062bhoxry0v18gu	1	2024	Inaugural Issue	t	2024-02-14 18:30:00	\N	\N	f	\N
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
cml5bzfh10008bhoxa2v8x6cg	Journal of Biomedical Engineering	jbme	A leading international venue for peer-reviewed research in biomedical engineering, biotechnology, and clinical applications.	2345-6789	Sciforce Publications	10.1234	t	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	{"fontBody": "Inter", "accentColor": "#1a2b3c", "fontHeading": "Inter", "borderRadius": "0.25rem", "primaryColor": "#007ab2"}	#005a8e	Inter	\N	Inter	\N	\N	#007ab2	\N	\N	\N	\N	\N	\N	2026-02-02 15:34:58.834	\N	\N	\N
\.


--
-- Data for Name: LibraryFile; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public."LibraryFile" (id, "journalId", name, type, description, "fileUrl", "publicAccess", "createdAt") FROM stdin;
\.


--
-- Data for Name: NavigationMenuItem; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public."NavigationMenuItem" (id, "journalId", label, url, "pageId", "parentId", "order", type) FROM stdin;
cml5c0nqk005i10ld8a6ssto9	cml5bzfh10008bhoxa2v8x6cg	Submissions	/information/authors	\N	\N	3	PRIMARY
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
\.


--
-- Data for Name: Section; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public."Section" (id, "journalId", title, abbrev) FROM stdin;
cml5bzihi000ebhoxaoenuc80	cml5bzfh10008bhoxa2v8x6cg	Research Articles	RES
cml5bzj0b000gbhoxz3u96ws3	cml5bzfh10008bhoxa2v8x6cg	Review Articles	REV
cml5bzjct000ibhox0vftdjro	cml5bzfh10008bhoxa2v8x6cg	Case Studies	CAS
cml5bzjvh000kbhoxgwnqtvr1	cml5bzfh10008bhoxa2v8x6cg	Editorial	EDI
\.


--
-- Data for Name: SiteSetting; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public."SiteSetting" (key, value, type) FROM stdin;
siteTitle	SciForce Publications	string
siteDescription	A leading platform for scientific research and open access journals.	string
primaryColor	#007ab2	string
supportEmail	support@sciforce.org	string
footerContent	© 2026 SciForce Publications. All Rights Reserved.	string
heroTitle	Welcome to SciForce	string
heroDescription	Discover the latest in biomedical and scientific research.	string
showHeroSection	true	boolean
footerLinks	[{"label":"Privacy Policy","url":"/privacy"},{"label":"Terms of Service","url":"/terms"},{"label":"Contact Us","url":"/contact"}]	json
navigationItems	[{"label":"Home","url":"/"},{"label":"Journals","url":"/#journals"},{"label":"About","url":"/about"}]	json
\.


--
-- Data for Name: StageAssignment; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public."StageAssignment" (id, "submissionId", "userId", role, "stageId", "dateAssigned") FROM stdin;
\.


--
-- Data for Name: StaticPage; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public."StaticPage" (id, "journalId", path, title, content, "createdAt", "updatedAt", "isNoIndex", keywords, "metaDescription", "showInSitemap", "headerImage", "showHeaderImage") FROM stdin;
cml5c0gmm006obhox0lt14w1o	cml5bzfh10008bhoxa2v8x6cg	about	About the Journal	<h2>Focus and Scope</h2><p>The <strong>Journal of Biomedical Engineering</strong> is committed to publishing high-quality research...</p>	2026-02-02 15:35:46.99	2026-02-02 15:35:46.99	f	\N	\N	t	\N	f
cml5c0i0o006qbhox4oh9690h	cml5bzfh10008bhoxa2v8x6cg	editorial-board	Editorial Board	<h2>Editor-in-Chief</h2><p>Prof. Sarah Editor, University of Medical Sciences</p><h2>Associate Editors</h2><ul><li>Dr. John Doe, Tech Institute</li><li>Dr. Mei Chen, Institute of Molecular Biology</li></ul>	2026-02-02 15:35:48.792	2026-02-02 15:35:48.792	f	\N	\N	t	\N	f
\.


--
-- Data for Name: StorageConfig; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public."StorageConfig" (id, provider, config, "isActive", "createdAt", "updatedAt") FROM stdin;
cml5dmzh20007h6dxsxroosq1	VERCEL_BLOB	{"token": "ercel_blob_rw_nvlpCurgMoSECEhl_b0AshzEoJIAHTf6cUjSmtS4JKzNkZy"}	t	2026-02-02 16:21:17.447	2026-02-02 16:21:22.011
\.


--
-- Data for Name: Submission; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public."Submission" (id, "journalId", "sectionId", "authorId", title, abstract, language, status, "issueId", doi, "dateSubmitted", "datePublished", keywords, stage, "authorsJson", "coverImage", pages, "coverImageAltText", "urlPath", citations, prefix, subtitle, "copyrightHolder", "copyrightYear", "licenseUrl", agencies, coverage, disciplines, languages, rights, source, subjects, type) FROM stdin;
cml5bzlt8000qbhoxzp993hk8	cml5bzfh10008bhoxa2v8x6cg	cml5bzjct000ibhox0vftdjro	cml5bzctn0005bhox5akhc730	Analysis of Gene Editing Tools with Nanoparticle Conjugates	This study explores analysis of gene editing tools with nanoparticle conjugates. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5bzl47000obhox7qmr8id7	10.1234/jbme.v1i1.101	2021-12-16 18:30:00	2022-02-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5bzmor000ubhox0hixcoyc	cml5bzfh10008bhoxa2v8x6cg	cml5bzj0b000gbhoxz3u96ws3	cml5bzeli0007bhoxzq5d0j3o	Investigation into Gene Editing Tools using CRISPR-Cas9	This study explores investigation into gene editing tools using crispr-cas9. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5bzl47000obhox7qmr8id7	10.1234/jbme.v1i1.102	2021-12-16 18:30:00	2022-02-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5bzn7r000ybhoxniywt29m	cml5bzfh10008bhoxa2v8x6cg	cml5bzj0b000gbhoxz3u96ws3	cml5bzctn0005bhox5akhc730	Comparative Study of Prosthetic Limbs using CRISPR-Cas9	This study explores comparative study of prosthetic limbs using crispr-cas9. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5bzl47000obhox7qmr8id7	10.1234/jbme.v1i1.103	2021-12-16 18:30:00	2022-02-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5bznql0012bhox99jgdyps	cml5bzfh10008bhoxa2v8x6cg	cml5bzjvh000kbhoxgwnqtvr1	cml5bzdpl0006bhox9b8qim3b	Analysis of Prosthetic Limbs in Vivo	This study explores analysis of prosthetic limbs in vivo. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5bzl47000obhox7qmr8id7	10.1234/jbme.v1i1.104	2021-12-16 18:30:00	2022-02-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5bzo9i0016bhoxznzgpxnh	cml5bzfh10008bhoxa2v8x6cg	cml5bzjvh000kbhoxgwnqtvr1	cml5bza790002bhoxugynhlam	Simulation of Prosthetic Limbs in Vivo	This study explores simulation of prosthetic limbs in vivo. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5bzl47000obhox7qmr8id7	10.1234/jbme.v1i1.105	2021-12-16 18:30:00	2022-02-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5bzoso001abhoxxe9kmeq9	cml5bzfh10008bhoxa2v8x6cg	cml5bzj0b000gbhoxz3u96ws3	cml5bzbxq0004bhoxgl12mmzm	Investigation into Biosensors in Vitro	This study explores investigation into biosensors in vitro. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5bzl47000obhox7qmr8id7	10.1234/jbme.v1i1.106	2021-12-16 18:30:00	2022-02-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5bzpbj001ebhox7zxnigev	cml5bzfh10008bhoxa2v8x6cg	cml5bzjvh000kbhoxgwnqtvr1	cml5bza790002bhoxugynhlam	Comparative Study of Cardiac Valves using CRISPR-Cas9	This study explores comparative study of cardiac valves using crispr-cas9. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5bzl47000obhox7qmr8id7	10.1234/jbme.v1i1.107	2021-12-16 18:30:00	2022-02-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5bzqet001kbhoxvtyunvvj	cml5bzfh10008bhoxa2v8x6cg	cml5bzjct000ibhox0vftdjro	cml5bzdpl0006bhox9b8qim3b	Optimizing Microfluidic Pumps using CRISPR-Cas9	This study explores optimizing microfluidic pumps using crispr-cas9. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5bzq28001ibhox1101w41b	10.1234/jbme.v1i2.101	2022-03-15 18:30:00	2022-05-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5bzqxq001obhoxvzce5oc5	cml5bzfh10008bhoxa2v8x6cg	cml5bzjct000ibhox0vftdjro	cml5bza790002bhoxugynhlam	Development of Cardiac Valves with Nanoparticle Conjugates	This study explores development of cardiac valves with nanoparticle conjugates. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5bzq28001ibhox1101w41b	10.1234/jbme.v1i2.102	2022-03-15 18:30:00	2022-05-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5bzrgn001sbhox9gg2rzzb	cml5bzfh10008bhoxa2v8x6cg	cml5bzihi000ebhoxaoenuc80	cml5bza790002bhoxugynhlam	Review of MRI Sequences in Vivo	This study explores review of mri sequences in vivo. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5bzq28001ibhox1101w41b	10.1234/jbme.v1i2.103	2022-03-15 18:30:00	2022-05-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5bzrzg001wbhox3y0vxfk4	cml5bzfh10008bhoxa2v8x6cg	cml5bzj0b000gbhoxz3u96ws3	cml5bza790002bhoxugynhlam	Comparative Study of Microfluidic Pumps in Pediatric Patients	This study explores comparative study of microfluidic pumps in pediatric patients. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5bzq28001ibhox1101w41b	10.1234/jbme.v1i2.104	2022-03-15 18:30:00	2022-05-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5bzsid0020bhox9jrrpeyf	cml5bzfh10008bhoxa2v8x6cg	cml5bzj0b000gbhoxz3u96ws3	cml5bzbxq0004bhoxgl12mmzm	Analysis of Prosthetic Limbs under Flow Conditions	This study explores analysis of prosthetic limbs under flow conditions. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5bzq28001ibhox1101w41b	10.1234/jbme.v1i2.105	2022-03-15 18:30:00	2022-05-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5bztdr0026bhoxe1ijy0w2	cml5bzfh10008bhoxa2v8x6cg	cml5bzj0b000gbhoxz3u96ws3	cml5bzbxq0004bhoxgl12mmzm	Evaluating the Efficacy of Cardiac Valves using CRISPR-Cas9	This study explores evaluating the efficacy of cardiac valves using crispr-cas9. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5bzt120024bhoxvo3y70mb	10.1234/jbme.v1i3.101	2022-06-15 18:30:00	2022-08-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5bztwo002abhoxt4cw2yo1	cml5bzfh10008bhoxa2v8x6cg	cml5bzj0b000gbhoxz3u96ws3	cml5bzb2f0003bhoxuerszk31	Investigation into Gene Editing Tools under Flow Conditions	This study explores investigation into gene editing tools under flow conditions. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5bzt120024bhoxvo3y70mb	10.1234/jbme.v1i3.102	2022-06-15 18:30:00	2022-08-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5bzzp7001210ld3nm1kyvl	cml5bzfh10008bhoxa2v8x6cg	cml5bzjct000ibhox0vftdjro	cml5bzeli0007bhoxzq5d0j3o	Characterization of Neural Networks in Pediatric Patients	This study explores characterization of neural networks in pediatric patients. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5bzl47000obhox7qmr8id7	10.1234/jbme.v1i1.107	2021-12-16 18:30:00	2022-02-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5bzzvg003gbhoxpqlc1smw	cml5bzfh10008bhoxa2v8x6cg	cml5bzihi000ebhoxaoenuc80	cml5bzctn0005bhox5akhc730	Review of Neural Networks under Flow Conditions	This study explores review of neural networks under flow conditions. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5bzzir003ebhox3ffr81y1	10.1234/jbme.v2i1.101	2022-12-16 18:30:00	2023-02-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5c00dj001610ldxov5dws7	cml5bzfh10008bhoxa2v8x6cg	cml5bzjvh000kbhoxgwnqtvr1	cml5bza790002bhoxugynhlam	Characterization of MRI Sequences in Pediatric Patients	This study explores characterization of mri sequences in pediatric patients. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5bzq28001ibhox1101w41b	10.1234/jbme.v1i2.101	2022-03-15 18:30:00	2022-05-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5c00g6003kbhoxu4lv23mp	cml5bzfh10008bhoxa2v8x6cg	cml5bzjvh000kbhoxgwnqtvr1	cml5bzeli0007bhoxzq5d0j3o	Novel Method for Microfluidic Pumps under Flow Conditions	This study explores novel method for microfluidic pumps under flow conditions. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5bzzir003ebhox3ffr81y1	10.1234/jbme.v2i1.102	2022-12-16 18:30:00	2023-02-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5c00w0001a10ld2yin4o98	cml5bzfh10008bhoxa2v8x6cg	cml5bzihi000ebhoxaoenuc80	cml5bza790002bhoxugynhlam	Comparative Study of Tissue Scaffolds in Pediatric Patients	This study explores comparative study of tissue scaffolds in pediatric patients. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5bzq28001ibhox1101w41b	10.1234/jbme.v1i2.102	2022-03-15 18:30:00	2022-05-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5c00yy003obhoxubcl2zaz	cml5bzfh10008bhoxa2v8x6cg	cml5bzjvh000kbhoxgwnqtvr1	cml5bzctn0005bhox5akhc730	Optimizing Biosensors using CRISPR-Cas9	This study explores optimizing biosensors using crispr-cas9. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5bzzir003ebhox3ffr81y1	10.1234/jbme.v2i1.103	2022-12-16 18:30:00	2023-02-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5c01ea001e10ld61qha8pl	cml5bzfh10008bhoxa2v8x6cg	cml5bzjct000ibhox0vftdjro	cml5bzdpl0006bhox9b8qim3b	Simulation of Cardiac Valves in Pediatric Patients	This study explores simulation of cardiac valves in pediatric patients. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5bzq28001ibhox1101w41b	10.1234/jbme.v1i2.103	2022-03-15 18:30:00	2022-05-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5c01hs003sbhox16tq6k0c	cml5bzfh10008bhoxa2v8x6cg	cml5bzihi000ebhoxaoenuc80	cml5bzb2f0003bhoxuerszk31	Evaluating the Efficacy of Neural Networks in Vitro	This study explores evaluating the efficacy of neural networks in vitro. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5bzzir003ebhox3ffr81y1	10.1234/jbme.v2i1.104	2022-12-16 18:30:00	2023-02-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5c01wj001i10ld7cp063ku	cml5bzfh10008bhoxa2v8x6cg	cml5bzjct000ibhox0vftdjro	cml5bza790002bhoxugynhlam	Evaluating the Efficacy of Wearable Monitors for Low-Resource Settings	This study explores evaluating the efficacy of wearable monitors for low-resource settings. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5bzq28001ibhox1101w41b	10.1234/jbme.v1i2.104	2022-03-15 18:30:00	2022-05-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5c0212003wbhoxfbhp8s5z	cml5bzfh10008bhoxa2v8x6cg	cml5bzjct000ibhox0vftdjro	cml5bzctn0005bhox5akhc730	Analysis of Wearable Monitors using Deep Learning	This study explores analysis of wearable monitors using deep learning. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5bzzir003ebhox3ffr81y1	10.1234/jbme.v2i1.105	2022-12-16 18:30:00	2023-02-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5c02f0001m10ldssyjhgq8	cml5bzfh10008bhoxa2v8x6cg	cml5bzjct000ibhox0vftdjro	cml5bzeli0007bhoxzq5d0j3o	Evaluating the Efficacy of Drug Delivery Systems in Vivo	This study explores evaluating the efficacy of drug delivery systems in vivo. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5bzq28001ibhox1101w41b	10.1234/jbme.v1i2.105	2022-03-15 18:30:00	2022-05-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5bzufm002ebhoxy4kz1f4h	cml5bzfh10008bhoxa2v8x6cg	cml5bzihi000ebhoxaoenuc80	cml5bza790002bhoxugynhlam	Evaluating the Efficacy of Gene Editing Tools under Flow Conditions	This study explores evaluating the efficacy of gene editing tools under flow conditions. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5bzt120024bhoxvo3y70mb	10.1234/jbme.v1i3.103	2022-06-15 18:30:00	2022-08-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5bzuyn002ibhoxxxwskphq	cml5bzfh10008bhoxa2v8x6cg	cml5bzjvh000kbhoxgwnqtvr1	cml5bza790002bhoxugynhlam	Investigation into Biosensors with Nanoparticle Conjugates	This study explores investigation into biosensors with nanoparticle conjugates. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5bzt120024bhoxvo3y70mb	10.1234/jbme.v1i3.104	2022-06-15 18:30:00	2022-08-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5bzvnq002mbhox09dpp6r1	cml5bzfh10008bhoxa2v8x6cg	cml5bzjct000ibhox0vftdjro	cml5bzb2f0003bhoxuerszk31	Review of Microfluidic Pumps in Vitro	This study explores review of microfluidic pumps in vitro. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5bzt120024bhoxvo3y70mb	10.1234/jbme.v1i3.105	2022-06-15 18:30:00	2022-08-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5bzwba000e10ld8q94xdkk	cml5bzfh10008bhoxa2v8x6cg	cml5bzjct000ibhox0vftdjro	cml5bzctn0005bhox5akhc730	Optimizing Gene Editing Tools in Vivo	This study explores optimizing gene editing tools in vivo. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5bzl47000obhox7qmr8id7	10.1234/jbme.v1i1.101	2021-12-16 18:30:00	2022-02-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5bzwjy002sbhoxg0fz5djx	cml5bzfh10008bhoxa2v8x6cg	cml5bzjvh000kbhoxgwnqtvr1	cml5bzeli0007bhoxzq5d0j3o	Investigation into MRI Sequences in Vitro	This study explores investigation into mri sequences in vitro. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5bzw7d002qbhoxlacfau8w	10.1234/jbme.v1i4.101	2022-09-15 18:30:00	2022-11-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5bzx2v002wbhox6bu5rtzz	cml5bzfh10008bhoxa2v8x6cg	cml5bzjct000ibhox0vftdjro	cml5bzb2f0003bhoxuerszk31	Review of Biosensors using CRISPR-Cas9	This study explores review of biosensors using crispr-cas9. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5bzw7d002qbhoxlacfau8w	10.1234/jbme.v1i4.102	2022-09-15 18:30:00	2022-11-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5bzx5p000i10ldbr3n0pwb	cml5bzfh10008bhoxa2v8x6cg	cml5bzihi000ebhoxaoenuc80	cml5bzdpl0006bhox9b8qim3b	Investigation into Drug Delivery Systems using CRISPR-Cas9	This study explores investigation into drug delivery systems using crispr-cas9. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5bzl47000obhox7qmr8id7	10.1234/jbme.v1i1.102	2021-12-16 18:30:00	2022-02-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5bzxlo0030bhoxanbb4rw3	cml5bzfh10008bhoxa2v8x6cg	cml5bzjct000ibhox0vftdjro	cml5bzdpl0006bhox9b8qim3b	Analysis of MRI Sequences for Low-Resource Settings	This study explores analysis of mri sequences for low-resource settings. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5bzw7d002qbhoxlacfau8w	10.1234/jbme.v1i4.103	2022-09-15 18:30:00	2022-11-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5bzxo2000m10ld637nl2dx	cml5bzfh10008bhoxa2v8x6cg	cml5bzjvh000kbhoxgwnqtvr1	cml5bza790002bhoxugynhlam	Optimizing MRI Sequences using CRISPR-Cas9	This study explores optimizing mri sequences using crispr-cas9. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5bzl47000obhox7qmr8id7	10.1234/jbme.v1i1.103	2021-12-16 18:30:00	2022-02-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5bzy4k0034bhoxl9mxil52	cml5bzfh10008bhoxa2v8x6cg	cml5bzj0b000gbhoxz3u96ws3	cml5bzb2f0003bhoxuerszk31	Optimizing Drug Delivery Systems in Vivo	This study explores optimizing drug delivery systems in vivo. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5bzw7d002qbhoxlacfau8w	10.1234/jbme.v1i4.104	2022-09-15 18:30:00	2022-11-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5bzy6a000q10ldwtt9u02m	cml5bzfh10008bhoxa2v8x6cg	cml5bzihi000ebhoxaoenuc80	cml5bzbxq0004bhoxgl12mmzm	Evaluating the Efficacy of Tissue Scaffolds in Vitro	This study explores evaluating the efficacy of tissue scaffolds in vitro. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5bzl47000obhox7qmr8id7	10.1234/jbme.v1i1.104	2021-12-16 18:30:00	2022-02-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5bzynf0038bhox1g5t3zc4	cml5bzfh10008bhoxa2v8x6cg	cml5bzjct000ibhox0vftdjro	cml5bzbxq0004bhoxgl12mmzm	Review of Cardiac Valves with Nanoparticle Conjugates	This study explores review of cardiac valves with nanoparticle conjugates. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5bzw7d002qbhoxlacfau8w	10.1234/jbme.v1i4.105	2022-09-15 18:30:00	2022-11-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5bzyoi000u10ldssup0a7c	cml5bzfh10008bhoxa2v8x6cg	cml5bzihi000ebhoxaoenuc80	cml5bza790002bhoxugynhlam	Comparative Study of Prosthetic Limbs with Nanoparticle Conjugates	This study explores comparative study of prosthetic limbs with nanoparticle conjugates. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5bzl47000obhox7qmr8id7	10.1234/jbme.v1i1.105	2021-12-16 18:30:00	2022-02-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5bzz6q000y10ldfk2d2zpp	cml5bzfh10008bhoxa2v8x6cg	cml5bzihi000ebhoxaoenuc80	cml5bza790002bhoxugynhlam	Development of Drug Delivery Systems using Deep Learning	This study explores development of drug delivery systems using deep learning. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5bzl47000obhox7qmr8id7	10.1234/jbme.v1i1.106	2021-12-16 18:30:00	2022-02-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5c03fi0046bhoxs225ft1l	cml5bzfh10008bhoxa2v8x6cg	cml5bzjvh000kbhoxgwnqtvr1	cml5bzb2f0003bhoxuerszk31	Optimizing Microfluidic Pumps in Vitro	This study explores optimizing microfluidic pumps in vitro. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5c02jz0040bhoxpm7val0g	10.1234/jbme.v2i2.102	2023-03-15 18:30:00	2023-05-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5c03lo001u10ld7f7pm3n5	cml5bzfh10008bhoxa2v8x6cg	cml5bzj0b000gbhoxz3u96ws3	cml5bza790002bhoxugynhlam	Optimizing Microfluidic Pumps under Flow Conditions	This study explores optimizing microfluidic pumps under flow conditions. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5bzt120024bhoxvo3y70mb	10.1234/jbme.v1i3.102	2022-06-15 18:30:00	2022-08-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5c03yb004abhoxhyqjubb7	cml5bzfh10008bhoxa2v8x6cg	cml5bzihi000ebhoxaoenuc80	cml5bzbxq0004bhoxgl12mmzm	Novel Method for Drug Delivery Systems in Pediatric Patients	This study explores novel method for drug delivery systems in pediatric patients. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5c02jz0040bhoxpm7val0g	10.1234/jbme.v2i2.103	2023-03-15 18:30:00	2023-05-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5c043w001y10ldqot02yme	cml5bzfh10008bhoxa2v8x6cg	cml5bzj0b000gbhoxz3u96ws3	cml5bza790002bhoxugynhlam	Review of Drug Delivery Systems in Vitro	This study explores review of drug delivery systems in vitro. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5bzt120024bhoxvo3y70mb	10.1234/jbme.v1i3.103	2022-06-15 18:30:00	2022-08-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5c04h5004ebhoxjbeqxx8t	cml5bzfh10008bhoxa2v8x6cg	cml5bzjvh000kbhoxgwnqtvr1	cml5bzb2f0003bhoxuerszk31	Evaluating the Efficacy of Tissue Scaffolds via 3D Bioprinting	This study explores evaluating the efficacy of tissue scaffolds via 3d bioprinting. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5c02jz0040bhoxpm7val0g	10.1234/jbme.v2i2.104	2023-03-15 18:30:00	2023-05-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5c04m9002210ldgjpf7dn3	cml5bzfh10008bhoxa2v8x6cg	cml5bzjct000ibhox0vftdjro	cml5bza790002bhoxugynhlam	Evaluating the Efficacy of Gene Editing Tools in Vivo	This study explores evaluating the efficacy of gene editing tools in vivo. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5bzt120024bhoxvo3y70mb	10.1234/jbme.v1i3.104	2022-06-15 18:30:00	2022-08-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5c0502004ibhox9g4eapwz	cml5bzfh10008bhoxa2v8x6cg	cml5bzihi000ebhoxaoenuc80	cml5bzdpl0006bhox9b8qim3b	Comparative Study of Neural Networks in Vivo	This study explores comparative study of neural networks in vivo. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5c02jz0040bhoxpm7val0g	10.1234/jbme.v2i2.105	2023-03-15 18:30:00	2023-05-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5c054o002610lddme29iy3	cml5bzfh10008bhoxa2v8x6cg	cml5bzjvh000kbhoxgwnqtvr1	cml5bzeli0007bhoxzq5d0j3o	Simulation of Prosthetic Limbs via 3D Bioprinting	This study explores simulation of prosthetic limbs via 3d bioprinting. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5bzt120024bhoxvo3y70mb	10.1234/jbme.v1i3.105	2022-06-15 18:30:00	2022-08-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5c05mz002a10lddtj3cn32	cml5bzfh10008bhoxa2v8x6cg	cml5bzjvh000kbhoxgwnqtvr1	cml5bza790002bhoxugynhlam	Review of Tissue Scaffolds using CRISPR-Cas9	This study explores review of tissue scaffolds using crispr-cas9. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5bzt120024bhoxvo3y70mb	10.1234/jbme.v1i3.106	2022-06-15 18:30:00	2022-08-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5c061i004obhox6ehyagbb	cml5bzfh10008bhoxa2v8x6cg	cml5bzihi000ebhoxaoenuc80	cml5bzb2f0003bhoxuerszk31	Characterization of Neural Networks with Nanoparticle Conjugates	This study explores characterization of neural networks with nanoparticle conjugates. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5c05is004mbhoxyn89e9k8	10.1234/jbme.v2i3.102	2023-06-15 18:30:00	2023-08-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5c06bj002e10ldvtxubzez	cml5bzfh10008bhoxa2v8x6cg	cml5bzjvh000kbhoxgwnqtvr1	cml5bzctn0005bhox5akhc730	Evaluating the Efficacy of Tissue Scaffolds using CRISPR-Cas9	This study explores evaluating the efficacy of tissue scaffolds using crispr-cas9. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5bzw7d002qbhoxlacfau8w	10.1234/jbme.v1i4.101	2022-09-15 18:30:00	2022-11-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5c06kj004sbhox27nqey1e	cml5bzfh10008bhoxa2v8x6cg	cml5bzjvh000kbhoxgwnqtvr1	cml5bzdpl0006bhox9b8qim3b	Comparative Study of Microfluidic Pumps using CRISPR-Cas9	This study explores comparative study of microfluidic pumps using crispr-cas9. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5c05is004mbhoxyn89e9k8	10.1234/jbme.v2i3.103	2023-06-15 18:30:00	2023-08-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5c02wl0042bhox8h9cq01c	cml5bzfh10008bhoxa2v8x6cg	cml5bzj0b000gbhoxz3u96ws3	cml5bza790002bhoxugynhlam	Development of Drug Delivery Systems in Pediatric Patients	This study explores development of drug delivery systems in pediatric patients. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5c02jz0040bhoxpm7val0g	10.1234/jbme.v2i2.101	2023-03-15 18:30:00	2023-05-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5c033f001q10ldijiyx19t	cml5bzfh10008bhoxa2v8x6cg	cml5bzj0b000gbhoxz3u96ws3	cml5bzbxq0004bhoxgl12mmzm	Novel Method for Prosthetic Limbs in Vitro	This study explores novel method for prosthetic limbs in vitro. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5bzt120024bhoxvo3y70mb	10.1234/jbme.v1i3.101	2022-06-15 18:30:00	2022-08-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5c06ts002i10ldhr1byrm3	cml5bzfh10008bhoxa2v8x6cg	cml5bzjvh000kbhoxgwnqtvr1	cml5bzctn0005bhox5akhc730	Review of Microfluidic Pumps using Deep Learning	This study explores review of microfluidic pumps using deep learning. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5bzw7d002qbhoxlacfau8w	10.1234/jbme.v1i4.102	2022-09-15 18:30:00	2022-11-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5c079r004wbhox866buy06	cml5bzfh10008bhoxa2v8x6cg	cml5bzj0b000gbhoxz3u96ws3	cml5bza790002bhoxugynhlam	Characterization of Drug Delivery Systems for Low-Resource Settings	This study explores characterization of drug delivery systems for low-resource settings. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5c05is004mbhoxyn89e9k8	10.1234/jbme.v2i3.104	2023-06-15 18:30:00	2023-08-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5c07c8002m10ld0zqeo6ik	cml5bzfh10008bhoxa2v8x6cg	cml5bzj0b000gbhoxz3u96ws3	cml5bzbxq0004bhoxgl12mmzm	Comparative Study of Drug Delivery Systems using Deep Learning	This study explores comparative study of drug delivery systems using deep learning. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5bzw7d002qbhoxlacfau8w	10.1234/jbme.v1i4.103	2022-09-15 18:30:00	2022-11-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5c07st0050bhox2cxh1kuv	cml5bzfh10008bhoxa2v8x6cg	cml5bzjvh000kbhoxgwnqtvr1	cml5bzdpl0006bhox9b8qim3b	Novel Method for Prosthetic Limbs for Low-Resource Settings	This study explores novel method for prosthetic limbs for low-resource settings. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5c05is004mbhoxyn89e9k8	10.1234/jbme.v2i3.105	2023-06-15 18:30:00	2023-08-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5c086q002q10ldrf6q3p6n	cml5bzfh10008bhoxa2v8x6cg	cml5bzihi000ebhoxaoenuc80	cml5bzctn0005bhox5akhc730	Characterization of Neural Networks in Vitro	This study explores characterization of neural networks in vitro. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5bzw7d002qbhoxlacfau8w	10.1234/jbme.v1i4.105	2022-09-15 18:30:00	2022-11-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5c08bq0054bhoxvg0en7bf	cml5bzfh10008bhoxa2v8x6cg	cml5bzj0b000gbhoxz3u96ws3	cml5bzdpl0006bhox9b8qim3b	Novel Method for Gene Editing Tools in Vitro	This study explores novel method for gene editing tools in vitro. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5c05is004mbhoxyn89e9k8	10.1234/jbme.v2i3.106	2023-06-15 18:30:00	2023-08-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5c08p0002u10ldit8dstnj	cml5bzfh10008bhoxa2v8x6cg	cml5bzihi000ebhoxaoenuc80	cml5bzeli0007bhoxzq5d0j3o	Novel Method for Prosthetic Limbs using Deep Learning	This study explores novel method for prosthetic limbs using deep learning. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5bzw7d002qbhoxlacfau8w	10.1234/jbme.v1i4.106	2022-09-15 18:30:00	2022-11-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5c08uj0058bhoxof9pi4nx	cml5bzfh10008bhoxa2v8x6cg	cml5bzj0b000gbhoxz3u96ws3	cml5bza790002bhoxugynhlam	Analysis of Drug Delivery Systems via 3D Bioprinting	This study explores analysis of drug delivery systems via 3d bioprinting. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5c05is004mbhoxyn89e9k8	10.1234/jbme.v2i3.107	2023-06-15 18:30:00	2023-08-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5c09dh005cbhoxnymkajp4	cml5bzfh10008bhoxa2v8x6cg	cml5bzjvh000kbhoxgwnqtvr1	cml5bzdpl0006bhox9b8qim3b	Investigation into Tissue Scaffolds in Pediatric Patients	This study explores investigation into tissue scaffolds in pediatric patients. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5c05is004mbhoxyn89e9k8	10.1234/jbme.v2i3.108	2023-06-15 18:30:00	2023-08-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5c09je002y10ldu881qb84	cml5bzfh10008bhoxa2v8x6cg	cml5bzjct000ibhox0vftdjro	cml5bzeli0007bhoxzq5d0j3o	Comparative Study of Wearable Monitors with Nanoparticle Conjugates	This study explores comparative study of wearable monitors with nanoparticle conjugates. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5bzzir003ebhox3ffr81y1	10.1234/jbme.v2i1.101	2022-12-16 18:30:00	2023-02-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5c0a1q003210ldkufsjkvm	cml5bzfh10008bhoxa2v8x6cg	cml5bzjvh000kbhoxgwnqtvr1	cml5bzdpl0006bhox9b8qim3b	Characterization of Cardiac Valves using Deep Learning	This study explores characterization of cardiac valves using deep learning. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5bzzir003ebhox3ffr81y1	10.1234/jbme.v2i1.102	2022-12-16 18:30:00	2023-02-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5c0a8w005ibhox2xglf4mo	cml5bzfh10008bhoxa2v8x6cg	cml5bzihi000ebhoxaoenuc80	cml5bzdpl0006bhox9b8qim3b	Evaluating the Efficacy of Biosensors using Deep Learning	This study explores evaluating the efficacy of biosensors using deep learning. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5c09wd005gbhoxx1mgdbnh	10.1234/jbme.v2i4.101	2023-09-15 18:30:00	2023-11-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5c0aq2003610ldux5igwso	cml5bzfh10008bhoxa2v8x6cg	cml5bzj0b000gbhoxz3u96ws3	cml5bzctn0005bhox5akhc730	Review of Gene Editing Tools using Deep Learning	This study explores review of gene editing tools using deep learning. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5bzzir003ebhox3ffr81y1	10.1234/jbme.v2i1.104	2022-12-16 18:30:00	2023-02-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5c0arp005mbhox26ex7e7h	cml5bzfh10008bhoxa2v8x6cg	cml5bzjvh000kbhoxgwnqtvr1	cml5bzdpl0006bhox9b8qim3b	Comparative Study of Drug Delivery Systems under Flow Conditions	This study explores comparative study of drug delivery systems under flow conditions. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5c09wd005gbhoxx1mgdbnh	10.1234/jbme.v2i4.102	2023-09-15 18:30:00	2023-11-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5c0b8n003a10ld800o87v7	cml5bzfh10008bhoxa2v8x6cg	cml5bzjvh000kbhoxgwnqtvr1	cml5bzctn0005bhox5akhc730	Investigation into Wearable Monitors in Vivo	This study explores investigation into wearable monitors in vivo. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5bzzir003ebhox3ffr81y1	10.1234/jbme.v2i1.105	2022-12-16 18:30:00	2023-02-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5c0bam005qbhoxfojgd8yc	cml5bzfh10008bhoxa2v8x6cg	cml5bzjct000ibhox0vftdjro	cml5bzbxq0004bhoxgl12mmzm	Review of Wearable Monitors using CRISPR-Cas9	This study explores review of wearable monitors using crispr-cas9. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5c09wd005gbhoxx1mgdbnh	10.1234/jbme.v2i4.103	2023-09-15 18:30:00	2023-11-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5c0btn005ubhox26y7kqbk	cml5bzfh10008bhoxa2v8x6cg	cml5bzjct000ibhox0vftdjro	cml5bzctn0005bhox5akhc730	Optimizing Biosensors with Nanoparticle Conjugates	This study explores optimizing biosensors with nanoparticle conjugates. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5c09wd005gbhoxx1mgdbnh	10.1234/jbme.v2i4.104	2023-09-15 18:30:00	2023-11-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5c0bwx003e10ldipxk3ok7	cml5bzfh10008bhoxa2v8x6cg	cml5bzjvh000kbhoxgwnqtvr1	cml5bzdpl0006bhox9b8qim3b	Comparative Study of MRI Sequences under Flow Conditions	This study explores comparative study of mri sequences under flow conditions. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5c02jz0040bhoxpm7val0g	10.1234/jbme.v2i2.101	2023-03-15 18:30:00	2023-05-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5c0ccw005ybhoxv55h6pgn	cml5bzfh10008bhoxa2v8x6cg	cml5bzjvh000kbhoxgwnqtvr1	cml5bzctn0005bhox5akhc730	Review of Tissue Scaffolds via 3D Bioprinting	This study explores review of tissue scaffolds via 3d bioprinting. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5c09wd005gbhoxx1mgdbnh	10.1234/jbme.v2i4.105	2023-09-15 18:30:00	2023-11-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5c0cfb003i10ldjjinh2q2	cml5bzfh10008bhoxa2v8x6cg	cml5bzj0b000gbhoxz3u96ws3	cml5bzdpl0006bhox9b8qim3b	Review of Biosensors in Vivo	This study explores review of biosensors in vivo. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5c02jz0040bhoxpm7val0g	10.1234/jbme.v2i2.102	2023-03-15 18:30:00	2023-05-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5c0cxj003m10ldx8cou97c	cml5bzfh10008bhoxa2v8x6cg	cml5bzj0b000gbhoxz3u96ws3	cml5bzeli0007bhoxzq5d0j3o	Investigation into Cardiac Valves with Nanoparticle Conjugates	This study explores investigation into cardiac valves with nanoparticle conjugates. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5c02jz0040bhoxpm7val0g	10.1234/jbme.v2i2.103	2023-03-15 18:30:00	2023-05-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5c0dfw003q10ldhogqb9iy	cml5bzfh10008bhoxa2v8x6cg	cml5bzjvh000kbhoxgwnqtvr1	cml5bzdpl0006bhox9b8qim3b	Analysis of MRI Sequences using Deep Learning	This study explores analysis of mri sequences using deep learning. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5c02jz0040bhoxpm7val0g	10.1234/jbme.v2i2.104	2023-03-15 18:30:00	2023-05-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5c0dl80066bhoxdswl8gdg	cml5bzfh10008bhoxa2v8x6cg	cml5bzihi000ebhoxaoenuc80	cml5bza790002bhoxugynhlam	Novel Microfluidic Devices for Circulating Tumor Cell Detection	We present a novel microfluidic platform capable of high-throughput isolation of circulating tumor cells (CTCs) from whole blood...	en	PUBLISHED	cml5c0d8p0064bhoxog00lnjh	10.1234/jbme.v3i1.101	2023-12-16 18:30:00	2024-02-14 18:30:00	{microfluidics,cancer,"liquid biopsy"}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5c0dy4003u10ldbtb9mr70	cml5bzfh10008bhoxa2v8x6cg	cml5bzj0b000gbhoxz3u96ws3	cml5bzeli0007bhoxzq5d0j3o	Review of Prosthetic Limbs under Flow Conditions	This study explores review of prosthetic limbs under flow conditions. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5c02jz0040bhoxpm7val0g	10.1234/jbme.v2i2.105	2023-03-15 18:30:00	2023-05-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5c0e45006abhoxhhfvm9z3	cml5bzfh10008bhoxa2v8x6cg	cml5bzj0b000gbhoxz3u96ws3	cml5bzb2f0003bhoxuerszk31	Graphene-based Biosensors: A Comprehensive Review	Graphene has emerged as a revolutionary material in the field of biosensing...	en	PUBLISHED	cml5c0d8p0064bhoxog00lnjh	10.1234/jbme.v3i1.102	2023-12-16 18:30:00	2024-02-14 18:30:00	{graphene,biosensors,nanotechnology}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5c0egh003y10ldxwl37nad	cml5bzfh10008bhoxa2v8x6cg	cml5bzjct000ibhox0vftdjro	cml5bzctn0005bhox5akhc730	Characterization of Gene Editing Tools in Pediatric Patients	This study explores characterization of gene editing tools in pediatric patients. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5c02jz0040bhoxpm7val0g	10.1234/jbme.v2i2.106	2023-03-15 18:30:00	2023-05-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5c0emy006ebhoxx254is87	cml5bzfh10008bhoxa2v8x6cg	cml5bzihi000ebhoxaoenuc80	cml5bzbxq0004bhoxgl12mmzm	3D Bioprinting of Vascularized Tissue Constructs	The fabrication of thick, vascularized tissue constructs remains a major challenge...	en	PUBLISHED	cml5c0d8p0064bhoxog00lnjh	10.1234/jbme.v3i1.103	2023-12-16 18:30:00	2024-02-14 18:30:00	{"3D bioprinting","tissue engineering"}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5c0f50004210ldyro5nq8d	cml5bzfh10008bhoxa2v8x6cg	cml5bzihi000ebhoxaoenuc80	cml5bzeli0007bhoxzq5d0j3o	Review of Wearable Monitors via 3D Bioprinting	This study explores review of wearable monitors via 3d bioprinting. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5c05is004mbhoxyn89e9k8	10.1234/jbme.v2i3.101	2023-06-15 18:30:00	2023-08-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5c0f5q006ibhoxu6u5ejxq	cml5bzfh10008bhoxa2v8x6cg	cml5bzihi000ebhoxaoenuc80	cml5bzctn0005bhox5akhc730	Machine Learning Approaches for EEG Signal Classification	Electroencephalography (EEG) signals are complex and non-stationary...	en	PUBLISHED	cml5c0d8p0064bhoxog00lnjh	10.1234/jbme.v3i1.104	2023-12-16 18:30:00	2024-02-14 18:30:00	{"machine learning",EEG,BCI}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5c0fr2004610ldpey69f5y	cml5bzfh10008bhoxa2v8x6cg	cml5bzjct000ibhox0vftdjro	cml5bzb2f0003bhoxuerszk31	Analysis of Drug Delivery Systems in Pediatric Patients	This study explores analysis of drug delivery systems in pediatric patients. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5c05is004mbhoxyn89e9k8	10.1234/jbme.v2i3.102	2023-06-15 18:30:00	2023-08-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5c0g9b004a10ldof4nxbxl	cml5bzfh10008bhoxa2v8x6cg	cml5bzihi000ebhoxaoenuc80	cml5bzb2f0003bhoxuerszk31	Simulation of Wearable Monitors via 3D Bioprinting	This study explores simulation of wearable monitors via 3d bioprinting. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5c05is004mbhoxyn89e9k8	10.1234/jbme.v2i3.103	2023-06-15 18:30:00	2023-08-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5c0hyj004m10ldh3k1tzed	cml5bzfh10008bhoxa2v8x6cg	cml5bzjct000ibhox0vftdjro	cml5bzeli0007bhoxzq5d0j3o	Development of Tissue Scaffolds via 3D Bioprinting	This study explores development of tissue scaffolds via 3d bioprinting. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5c09wd005gbhoxx1mgdbnh	10.1234/jbme.v2i4.101	2023-09-15 18:30:00	2023-11-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5c0iz2004u10ldyqp78ufg	cml5bzfh10008bhoxa2v8x6cg	cml5bzjct000ibhox0vftdjro	cml5bzb2f0003bhoxuerszk31	Characterization of Gene Editing Tools using Deep Learning	This study explores characterization of gene editing tools using deep learning. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5c09wd005gbhoxx1mgdbnh	10.1234/jbme.v2i4.103	2023-09-15 18:30:00	2023-11-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5c0l6y005a10ld1ux8qdc4	cml5bzfh10008bhoxa2v8x6cg	cml5bzjct000ibhox0vftdjro	cml5bzb2f0003bhoxuerszk31	Novel Method for Wearable Monitors via 3D Bioprinting	This study explores novel method for wearable monitors via 3d bioprinting. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5c09wd005gbhoxx1mgdbnh	10.1234/jbme.v2i4.107	2023-09-15 18:30:00	2023-11-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5c0gro004e10ld2obaqs92	cml5bzfh10008bhoxa2v8x6cg	cml5bzihi000ebhoxaoenuc80	cml5bzb2f0003bhoxuerszk31	Investigation into MRI Sequences in Pediatric Patients	This study explores investigation into mri sequences in pediatric patients. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5c05is004mbhoxyn89e9k8	10.1234/jbme.v2i3.104	2023-06-15 18:30:00	2023-08-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5c0ha0004i10ld9inqrm4a	cml5bzfh10008bhoxa2v8x6cg	cml5bzjct000ibhox0vftdjro	cml5bzctn0005bhox5akhc730	Novel Method for Prosthetic Limbs with Nanoparticle Conjugates	This study explores novel method for prosthetic limbs with nanoparticle conjugates. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5c05is004mbhoxyn89e9k8	10.1234/jbme.v2i3.105	2023-06-15 18:30:00	2023-08-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5c0igs004q10ld0u4z7xee	cml5bzfh10008bhoxa2v8x6cg	cml5bzjvh000kbhoxgwnqtvr1	cml5bzdpl0006bhox9b8qim3b	Comparative Study of Gene Editing Tools in Vitro	This study explores comparative study of gene editing tools in vitro. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5c09wd005gbhoxx1mgdbnh	10.1234/jbme.v2i4.102	2023-09-15 18:30:00	2023-11-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5c0jhe004y10ld0gdtawbc	cml5bzfh10008bhoxa2v8x6cg	cml5bzihi000ebhoxaoenuc80	cml5bza790002bhoxugynhlam	Optimizing Wearable Monitors in Pediatric Patients	This study explores optimizing wearable monitors in pediatric patients. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5c09wd005gbhoxx1mgdbnh	10.1234/jbme.v2i4.104	2023-09-15 18:30:00	2023-11-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5c0k5s005210lda1cfolmy	cml5bzfh10008bhoxa2v8x6cg	cml5bzjvh000kbhoxgwnqtvr1	cml5bza790002bhoxugynhlam	Evaluating the Efficacy of Microfluidic Pumps via 3D Bioprinting	This study explores evaluating the efficacy of microfluidic pumps via 3d bioprinting. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5c09wd005gbhoxx1mgdbnh	10.1234/jbme.v2i4.105	2023-09-15 18:30:00	2023-11-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5c0ko4005610ld8h4ef7lx	cml5bzfh10008bhoxa2v8x6cg	cml5bzjct000ibhox0vftdjro	cml5bzctn0005bhox5akhc730	Characterization of MRI Sequences for Low-Resource Settings	This study explores characterization of mri sequences for low-resource settings. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5c09wd005gbhoxx1mgdbnh	10.1234/jbme.v2i4.106	2023-09-15 18:30:00	2023-11-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
cml5c0lpa005e10ld0zei2793	cml5bzfh10008bhoxa2v8x6cg	cml5bzjvh000kbhoxgwnqtvr1	cml5bzctn0005bhox5akhc730	Review of Microfluidic Pumps in Pediatric Patients	This study explores review of microfluidic pumps in pediatric patients. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.	en	PUBLISHED	cml5c09wd005gbhoxx1mgdbnh	10.1234/jbme.v2i4.108	2023-09-15 18:30:00	2023-11-14 18:30:00	{generated,dummy,archive}	PRODUCTION	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
\.


--
-- Data for Name: SubmissionFile; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public."SubmissionFile" (id, "submissionId", type, path, "fileStage", revision, "originalName", "isHtml", "mimeType", "createdAt", "order") FROM stdin;
cml5bzm5v000sbhox8k78q2p9	cml5bzlt8000qbhoxzp993hk8	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:07.507	0
cml5bzmv3000wbhoxapljpfc2	cml5bzmor000ubhox0hixcoyc	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:08.415	0
cml5bzne00010bhox3edcdj9k	cml5bzn7r000ybhoxniywt29m	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:09.097	0
cml5bznwx0014bhox5zbyktgr	cml5bznql0012bhox99jgdyps	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:09.778	0
cml5bzog50018bhoxuja7kz0f	cml5bzo9i0016bhoxznzgpxnh	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:10.469	0
cml5bzoz0001cbhox366081rq	cml5bzoso001abhoxxe9kmeq9	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:11.149	0
cml5bzphv001gbhoxwjm1t3er	cml5bzpbj001ebhox7zxnigev	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:11.827	0
cml5bzql4001mbhox63hsau1s	cml5bzqet001kbhoxvtyunvvj	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:13.241	0
cml5bzr42001qbhox1jyoudu1	cml5bzqxq001obhoxvzce5oc5	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:13.923	0
cml5bzrmv001ubhoxm2vvv3q3	cml5bzrgn001sbhox9gg2rzzb	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:14.6	0
cml5bzs5t001ybhoxw4toa8hz	cml5bzrzg001wbhox3y0vxfk4	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:15.281	0
cml5bzsom0022bhoxq6987t3y	cml5bzsid0020bhox9jrrpeyf	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:15.959	0
cml5bztk30028bhox3x7vklvs	cml5bztdr0026bhoxe1ijy0w2	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:17.092	0
cml5bzu33002cbhoxl6s3a8uo	cml5bztwo002abhoxt4cw2yo1	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:17.775	0
cml5bzum2002gbhoxr9jyb2pr	cml5bzufm002ebhoxy4kz1f4h	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:18.459	0
cml5bzv51002kbhox5qr6vflg	cml5bzuyn002ibhoxxxwskphq	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:19.141	0
cml5bzvu2002obhox4nbuy7ia	cml5bzvnq002mbhox09dpp6r1	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:20.042	0
cml5bzwqb002ubhoxp4e0k8ep	cml5bzwjy002sbhoxg0fz5djx	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:21.203	0
cml5bzwnh000g10ld7coho485	cml5bzwba000e10ld8q94xdkk	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:21.102	0
cml5bzx93002ybhoxpl76kvl1	cml5bzx2v002wbhox6bu5rtzz	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:21.88	0
cml5bzxbu000k10ldc1m0wvhn	cml5bzx5p000i10ldbr3n0pwb	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:21.978	0
cml5bzxrx0032bhoxa075gg4s	cml5bzxlo0030bhoxanbb4rw3	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:22.558	0
cml5bzxu5000o10ld3fth91rb	cml5bzxo2000m10ld637nl2dx	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:22.638	0
cml5bzyat0036bhoxehesqobu	cml5bzy4k0034bhoxl9mxil52	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:23.238	0
cml5bzyce000s10ldwwvytiwe	cml5bzy6a000q10ldwtt9u02m	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:23.295	0
cml5bzytn003abhoxq5xzmgdj	cml5bzynf0038bhox1g5t3zc4	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:23.916	0
cml5bzyun000w10ld6h7nnfp5	cml5bzyoi000u10ldssup0a7c	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:23.951	0
cml5bzzcv001010lduruajv9g	cml5bzz6q000y10ldfk2d2zpp	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:24.608	0
cml5bzzvc001410ldlfpe0hqe	cml5bzzp7001210ld3nm1kyvl	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:25.272	0
cml5c001q003ibhox7qb4ut7p	cml5bzzvg003gbhoxpqlc1smw	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:25.503	0
cml5c00jm001810ld33eqjhou	cml5c00dj001610ldxov5dws7	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:26.146	0
cml5c00mh003mbhoxtmse80ag	cml5c00g6003kbhoxu4lv23mp	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:26.249	0
cml5c0124001c10ldote39rob	cml5c00w0001a10ld2yin4o98	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:26.813	0
cml5c0158003qbhox83i1cyo0	cml5c00yy003obhoxubcl2zaz	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:26.925	0
cml5c01kf001g10ldsq423866	cml5c01ea001e10ld61qha8pl	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:27.471	0
cml5c01oa003ubhoxsj5h3doz	cml5c01hs003sbhox16tq6k0c	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:27.611	0
cml5c022o001k10ldi25vacsp	cml5c01wj001i10ld7cp063ku	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:28.128	0
cml5c027e003ybhoxbqsw0yt6	cml5c0212003wbhoxfbhp8s5z	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:28.298	0
cml5c02l5001o10ldar6vhfwi	cml5c02f0001m10ldssyjhgq8	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:28.794	0
cml5c032y0044bhoxgve5mt5i	cml5c02wl0042bhox8h9cq01c	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:29.435	0
cml5c039j001s10ld8e01ew10	cml5c033f001q10ldijiyx19t	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:29.671	0
cml5c03lq0048bhoxk9eaum7z	cml5c03fi0046bhoxs225ft1l	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:30.11	0
cml5c03rs001w10ld5yqv9hcu	cml5c03lo001u10ld7f7pm3n5	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:30.328	0
cml5c044k004cbhoxj5vd4nki	cml5c03yb004abhoxhyqjubb7	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:30.789	0
cml5c04a0002010ldjepr45l1	cml5c043w001y10ldqot02yme	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:30.984	0
cml5c04nh004gbhoxt8g2nmje	cml5c04h5004ebhoxjbeqxx8t	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:31.47	0
cml5c04se002410ldodmj2i4z	cml5c04m9002210ldgjpf7dn3	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:31.646	0
cml5c056d004kbhox04abbq8e	cml5c0502004ibhox9g4eapwz	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:32.149	0
cml5c05at002810ld05i5oebh	cml5c054o002610lddme29iy3	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:32.309	0
cml5c05t5002c10ld0t0k0348	cml5c05mz002a10lddtj3cn32	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:32.969	0
cml5c067w004qbhoxmooj2gj5	cml5c061i004obhox6ehyagbb	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:33.501	0
cml5c06hn002g10ldqzucl25s	cml5c06bj002e10ldvtxubzez	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:33.851	0
cml5c06qv004ubhoxgz0jaayx	cml5c06kj004sbhox27nqey1e	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:34.184	0
cml5c06zx002k10ld782foqd3	cml5c06ts002i10ldhr1byrm3	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:34.509	0
cml5c07g0004ybhoxvlv52oty	cml5c079r004wbhox866buy06	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:35.089	0
cml5c07ie002o10ldynvbydyt	cml5c07c8002m10ld0zqeo6ik	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:35.174	0
cml5c07z50052bhox7kzlo9s2	cml5c07st0050bhox2cxh1kuv	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:35.777	0
cml5c08cv002s10ldjuwj4srq	cml5c086q002q10ldrf6q3p6n	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:36.271	0
cml5c08hz0056bhox4c960uw0	cml5c08bq0054bhoxvg0en7bf	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:36.455	0
cml5c08v3002w10lddh0rz050	cml5c08p0002u10ldit8dstnj	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:36.928	0
cml5c090v005abhox73bfp5sh	cml5c08uj0058bhoxof9pi4nx	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:37.136	0
cml5c09ju005ebhoxifc3ehvj	cml5c09dh005cbhoxnymkajp4	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:37.818	0
cml5c09pi003010ldjhlrkrak	cml5c09je002y10ldu881qb84	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:38.022	0
cml5c0a7v003410ld3qxq5i6l	cml5c0a1q003210ldkufsjkvm	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:38.683	0
cml5c0af5005kbhoxnkc11pqr	cml5c0a8w005ibhox2xglf4mo	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:38.945	0
cml5c0awd003810ld7aesj6ie	cml5c0aq2003610ldux5igwso	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:39.566	0
cml5c0ay1005obhoxg4zqyozc	cml5c0arp005mbhox26ex7e7h	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:39.626	0
cml5c0beq003c10ldnimsro3u	cml5c0b8n003a10ld800o87v7	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:40.226	0
cml5c0bgy005sbhoxufhu68ww	cml5c0bam005qbhoxfojgd8yc	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:40.306	0
cml5c0c00005wbhoxd3a9qt18	cml5c0btn005ubhox26y7kqbk	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:40.992	0
cml5c0c33003g10ldjoszo2sp	cml5c0bwx003e10ldipxk3ok7	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:41.103	0
cml5c0cj50060bhoxyt0vkljn	cml5c0ccw005ybhoxv55h6pgn	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:41.681	0
cml5c0cle003k10ld4eeneuf6	cml5c0cfb003i10ldjjinh2q2	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:41.762	0
cml5c0d3n003o10ldrns2me5m	cml5c0cxj003m10ldx8cou97c	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:42.419	0
cml5c0dm0003s10ldhrw29ahn	cml5c0dfw003q10ldhogqb9iy	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:43.081	0
cml5c0drk0068bhoxkekrtxu2	cml5c0dl80066bhoxdswl8gdg	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:43.28	0
cml5c0e48003w10lddrc4a1pr	cml5c0dy4003u10ldbtb9mr70	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:43.737	0
cml5c0ead006cbhoxle8gg7d8	cml5c0e45006abhoxhhfvm9z3	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:43.957	0
cml5c0emm004010ldw3gqigz8	cml5c0egh003y10ldxwl37nad	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:44.398	0
cml5c0et5006gbhoxs3sr891c	cml5c0emy006ebhoxx254is87	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:44.634	0
cml5c0fej004410ld3ctht000	cml5c0f50004210ldyro5nq8d	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:45.403	0
cml5c0fer006kbhoxkx175fdw	cml5c0f5q006ibhoxu6u5ejxq	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:45.411	0
cml5c0fx6004810ldmqc81da4	cml5c0fr2004610ldpey69f5y	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:46.074	0
cml5c0gfj004c10ldigntm9d8	cml5c0g9b004a10ldof4nxbxl	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:46.735	0
cml5c0gxs004g10ldr0h4ng3a	cml5c0gro004e10ld2obaqs92	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:47.392	0
cml5c0hg5004k10ldjbzgoj9j	cml5c0ha0004i10ld9inqrm4a	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:48.054	0
cml5c0i4n004o10ldcsfcbf3n	cml5c0hyj004m10ldh3k1tzed	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:48.936	0
cml5c0imw004s10ld9wvb0uto	cml5c0igs004q10ld0u4z7xee	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:49.593	0
cml5c0j57004w10ld5m0ciyzz	cml5c0iz2004u10ldyqp78ufg	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:50.251	0
cml5c0jnl005010ld7omcdnd1	cml5c0jhe004y10ld0gdtawbc	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:50.913	0
cml5c0kbw005410ld40vbqwk8	cml5c0k5s005210lda1cfolmy	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:51.788	0
cml5c0kum005810ld1xh8o9ba	cml5c0ko4005610ld8h4ef7lx	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:52.462	0
cml5c0ld5005c10ldbt53ab1q	cml5c0l6y005a10ld1ux8qdc4	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:53.13	0
cml5c0lvf005g10ld4473ha3z	cml5c0lpa005e10ld0zei2793	MANUSCRIPT	dummy-article.pdf	GALLEY	1	article.pdf	f	application/pdf	2026-02-02 15:35:53.787	0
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
\.


--
-- Data for Name: User; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public."User" (id, email, "passwordHash", "fullName", affiliation, country, "isSiteAdmin", "twoFactorBackupCodes", "twoFactorEnabled", "twoFactorSecret", "isSuperUser") FROM stdin;
cml5bz9bq0001bhoxahjid1yc	editor@jbme.org	$2b$10$4.SeLar8cgH1nTt94.Q8PuZopPqnVoO7rREn7lK4W3tboOlUOEb1m	Prof. Sarah Editor	University of Medical Sciences	GB	f	\N	f	\N	f
cml5bza790002bhoxugynhlam	j.doe@university.edu	$2b$10$4.SeLar8cgH1nTt94.Q8PuZopPqnVoO7rREn7lK4W3tboOlUOEb1m	John Doe	Tech Institute, Dept. of Bioengineering	US	f	\N	f	\N	f
cml5bzb2f0003bhoxuerszk31	m.chen@research.org	$2b$10$4.SeLar8cgH1nTt94.Q8PuZopPqnVoO7rREn7lK4W3tboOlUOEb1m	Mei Chen	Institute of Molecular Biology	US	f	\N	f	\N	f
cml5bzbxq0004bhoxgl12mmzm	a.smith@hospital.org	$2b$10$4.SeLar8cgH1nTt94.Q8PuZopPqnVoO7rREn7lK4W3tboOlUOEb1m	Alice Smith	General Hospital, Clinical Research Unit	US	f	\N	f	\N	f
cml5bzctn0005bhox5akhc730	r.gupta@tech.in	$2b$10$4.SeLar8cgH1nTt94.Q8PuZopPqnVoO7rREn7lK4W3tboOlUOEb1m	Rahul Gupta	Indian Institute of Technology	US	f	\N	f	\N	f
cml5bzdpl0006bhox9b8qim3b	k.tanaka@tokyo.ac.jp	$2b$10$4.SeLar8cgH1nTt94.Q8PuZopPqnVoO7rREn7lK4W3tboOlUOEb1m	Kenji Tanaka	University of Tokyo	US	f	\N	f	\N	f
cml5bzeli0007bhoxzq5d0j3o	s.kim@kaist.ac.kr	$2b$10$4.SeLar8cgH1nTt94.Q8PuZopPqnVoO7rREn7lK4W3tboOlUOEb1m	Soo-Jin Kim	KAIST	US	f	\N	f	\N	f
cml5c6m7t0000s0cwaav2isyd	tech-support@sciforce.org	$2b$10$uUMdBXOd0dSQ.McCWdkmzuEA/XffiAMFJtU.BT.iAW9JPJo54ZU56	Technical Support Node	SciForce Core Tech Team	US	t	\N	f	\N	t
cml5bz7x20000bhoxlqtalbti	admin@jbme.org	$2b$10$4.SeLar8cgH1nTt94.Q8PuZopPqnVoO7rREn7lK4W3tboOlUOEb1m	Dr. Admin User	JBME Editorial Office	US	t	\N	f	\N	f
\.


--
-- Data for Name: UserJournalRole; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public."UserJournalRole" (id, "userId", "journalId", role) FROM stdin;
cml5bzfu6000abhoxl7k18ddq	cml5bz7x20000bhoxlqtalbti	cml5bzfh10008bhoxa2v8x6cg	ADMIN
cml5bzh8m000cbhoxdmvv26ok	cml5bz9bq0001bhoxahjid1yc	cml5bzfh10008bhoxa2v8x6cg	EDITOR
\.


--
-- Data for Name: Volume; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public."Volume" (id, "journalId", number, year, title) FROM stdin;
cml5bzkeq000mbhoxnbm9gyi7	cml5bzfh10008bhoxa2v8x6cg	1	2022	\N
cml5bzz67003cbhoxlldpo8cx	cml5bzfh10008bhoxa2v8x6cg	2	2023	\N
cml5c0cvq0062bhoxry0v18gu	cml5bzfh10008bhoxa2v8x6cg	3	2024	\N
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
91d71bcd-fe56-45de-b736-76b07cd5d092	155c2f81e89fac35b5f57a5799e5e720fa011b25f452655c4342ebf1528aea60	2026-02-02 15:33:56.997407+00	20260131090538_add_publication_fields	\N	\N	2026-02-02 15:33:55.92351+00	1
ab09b3e2-0f47-4c86-aa79-1aed619144e8	efb961ed6c5273eedce6d7fbad6a6d6a563ef77435547fe88a30e00268d482ec	2026-02-02 15:33:17.604897+00	20260130062517_init	\N	\N	2026-02-02 15:33:16.448165+00	1
b0df9eb9-f1c5-4d1b-b4c2-2001e0840bc4	dc35da1f3faa2bcfb0f7009073b2588b74d22112e1fbaf921f2e3530a8bb620c	2026-02-02 15:33:37.332915+00	20260130143845_add_html_galley_and_orcid	\N	\N	2026-02-02 15:33:36.255311+00	1
02bdcc01-462b-49af-a15c-3204a9e86a4f	ec89be29286ca82d3337effb7f5a38ad2ae324c9153e00ad0264a1d0dfe209b1	2026-02-02 15:33:19.136251+00	20260130065810_add_logging_and_history	\N	\N	2026-02-02 15:33:18.039019+00	1
0fb8c508-a2b5-4c71-b343-dc51893889d6	80738a7d449c308d48a7446bbbf5d335beb150d498545f2f92829fabb1380033	2026-02-02 15:33:20.666808+00	20260130105713_ojs_schema_alignment	\N	\N	2026-02-02 15:33:19.565661+00	1
129f86fa-07c0-4e76-a1a8-46d56898bf46	b8d9e4d24efcbb5e95b3e43bf74254cdc70748dd3109ada37acaff9227e90691	2026-02-02 15:33:49.431926+00	20260130224136_add_2fa	\N	\N	2026-02-02 15:33:48.351389+00	1
a4261953-4f3e-4fc8-b8d9-eeda2a5c98ac	d7b44447d1e938819fbc315563101dd8349cc7bdb2db45a863a7cf21b638bcdf	2026-02-02 15:33:22.191248+00	20260130122317_master_parity_schema_fixed	\N	\N	2026-02-02 15:33:21.097253+00	1
e8a3a03f-7adb-401f-8b3b-6a7c9ef3a07f	5e730729bb7f7493be09cce3c6671ac39774ff76170cc00a63d82256a86e6e2e	2026-02-02 15:33:38.84827+00	20260130170729_add_website_customization	\N	\N	2026-02-02 15:33:37.762733+00	1
780026df-bae8-4d0b-84d3-be1778423a87	6c49681ad557e3a4e22fdd460ee8e5af63c456cc8b62b51d2d6881c484ec9d15	2026-02-02 15:33:23.718804+00	20260130123518_add_galley_stage_original_name	\N	\N	2026-02-02 15:33:22.620417+00	1
aaee63d1-e00f-4124-8173-e2dad5d02aab	aebc61036be03046a11a53978472c7076ec52ada1e85784e6bf36cbfc0ae16bf	2026-02-02 15:33:25.225769+00	20260130131758_add_announcement_fields	\N	\N	2026-02-02 15:33:24.148301+00	1
9a4adadb-77ba-4963-b606-5ee8c46c10f3	a4982edeb3fa846d5582f396b0653c96dfc0642a05f4696d559a609cfbcd89d3	2026-02-02 15:33:26.737667+00	20260130132638_add_masthead_fields	\N	\N	2026-02-02 15:33:25.655663+00	1
8a4f4cd3-78a9-4206-b214-2a9a5854f0e4	2a87772380a8b98e78fb2744d9763d1f000d6f8b8cf84f0a67a5de2d8f06662f	2026-02-02 15:33:40.355999+00	20260130173253_add_theme_and_social_fields	\N	\N	2026-02-02 15:33:39.27779+00	1
47770ace-3631-4fdb-8d9f-a6b01b802b08	62de2e7f6c0108181e821d09de9133a3bcb6888bf9763cd781906de8efad684c	2026-02-02 15:33:28.244957+00	20260130133008_add_contact_fields	\N	\N	2026-02-02 15:33:27.167687+00	1
967b9140-2746-4b35-976e-5b3530cc5b75	55b127163d2538f0cb08a7841136b2e68301f5b9af918dce9b13e2ab42c71512	2026-02-02 15:33:29.768885+00	20260130133438_add_categories_module_retry	\N	\N	2026-02-02 15:33:28.674488+00	1
2c464132-9ce5-4602-a4f9-18616c124999	ff24b007fbe6bb61289376ca8205539c925a7def2007ea979e7b3491ffd69e19	2026-02-02 15:33:31.29199+00	20260130134320_fix_payment_relation	\N	\N	2026-02-02 15:33:30.198397+00	1
8d871a6c-dc42-4c12-b726-3f46ca31f8e2	0a1aeea95ff4fea3d2a673c9d17613bf81135a738649a5ba77b554c672c74a77	2026-02-02 15:33:41.858939+00	20260130173649_add_static_page_seo_fields	\N	\N	2026-02-02 15:33:40.785654+00	1
e31d819b-7f73-4d53-89a8-387f390e6880	1aee31c61ed403bb28f34b56d42141da9f40f1b1c7f0c2c9f7fc9929da67131f	2026-02-02 15:33:32.811434+00	20260130135500_add_usage_stats_and_fix_xml_actions_retry	\N	\N	2026-02-02 15:33:31.721834+00	1
ada1d6c7-9775-4d40-bcb3-4a70d6b53260	2a12f9355bdac3a9e30c75a432a42eda5f7c7f3ac066b00c737eec53b7b743ca	2026-02-02 15:33:34.322735+00	20260130135824_add_static_pages	\N	\N	2026-02-02 15:33:33.241531+00	1
9eee7320-a749-4558-8cc2-bfc93b39c4c6	10568c2ddc34a168c4086708886d8628b62ecf3ef39f74d9c21aa38b9e7697a2	2026-02-02 15:33:50.935671+00	20260131072726_add_extended_roles	\N	\N	2026-02-02 15:33:49.861796+00	1
5cc38bf6-116d-41b6-bb46-1dbdc25faed2	3637b8876ffae3fff1e6c00dd05bd261f6dab65175ac910d699454872a1d5f5f	2026-02-02 15:33:35.825753+00	20260130140302_update_payment_model	\N	\N	2026-02-02 15:33:34.752254+00	1
42e8e74f-52fd-4029-a958-f0026178ef5a	8696713fbcd622ac9ea4bc54cd612946ab5f8b14257110dea52198e400266fcc	2026-02-02 15:33:43.366113+00	20260130174413_add_static_page_header_fields	\N	\N	2026-02-02 15:33:42.288379+00	1
b40da1c5-d5a3-4c40-8d7d-d108558cd40f	cff096d7314c6a9092a72624d6f5d73550d8e08900e6a6fe87d7f0630600b9f2	2026-02-02 15:33:44.869427+00	20260130193817_add_article_meta	\N	\N	2026-02-02 15:33:43.795849+00	1
56a7efe4-5dd5-41cf-8cc0-df0da1555c66	c55e96c01e65ef926d5d216c4e06fb39b925fdd81f114ce91c7a649a377f6871	2026-02-02 15:33:46.405612+00	20260130200725_add_site_admin	\N	\N	2026-02-02 15:33:45.299259+00	1
f3f6ca6e-1a70-4df4-8d3f-fbb982c3c888	826d4538b4186f76697a524274dacde582ec68ae20f66cb17f48258d65330c87	2026-02-02 15:33:52.449938+00	20260131080710_add_category_editor_join_table	\N	\N	2026-02-02 15:33:51.364657+00	1
49852066-94fc-4a9e-a82f-05784c180c52	7a79948968e1b7782eb535605f05463ab0e2bb5c3cec9b2da765fec2d0032e01	2026-02-02 15:33:47.920841+00	20260130203030_add_site_settings	\N	\N	2026-02-02 15:33:46.835588+00	1
db098104-e3fc-48e6-86c4-fc1f81df442f	611a23aa6c60dc7a48e7eb56007422f22c19819b5ff60c5d53912f4a16de0a21	2026-02-02 15:33:58.507934+00	20260131091357_add_publication_metadata_fields	\N	\N	2026-02-02 15:33:57.426695+00	1
7be746ef-7e3d-467d-a378-4e56e9cd4d13	2f60251582d049e58b50edf901f668e8c6631c8c397b9d94a28fdd342e344ac7	2026-02-02 15:33:53.965586+00	20260131082208_add_issue_galley	\N	\N	2026-02-02 15:33:52.882122+00	1
f5ab8115-6491-48cd-b657-5e47a6f19e5c	ca4cf62a46020d4c1eef392b6190bff584ef9710534530a028f497267a9a1ea5	2026-02-02 15:33:55.493633+00	20260131083753_add_discussions	\N	\N	2026-02-02 15:33:54.395575+00	1
fd83828f-5969-4288-85ac-a3028f06b9a1	4e2133129dd5ea3812c53e307b4731d850ae4630f2f7c1bf262dcdd08131d359	2026-02-02 15:34:03.053918+00	20260131190454_add_information_blurbs	\N	\N	2026-02-02 15:34:01.968212+00	1
a917e42d-197f-47dc-9fb1-e61ac4325999	d2763a89fec649a5a58f990d94b3482d59b416e9ce1288fa854be60da63afccd	2026-02-02 15:34:00.010513+00	20260131091517_add_copyright_fields	\N	\N	2026-02-02 15:33:58.937982+00	1
7da67b66-9d66-4194-ad03-081a22b35746	88e1001886e45c2ad53b8a88d5d2daaa5380dc1bc1e8b7477e8a11dfa1d9ba66	2026-02-02 15:34:06.063951+00	20260201130353_init_schema_v2	\N	\N	2026-02-02 15:34:04.990892+00	1
f4b6d351-ba36-481e-a6de-618e00b9b852	1c0f183b165e499f7b343db4227de62016b83dc00910629e30aa2fc302ee53a4	2026-02-02 15:34:01.538648+00	20260131184342_sync_schema	\N	\N	2026-02-02 15:34:00.440542+00	1
186b173e-dd45-4042-a883-c6abb8ae1c29	56f055424c400b7492f2e4e1b74e9efc3669d6ef699cceb8a0d501cf47a04005	2026-02-02 15:34:04.560957+00	20260131192023_site_admin_navigation_pages	\N	\N	2026-02-02 15:34:03.483805+00	1
fbbb9579-027e-4526-8155-c8887dea57b4	1be1f5e99bd5adb22d87b756ceaa15bec17dc319b099a8aa0e1820e385f9e85f	2026-02-02 15:34:40.871689+00	20260202153438_add_superuser_flag	\N	\N	2026-02-02 15:34:39.680316+00	1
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

\unrestrict 29eVlr5ujlp8BYGarzEbKehORA1j7B5TI0BIpZgdf2fnnzmP39xg78CLsG8Uxkk

