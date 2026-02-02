import { PrismaClient, Role, SubmissionStatus, SubmissionStage, FileType, FileStage } from "@prisma/client";
import * as bcrypt from "bcryptjs";
import * as fs from "fs";

const prisma = new PrismaClient();

async function main() {
  const logs: string[] = ["--- DB SEED LOG ---"];
  const log = (msg: string) => {
    console.log(msg);
    logs.push(msg);
  };

  try {
    const passwordHash = await bcrypt.hash("password123", 10);

    // 1. Create Users
    const adminEmail = "admin@jbme.org";
    log(`Upserting admin: ${adminEmail}`);
    const admin = await prisma.user.upsert({
        where: { email: adminEmail },
        update: {},
        create: {
          email: adminEmail,
          fullName: "Dr. Admin User",
          passwordHash,
          affiliation: "JBME Editorial Office",
          country: "US",
          isSiteAdmin: true,
          isSuperUser: true,
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
        } as any,
      });
  
      const editorEmail = "editor@jbme.org";
      const editor = await prisma.user.upsert({
        where: { email: editorEmail },
        update: {},
        create: {
          email: editorEmail,
          fullName: "Prof. Sarah Editor",
          passwordHash,
          affiliation: "University of Medical Sciences",
          country: "GB",
        },
      });
  
      const authorsData = [
        { email: "j.doe@university.edu", name: "John Doe", affil: "Tech Institute, Dept. of Bioengineering" },
        { email: "m.chen@research.org", name: "Mei Chen", affil: "Institute of Molecular Biology" },
        { email: "a.smith@hospital.org", name: "Alice Smith", affil: "General Hospital, Clinical Research Unit" },
        { email: "r.gupta@tech.in", name: "Rahul Gupta", affil: "Indian Institute of Technology" },
        { email: "k.tanaka@tokyo.ac.jp", name: "Kenji Tanaka", affil: "University of Tokyo" },
        { email: "s.kim@kaist.ac.kr", name: "Soo-Jin Kim", affil: "KAIST" },
      ];
  
      const authors = [];
      for (const data of authorsData) {
        const author = await prisma.user.upsert({
          where: { email: data.email },
          update: {},
          create: {
            email: data.email,
            fullName: data.name,
            passwordHash,
            affiliation: data.affil,
            country: "US", 
          },
        });
        authors.push(author);
      }
  
      // 2. Journal
      const sub = "jbme";
      log(`Upserting journal: ${sub}`);
      const journal = await prisma.journal.upsert({
        where: { subdomain: sub },
        update: {
            themeSettings: {
                fontHeading: 'Inter',
                fontBody: 'Inter', 
                primaryColor: '#007ab2',
                accentColor: '#1a2b3c',
                borderRadius: '0.25rem'
            }
        },
        create: {
          name: "Journal of Biomedical Engineering",
          subdomain: sub,
          description: "A leading international venue for peer-reviewed research in biomedical engineering, biotechnology, and clinical applications.",
          issn: "2345-6789",
          publisher: "Sciforce Publications",
          doiPrefix: "10.1234",
          themeSettings: {
              fontHeading: 'Inter',
              fontBody: 'Inter', 
              primaryColor: '#007ab2',
              accentColor: '#1a2b3c',
              borderRadius: '0.25rem'
          }
        },
      });
  
      // Roles
      await prisma.userJournalRole.upsert({
        where: { userId_journalId_role: { userId: admin.id, journalId: journal.id, role: Role.ADMIN } },
        create: { userId: admin.id, journalId: journal.id, role: Role.ADMIN },
        update: {},
      });
      await prisma.userJournalRole.upsert({
          where: { userId_journalId_role: { userId: editor.id, journalId: journal.id, role: Role.EDITOR } },
          create: { userId: editor.id, journalId: journal.id, role: Role.EDITOR },
          update: {},
      });
  
      // 3. Sections
      const sectionTitles = ["Research Articles", "Review Articles", "Case Studies", "Editorial"];
      const sections = [];
      for (const title of sectionTitles) {
          let section = await prisma.section.findFirst({ where: { journalId: journal.id, title } });
          if (!section) {
              section = await prisma.section.create({
                  data: { journalId: journal.id, title, abbrev: title.substring(0, 3).toUpperCase() }
              });
          }
          sections.push(section);
      }
  
    // =========================================================
    // 4. Archive Generation (Volumes 1-3)
    // =========================================================
    
    // Helper to pick random from array
    const pick = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
    
    const academicTitles = [
        "Analysis of", "Investigation into", "Novel Method for", "Comparative Study of", "Review of",
        "Optimizing", "Evaluating the Efficacy of", "Development of", "Simulation of", "Characterization of"
    ];
    const academicSubjects = [
        "Neural Networks", "Tissue Scaffolds", "Microfluidic Pumps", "Biosensors", "MRI Sequences",
        "Gene Editing Tools", "Drug Delivery Systems", "Prosthetic Limbs", "Cardiac Valves", "Wearable Monitors"
    ];
    const academicContexts = [
        "in Pediatric Patients", "using Deep Learning", "for Low-Resource Settings", "via 3D Bioprinting",
        "with Nanoparticle Conjugates", "under Flow Conditions", "in Vivo", "in Vitro", "using CRISPR-Cas9"
    ];

    const generateTitle = () => `${pick(academicTitles)} ${pick(academicSubjects)} ${pick(academicContexts)}`;

    // Create Archive Structure
    const volumeConfig = [
        { num: 1, year: 2022, issues: 4 }, // Vol 1 has 4 issues
        { num: 2, year: 2023, issues: 4 }, // Vol 2 has 4 issues
        { num: 3, year: 2024, issues: 1 }, // Vol 3 (current) has 1 issue
    ];

    for (const vConf of volumeConfig) {
        log(`Processing Volume ${vConf.num} (${vConf.year})...`);
        
        let volume = await prisma.volume.findFirst({ where: { journalId: journal.id, number: vConf.num } });
        if (!volume) {
            volume = await prisma.volume.create({
                data: { journalId: journal.id, number: vConf.num, year: vConf.year }
            });
        }

        for (let i = 1; i <= vConf.issues; i++) {
            const issueNum = String(i);
            let issue = await prisma.issue.findFirst({ 
                where: { journalId: journal.id, volumeId: volume.id, number: issueNum } 
            });

            if (!issue) {
                // Spread publication dates throughout the year
                const mo = (i - 1) * 3 + 1; // Approx month
                const datePublished = new Date(vConf.year, mo, 15);
                
                issue = await prisma.issue.create({
                    data: {
                        journalId: journal.id,
                        volumeId: volume.id,
                        number: issueNum,
                        year: vConf.year,
                        title: vConf.num === 3 && i === 1 ? "Inaugural Issue" : null, // Only current issue has specific title maybe?
                        isPublished: true,
                        datePublished: datePublished,
                    }
                });
            }

            // Create Articles for this issue
            // 5-8 articles per issue
            const articleCount = vConf.num === 3 && i === 1 ? 4 : Math.floor(Math.random() * 4) + 5; 
            
            // If it's the CURRENT issue (Vol 3 No 1), use our specific high-quality data
            if (vConf.num === 3 && i === 1) {
                const highQualityArticles = [
                    {
                        title: "Novel Microfluidic Devices for Circulating Tumor Cell Detection",
                        abstract: "We present a novel microfluidic platform capable of high-throughput isolation of circulating tumor cells (CTCs) from whole blood...",
                        keywords: ["microfluidics", "cancer", "liquid biopsy"],
                        authorIdx: 0,
                        sectionIdx: 0
                    },
                    {
                        title: "Graphene-based Biosensors: A Comprehensive Review",
                        abstract: "Graphene has emerged as a revolutionary material in the field of biosensing...",
                        keywords: ["graphene", "biosensors", "nanotechnology"],
                        authorIdx: 1,
                        sectionIdx: 1
                    },
                    {
                        title: "3D Bioprinting of Vascularized Tissue Constructs",
                        abstract: "The fabrication of thick, vascularized tissue constructs remains a major challenge...",
                        keywords: ["3D bioprinting", "tissue engineering"],
                        authorIdx: 2,
                        sectionIdx: 0
                    },
                    {
                        title: "Machine Learning Approaches for EEG Signal Classification",
                        abstract: "Electroencephalography (EEG) signals are complex and non-stationary...",
                        keywords: ["machine learning", "EEG", "BCI"],
                        authorIdx: 3,
                        sectionIdx: 0
                    }
                ];

                for (const [idx, artData] of highQualityArticles.entries()) {
                    await upsertArticle(journal.id, issue.id, authors[artData.authorIdx].id, sections[artData.sectionIdx].id, artData.title, artData.abstract, artData.keywords, vConf.num, i, idx + 1, issue.datePublished!);
                }

            } else {
                // Generate dummy articles for archives
                for (let j = 0; j < articleCount; j++) {
                    const title = generateTitle();
                    const abstract = `This study explores ${title.toLowerCase()}. We utilized advanced methodology to investigate the parameters. Our results indicate a significant correlation (p < 0.05). These findings have important implications for the field of biomedical engineering.`;
                    const author = pick(authors);
                    const section = pick(sections);
                    
                    await upsertArticle(journal.id, issue.id, author.id, section.id, title, abstract, ["generated", "dummy", "archive"], vConf.num, i, j + 1, issue.datePublished!);
                }
            }
        }
    }

    // ===================================
    // 6. Navigation Cleanup & Populate
    // ===================================
    await prisma.navigationMenuItem.deleteMany({
        where: {
            journalId: journal.id,
            label: { in: ["Current", "Archives", "About", "Search", "Submissions"] }
        }
    });

    // Create or Update custom items
    const customItems = [
         // Submissions is partly system, but usually a custom link in OJS too.
        { label: "Submissions", url: `/information/authors`, order: 3 },
    ];

    for (const item of customItems) {
        const exists = await prisma.navigationMenuItem.findFirst({
            where: { journalId: journal.id, label: item.label }
        });
        if (exists) {
             await prisma.navigationMenuItem.update({
                where: { id: exists.id },
                data: { url: item.url }
            });
        } else {
            await prisma.navigationMenuItem.create({
                data: {
                    journalId: journal.id,
                    label: item.label,
                    url: item.url,
                    order: item.order,
                    type: "PRIMARY" 
                }
            });
        }
    }

    // 7. Static Pages
    const staticPages = [
        {
            path: "about",
            title: "About the Journal",
            content: "<h2>Focus and Scope</h2><p>The <strong>Journal of Biomedical Engineering</strong> is committed to publishing high-quality research...</p>"
        },
        {
            path: "editorial-board",
            title: "Editorial Board",
            content: "<h2>Editor-in-Chief</h2><p>Prof. Sarah Editor, University of Medical Sciences</p><h2>Associate Editors</h2><ul><li>Dr. John Doe, Tech Institute</li><li>Dr. Mei Chen, Institute of Molecular Biology</li></ul>"
        }
    ];

    for (const page of staticPages) {
        await prisma.staticPage.upsert({
            where: { journalId_path: { journalId: journal.id, path: page.path } },
            update: {},
            create: {
                journalId: journal.id,
                path: page.path,
                title: page.title,
                content: page.content,
            }
        });
    }

    // 8. Announcements
    // 8. Announcements
    const announcementData = [
        {
            title: "Call for Papers: Special Issue on AI in Healthcare",
            content: "We are inviting submissions for our upcoming special issue labeled 'Artificial Intelligence in modern Healthcare Systems'. This issue aims to explore the intersection of machine learning, deep learning, and clinical practice.\n\nDeadline for submissions: June 30, 2024.\nGuest Editors: Dr. A. Smith and Prof. B. Jones.",
            datePosted: new Date()
        },
        {
            title: "Journal Impact Factor Update",
            content: "We are proud to announce that the Journal of Biomedical Engineering has achieved a new Impact Factor of 4.5. This achievement reflects the high quality of research published by our community. We thank our authors, reviewers, and editorial board for their dedication.",
            datePosted: new Date(Date.now() - 86400000 * 15) // 15 days ago
        },
        {
            title: "New Editorial Board Members",
            content: "We are pleased to welcome three new associate editors to our team:\n\n- Dr. Emily White (Stanford University)\n- Prof. David Black (MIT)\n- Dr. Sarah Green (Oxford University)\n\nTheir expertise in tissue engineering and biomechanics will be invaluable to the journal.",
            datePosted: new Date(Date.now() - 86400000 * 45) // 45 days ago
        },
        {
            title: "Best Paper Award 2023",
            content: "The editorial team is delighted to announce the winner of the 2023 Best Paper Award: 'Microfluidic advances in cell sorting' by Johnson et al. The committee selected this paper for its innovative approach and rigorous validation.",
            datePosted: new Date(Date.now() - 86400000 * 120) // ~4 months ago
        },
        {
            title: "Scheduled Maintenance for Submission System",
            content: "Please be advised that the online submission system will be undergoing scheduled maintenance on Saturday, March 15th, from 02:00 to 06:00 UTC. During this time, users may experience intermittent access issues. We apologize for any inconvenience.",
            datePosted: new Date(Date.now() - 86400000 * 200) // ~6 months ago
        }
    ];

    await prisma.announcement.createMany({
        skipDuplicates: true,
        data: announcementData.map(a => ({
            journalId: journal.id,
            title: a.title,
            content: a.content,
            datePosted: a.datePosted,
            isPublic: true
        }))
    });

    // 9. Site Settings
    const siteSettings = [
      { key: "siteTitle", value: "SciForce Publications", type: "string" },
      { key: "siteDescription", value: "A leading platform for scientific research and open access journals.", type: "string" },
      { key: "primaryColor", value: "#007ab2", type: "string" },
      { key: "supportEmail", value: "support@sciforce.org", type: "string" },
      { key: "footerContent", value: "© 2026 SciForce Publications. All Rights Reserved.", type: "string" },
      { key: "heroTitle", value: "Welcome to SciForce", type: "string" },
      { key: "heroDescription", value: "Discover the latest in biomedical and scientific research.", type: "string" },
      { key: "showHeroSection", value: "true", type: "boolean" },
      { key: "footerLinks", value: JSON.stringify([
        { label: "Privacy Policy", url: "/privacy" },
        { label: "Terms of Service", url: "/terms" },
        { label: "Contact Us", url: "/contact" }
      ]), type: "json" },
      { key: "navigationItems", value: JSON.stringify([
        { label: "Home", url: "/" },
        { label: "Journals", url: "/#journals" },
        { label: "About", url: "/about" },
      ]), type: "json" }
    ];

    for (const setting of siteSettings) {
      await prisma.siteSetting.upsert({
        where: { key: setting.key },
        update: {},
        create: setting
      });
    }

    log("SEEDING COMPLETE.");

  } catch (e: unknown) {
    log("FATAL ERROR IN SEED:");
    log(JSON.stringify(e, null, 2));
    fs.writeFileSync("seed_fatal.json", JSON.stringify(e, null, 2));
  } finally {
    fs.writeFileSync("seed_progress.log", logs.join("\n"));
    await prisma.$disconnect();
  }
}

// Helper to Upsert Article
async function upsertArticle(journalId: string, issueId: string, authorId: string, sectionId: string, title: string, abstract: string, keywords: string[], vol: number, iss: number, idx: number, datePublished: Date) {
     let submission = await prisma.submission.findFirst({ 
        where: { journalId: journalId, title: title } 
    });

    if (!submission) {
        submission = await prisma.submission.create({
            data: {
                journalId,
                authorId,
                sectionId,
                issueId, 
                title,
                abstract,
                keywords,
                status: SubmissionStatus.PUBLISHED,
                stage: SubmissionStage.PRODUCTION,
                dateSubmitted: new Date(datePublished.getTime() - 86400000 * 60), // 2 months prior
                datePublished: datePublished,
                doi: `10.1234/jbme.v${vol}i${iss}.${100 + idx}`,
            }
        });

        await prisma.submissionFile.create({
            data: {
                submissionId: submission.id,
                type: FileType.MANUSCRIPT,
                fileStage: FileStage.GALLEY,
                path: "dummy-article.pdf",
                originalName: "article.pdf",
                mimeType: "application/pdf"
            }
        });
    }
}


main();
