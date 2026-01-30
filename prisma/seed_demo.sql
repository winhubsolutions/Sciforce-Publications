-- Demo Journal Seeding Script (Raw SQL)
-- Journal
INSERT INTO "Journal" ("id", "name", "subdomain", "description", "issn", "publisher", "doiPrefix", "enableAiReview")
VALUES ('scidemo_id', 'SciForce Demo Journal', 'scidemo', 'A showcase of the SciForce publishing workflow.', '1234-5678', 'SciForce Media', '10.5555', true)
ON CONFLICT ("subdomain") DO NOTHING;

-- Users (Password: password123)
-- Hash: $2a$10$X8L8f/h3sW7Vn5W5W5W5W5W5W5W5W5W5W5W5W5W5W5W5W5W5u (bcryptjs mock hash)
INSERT INTO "User" ("id", "email", "passwordHash", "fullName", "affiliation", "country")
VALUES 
('u_editor', 'editor@scidemo.com', '$2a$10$X8L8f/h3sW7Vn5W5W5W5W5W5W5W5W5W5W5W5W5W5W5W5W5W5u', 'Dr. Eleanor Smith', 'Demo University', 'US'),
('u_rev1', 'reviewer1@scidemo.com', '$2a$10$X8L8f/h3sW7Vn5W5W5W5W5W5W5W5W5W5W5W5W5W5W5W5W5W5u', 'Prof. Alan Turing', 'Demo University', 'US'),
('u_rev2', 'reviewer2@scidemo.com', '$2a$10$X8L8f/h3sW7Vn5W5W5W5W5W5W5W5W5W5W5W5W5W5W5W5W5W5u', 'Dr. Marie Curie', 'Demo University', 'US'),
('u_author', 'author@scidemo.com', '$2a$10$X8L8f/h3sW7Vn5W5W5W5W5W5W5W5W5W5W5W5W5W5W5W5W5W5u', 'John Doe', 'Author University', 'US')
ON CONFLICT ("email") DO NOTHING;

-- Roles
INSERT INTO "UserJournalRole" ("id", "userId", "journalId", "role")
VALUES 
('role_1', 'u_editor', 'scidemo_id', 'EDITOR'),
('role_2', 'u_rev1', 'scidemo_id', 'REVIEWER'),
('role_3', 'u_rev2', 'scidemo_id', 'REVIEWER'),
('role_4', 'u_author', 'scidemo_id', 'AUTHOR')
ON CONFLICT DO NOTHING;

-- Volume & Issue
INSERT INTO "Volume" ("id", "journalId", "number", "year", "title")
VALUES ('v1', 'scidemo_id', 1, 2024, 'Foundations of SciForce')
ON CONFLICT DO NOTHING;

INSERT INTO "Issue" ("id", "journalId", "volumeId", "number", "year", "title", "isPublished", "datePublished")
VALUES ('i1', 'scidemo_id', 'v1', '1', 2024, 'Inaugural Issue', true, NOW())
ON CONFLICT DO NOTHING;

-- Submission 1: PUBLISHED
INSERT INTO "Submission" ("id", "journalId", "authorId", "title", "abstract", "status", "issueId", "doi", "datePublished")
VALUES ('s1', 'scidemo_id', 'u_author', 'A Comprehensive Study on Peer Review Scalability', 'This paper explores the bottleneck in modern academic publishing and proposes...', 'PUBLISHED', 'i1', '10.5555/scidemo.v1i1.1', NOW())
ON CONFLICT DO NOTHING;

INSERT INTO "SubmissionFile" ("id", "submissionId", "type", "path")
VALUES ('sf1', 's1', 'MANUSCRIPT', '/uploads/demo/sub1.pdf')
ON CONFLICT DO NOTHING;

-- Submission 2: IN REVIEW
INSERT INTO "Submission" ("id", "journalId", "authorId", "title", "abstract", "status")
VALUES ('s2', 'scidemo_id', 'u_author', 'Advancements in AI-Driven Reviewer Suggestions', 'We present a novel approach to matching manuscripts with experts using transformer models...', 'IN_REVIEW')
ON CONFLICT DO NOTHING;

INSERT INTO "SubmissionFile" ("id", "submissionId", "type", "path")
VALUES ('sf2', 's2', 'MANUSCRIPT', '/uploads/demo/sub2.pdf')
ON CONFLICT DO NOTHING;

-- Review Assignments
INSERT INTO "ReviewAssignment" ("id", "submissionId", "reviewerId", "status", "score", "recommendation", "comments", "dateAssigned", "dateCompleted")
VALUES 
('ra1', 's2', 'u_rev1', 'COMPLETED', 5, 'ACCEPT', 'Excellent work, highly relevant.', NOW() - INTERVAL '5 days', NOW()),
('ra2', 's2', 'u_rev2', 'PENDING', NULL, NULL, NULL, NOW(), NULL)
ON CONFLICT DO NOTHING;

-- Audit Logs
INSERT INTO "AuditLog" ("id", "submissionId", "userId", "action", "details", "createdAt")
VALUES ('al1', 's2', 'u_editor', 'REVIEWER_ASSIGNED', 'Assigned Dr. Marie Curie', NOW())
ON CONFLICT DO NOTHING;
