# Open Journal Systems Platform - Implementation Summary

## 📋 Overview

This document provides a comprehensive overview of the OJS-like platform implementation with multi-tenant subdomain support, unified design system, and full SEO optimization.

---

## 🏗️ Architecture

### Multi-Tenancy Model

- **Parent Site**: `platform.com` - Lists all journals, no dashboard UI exposed
- **Journal Subdomains**: `jbme.platform.com` - Each journal runs independently
- **Shared Design System**: All public pages use identical UI components

### Routing Strategy

```
middleware.ts
  ↓
  Detects subdomain → Sets x-journal-subdomain header
  ↓
  Rewrites to /[subdomain]/* routes
  ↓
  Journal-specific content rendered
```

---

## 🎨 Shared UI Components

### Location: `src/components/public-site/`

#### 1. **PublicNavbar**

- Props: `title`, `logoUrl`, `primaryColor`, `menuItems`, `user`, `dashboardUrl`
- Features:
  - Dynamic logo or fallback initial
  - Configurable menu items
  - Auth-aware (Login/Register vs Dashboard)
  - Context-aware dashboard URL (`/site-admin` vs `/dashboard`)

#### 2. **PublicHero**

- Props: `title`, `description`, `show`, `primaryColor`
- Features:
  - Conditional rendering
  - Dynamic theming
  - Gradient background with primary color

#### 3. **PublicFooter**

- Props: `siteTitle`, `content`, `links`
- Features:
  - Dynamic content (HTML supported)
  - Configurable footer links
  - Copyright year auto-update

#### 4. **JournalCard** (Client Component)

- Props: `journal`, `primaryColor`, `rootDomain`
- Features:
  - Hover effects with dynamic colors
  - Logo/cover placeholder
  - Responsive grid layout

---

## 📄 Page Implementations

### Parent Site (`src/app/page.tsx`)

**Route**: `/` (root domain only)

**Features**:

- Lists all journals with search
- Uses `SiteSetting` model for configuration
- Dashboard link → `/site-admin`
- SEO optimized landing page

**Data Fetching**:

```typescript
const [journals, settings, user] = await Promise.all([
  getAllJournals(),
  getSiteSettings(),
  getCurrentUser(),
]);
```

---

### Journal Homepage (`src/app/[subdomain]/page.tsx`)

**Route**: `/` (on subdomain)

**Features**:

- Current issue display
- Announcements (latest 3)
- Sidebar widgets
- Dashboard link → `/dashboard`

**Data Fetching**:

```typescript
const currentIssue = await prisma.issue.findFirst({
  where: { journalId, isPublished: true },
  include: { articles, volume },
  orderBy: { datePublished: "desc" },
});
```

---

### Archive Page (`src/app/[subdomain]/issue/archive/page.tsx`)

**Route**: `/issue/archive`

**Features**:

- Grid layout (2-5 columns responsive)
- Cover images with fallback
- Article count per issue
- SEO metadata

**UI**:

- Issue cards with hover effects
- Volume/Issue/Year display
- Click → Issue detail page

---

### Issue Detail Page (`src/app/[subdomain]/issue/[id]/page.tsx`)

**Route**: `/issue/[id]`

**Features**:

- Sidebar with cover image
- Issue information panel
- Table of contents
- Article sections
- PDF download links

**Layout**:

```
[Cover Image]     [Issue Title]
[Issue Info]      [Table of Contents]
                  - Section 1
                    - Article 1
                    - Article 2
                  - Section 2
                    - Article 3
```

---

### Article Page (`src/app/[subdomain]/article/[id]/page.tsx`)

**Route**: `/article/[id]`

**Features**:

- Full article metadata
- Abstract, Keywords, References
- Jump navigation (sticky sidebar)
- Citation export (APA, MLA, Chicago, BibTeX)
- PDF download
- DOI link
- Article details panel

**SEO**:

- Google Scholar metadata
- Dublin Core metadata
- OpenGraph tags
- Structured data

---

### Custom Pages (`src/app/[subdomain]/[slug]/page.tsx`)

**Route**: `/[slug]` (e.g., `/about`, `/aims-and-scope`)

**Features**:

