-- Create a Journal
INSERT INTO "Journal" ("id", "name", "subdomain", "description", "issn", "publisher", "doiPrefix", "enableAiReview")
VALUES ('journal_1', 'Journal of Biomedical Engineering', 'jbme', 'A leading venue for peer-reviewed research in biomedical engineering and biotechnology.', '2345-6789', 'Sciforce Publications', '10.1234', true)
ON CONFLICT ("subdomain") DO NOTHING;

-- Create an Admin User (password is 'password123' BCrypt hashed)
INSERT INTO "User" ("id", "email", "passwordHash", "fullName", "affiliation", "country")
VALUES ('user_1', 'admin@platform.com', '$2b$10$S9pM7A8pD7XkF.f6QvXN.O6S9pM7A8pD7XkF.f6QvXN.O6S9pM7', 'Platform Admin', 'Sciforce Platform', 'US')
ON CONFLICT ("email") DO NOTHING;

-- Assign Admin Role
INSERT INTO "UserJournalRole" ("id", "userId", "journalId", "role")
VALUES ('role_1', 'user_1', 'journal_1', 'ADMIN')
ON CONFLICT ("userId", "journalId", "role") DO NOTHING;