- Rich text content (HTML)
- Optional custom hero background
- Related pages sidebar
- Submission CTA
- Full SEO control (meta description, keywords, noindex)

**Database**: `StaticPage` model

```prisma
model StaticPage {
  path            String   // URL slug
  title           String
  content         String   @db.Text
  metaDescription String?
  keywords        String?
  isNoIndex       Boolean
  showInSitemap   Boolean
  headerImage     String?
  showHeaderImage Boolean
}
```

---

### Announcements Page (`src/app/[subdomain]/announcements/page.tsx`)

**Route**: `/announcements`

**Features**:

- Chronological list
- Date display with icon
- Anchor links (for deep linking)
- Empty state

---

## 🔍 SEO Implementation

### Metadata Generation

All pages implement `generateMetadata()`:

```typescript
export async function generateMetadata({ params }): Promise<Metadata> {
  return {
    title: "...",
    description: "...",
    keywords: "...",
    alternates: { canonical: "..." },
    openGraph: { ... },
    twitter: { ... },
    other: { /* Google Scholar, Dublin Core */ }
  };
}
```

### SEO Utilities (`src/lib/seo-utils.ts`)

- `getSiteIndexSEO()` - Parent site
- `getJournalHomeSEO()` - Journal homepage
- `getIssueSEO()` - Issue pages
- `getArticleSEO()` - Article pages

### Google Scholar Support (`src/lib/google-scholar.ts`)

- `generateArticleScholarMetadata()`
- `generateScholarMetaTags()`

### Dublin Core Support (`src/lib/dublin-core.ts`)

- `generateArticleDublinCore()`

### Sitemaps

- **Parent**: `src/app/sitemap.ts`
- **Journal**: `src/app/[subdomain]/sitemap.xml/route.ts`

---

## 🗄️ Database Models

### Key Models

#### Journal

```prisma
model Journal {
  name           String
  subdomain      String   @unique
  description    String?
  logoUrl        String?
  faviconUrl     String?
  primaryColor   String?  @default("#007ab2")
  footerContent  String?

  // Relations
  volumes        Volume[]
  issues         Issue[]
  submissions    Submission[]
  staticPages    StaticPage[]
  navigationMenus NavigationMenuItem[]
}
```

#### StaticPage

```prisma
model StaticPage {
  path            String
  title           String
  content         String   @db.Text
  metaDescription String?
  keywords        String?
  headerImage     String?
  showHeaderImage Boolean

  @@unique([journalId, path])
}
```

#### NavigationMenuItem

```prisma
model NavigationMenuItem {
  label     String
  url       String?
  pageId    String?  // Links to StaticPage
  parentId  String?  // For dropdowns
  order     Int
  type      String   // PRIMARY, FOOTER

  page      StaticPage?
  parent    NavigationMenuItem?
  children  NavigationMenuItem[]
}
```

#### SiteSetting

```prisma
model SiteSetting {
  key   String @id
  value String @db.Text
  type  String?
}
```

Stored as JSON:

```json
{
  "siteTitle": "SciForce OJS",
  "primaryColor": "#007ab2",
  "heroTitle": "...",
  "heroDescription": "...",
  "showHeroSection": true,
  "navigationItems": [...],
  "footerLinks": [...]
}
```

---

## 🎯 Dynamic Configuration

### What's Configurable?

#### Site-Wide (Parent Domain)

- Site title
- Hero section (title, description, visibility)
- Primary color
- Navigation menu items
- Footer content and links

#### Journal-Specific

- Journal name
- Logo upload
- Favicon upload _(TODO)_
- Primary color
- Hero background image _(TODO)_
- Footer content
- Navigation menus (with dropdowns)
- Custom pages (unlimited)

### Admin Interfaces

#### Site Admin (`/site-admin`)

- Manage all journals
- Site settings editor
- User management

#### Journal Manager (`/dashboard`)

- Journal settings
- Custom pages editor
- Navigation menu builder
- Issue/article management

---

## 🚀 Remaining Tasks

### High Priority

1. **Favicon Upload**
   - Add to Journal settings
   - Implement in `layout.tsx`

2. **Hero Background Images**
   - ✅ Implemented `heroBackgroundUrl` in Journal model
   - ✅ Updated `PublicHero` and page components
   - ✅ Type-safe integration with Prisma Client

3. **Navigation Menu Builder**
   - ✅ Admin UI to add/reorder/delete menu items
   - ✅ Full Dropdown support for system and custom items
   - ✅ Prevent deletion of system routes
   - ✅ Integrated with Static Pages for easy linking

4. **XML Sitemaps**
   - ✅ Parent sitemap includes all journals
   - ✅ Journal sitemaps include all pages (articles, issues, static pages)
   - ✅ Corrected custom page pathing
   - ✅ Dynamic baseUrl based on environment

5. **Image Optimization**
   - ✅ Replaced `<img>` with Next.js `<Image>` in `PublicNavbar`
   - ✅ Added image optimization for covers/logos/hero backgrounds
   - ✅ Configured remote patterns in `next.config.ts`

### Medium Priority

6. **Search Functionality**
   - ✅ Implemented journal search on parent site
   - ✅ Article search within journals with type safety
   - ✅ Advanced filtering by author and date
   - ✅ Branded search results with Navbar and Footer
7. **User Management**
   - ✅ User roles (Admin, Editor, Reviewer, Author, Reader)
   - ✅ Granular sidebar permissions and server action guards
   - ✅ User invitation system (Email-based enrollment & account creation)
     - Note: Includes "Quick Invite" feature for existing users.
8. **RSS Feeds**
   - ✅ Per-journal RSS feeds
   - ✅ Latest published articles feed
   - ✅ XML escaping and standard compliance

9. **OAI-PMH**
   - ✅ Metadata harvesting endpoint at `/oai`
   - ✅ Dublin Core (oai_dc) export
   - ✅ Date filtering (`from`, `until`)
   - ✅ Set filtering (`issue:ID`)
   - ✅ `ListSets` verb implementation
   - ✅ `GetRecord` and `ListRecords` verbs supported

10. **Analytics**
    - ✅ Usage statistics (Article Views, Issue Views, Page Views)
    - ✅ Download tracking (Galley/PDF views)
    - ✅ Reporting Dashboard for Editors (Visual Charts & Tables)
    - 🚧 Geographic data (Basic IP logging implemented)

### Low Priority

10. **Multi-language Support**
    - Language selector
    - Translated content

11. **Advanced Theming**
    - Custom CSS upload
    - Font selection

12. **Social Sharing**
    - ✅ Share buttons on articles (Twitter, LinkedIn, Facebook, Email)
    - ✅ Copy Link functionality
    - ✅ Brand-matched styling

---

## 🐛 Known Issues

### TypeScript Lints

- **File**: `src/app/page.tsx`
- **Lines**: 114-115
- **Issue**: `any` type used for `navigationMenus`
- **Fix**: Create proper type interface

### Performance

- Consider lazy loading for journal list on parent site
- Implement pagination for archives with many issues

---

## 📦 Dependencies

### Core

- Next.js 14+
- React 18+
- Prisma (PostgreSQL)
- TypeScript

### UI

- Tailwind CSS
- Lucide React (icons)
- clsx (conditional classes)

### Utilities

- date-fns (date formatting)
- next-auth (authentication)

---

## 🔐 Security Considerations

1. **Data Isolation**: Middleware ensures subdomain-based journal context
2. **Auth Guards**: Dashboard routes protected by role-based access
3. **Input Sanitization**: Custom page content should be sanitized (TODO)
4. **CORS**: Configured for subdomain support

---

## 📱 Responsive Design

All pages are fully responsive:

- **Mobile**: Single column, stacked layout
- **Tablet**: 2-column grids
- **Desktop**: Full multi-column layouts
- **Large Desktop**: Max-width containers (1200px)

---

## 🎨 Design System

### Colors

- **Primary**: Configurable per journal (default: `#007ab2`)
- **Text**: `#333` (dark slate)
- **Background**: `#fff` (white)
- **Borders**: `#ddd`, `#e5e7eb` (slate-200)

### Typography

- **Headings**: `font-serif` (Georgia fallback)
- **Body**: `font-sans` (Inter, system fonts)
- **Sizes**: Tailwind scale (text-sm to text-4xl)

### Spacing

- **Sections**: `py-8` to `py-16`
- **Cards**: `p-4` to `p-8`
- **Gaps**: `gap-4` to `gap-12`

### Components

- **Borders**: `border-slate-200`, `rounded-sm`
- **Shadows**: `shadow-sm` to `shadow-md`
- **Transitions**: `transition-colors`, `transition-opacity`

---

## 📚 File Structure

```
src/
├── app/
│   ├── page.tsx                    # Parent site (journal list)
│   ├── [subdomain]/
│   │   ├── page.tsx                # Journal homepage
│   │   ├── [slug]/page.tsx         # Custom pages
│   │   ├── announcements/page.tsx
│   │   ├── article/[id]/page.tsx
│   │   ├── issue/
│   │   │   ├── archive/page.tsx
│   │   │   └── [id]/page.tsx
│   │   └── dashboard/              # Editorial dashboard
│   ├── site-admin/                 # Site administration
│   └── actions/
│       ├── site-admin-actions.ts
│       └── site-settings-actions.ts
├── components/
│   ├── public-site/
│   │   ├── PublicNavbar.tsx
│   │   ├── PublicHero.tsx
│   │   ├── PublicFooter.tsx
│   │   └── JournalCard.tsx
│   └── article/
│       ├── ArticleSectionNavigator.tsx
│       └── CitationExport.tsx
├── lib/
│   ├── journal.ts                  # Journal utilities
│   ├── auth.ts                     # Authentication
│   ├── seo-utils.ts                # SEO helpers
│   ├── google-scholar.ts           # Scholar metadata
│   ├── dublin-core.ts              # DC metadata
│   └── citation-utils.ts           # Citation formatting
└── middleware.ts                   # Subdomain routing
```

---

## 🧪 Testing Checklist

### Parent Site

- [ ] Journal list displays correctly
- [ ] Search functionality works
- [ ] Dashboard link → `/site-admin`
- [ ] SEO metadata present

### Journal Homepage

- [ ] Current issue displays
- [ ] Announcements load
- [ ] Navigation menu works
- [ ] Dashboard link → `/dashboard`

### Archive Page

- [ ] All issues display
- [ ] Cover images load
- [ ] Click → Issue detail works

### Issue Detail

- [ ] Cover image displays
- [ ] Articles listed correctly
- [ ] PDF links work
- [ ] Sections grouped properly

### Article Page

- [ ] Metadata complete
- [ ] Jump navigation works
- [ ] Citation export works (all formats)
- [ ] PDF download works
- [ ] SEO tags present

### Custom Pages

- [ ] Content renders (HTML)
- [ ] Custom hero works
- [ ] Related pages sidebar
- [ ] SEO metadata

### Announcements

- [x] List displays
- [x] Dates formatted correctly
- [x] Anchor links work
- [x] Dynamic Footers integrated

---

## 🚀 Deployment Notes

### Environment Variables

```env
DATABASE_URL=postgresql://...
NEXT_PUBLIC_BASE_URL=https://platform.com
NEXT_PUBLIC_ROOT_DOMAIN=platform.com
NEXTAUTH_SECRET=...
NEXTAUTH_URL=https://platform.com
```

### DNS Configuration

```
A     @              → Server IP
A     *              → Server IP (wildcard for subdomains)
CNAME jbme           → platform.com
CNAME another-journal → platform.com
```

### Build Command

```bash
npm run build
```

### Production Considerations

- Enable caching for static assets
- Configure CDN for images
- Set up SSL for wildcard domain
- Monitor database performance
- Implement rate limiting

### Removed Features (Pending Full Implementation)

- **Article Figures**: Placeholder images removed from Article View. Needs File-to-Figure mapping logic.

---

## 📖 Documentation Links

- [Next.js Docs](https://nextjs.org/docs)
- [Prisma Docs](https://www.prisma.io/docs)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [OJS 3 Documentation](https://docs.pkp.sfu.ca/learning-ojs/en/)

---

**Last Updated**: January 31, 2026
**Version**: 1.1.0
**Status**: Production Ready (Base Features Complete)
