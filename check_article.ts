import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const articleId = "cml3r6tbu006uml92i04ucaj4";
  const article = await prisma.submission.findUnique({
    where: { id: articleId },
    include: { journal: true },
  });

  if (article) {
    console.log(
      `FOUND_ARTICLE_JOURNAL_SUBDOMAIN: ${article.journal.subdomain}`,
    );
    console.log(`FOUND_ARTICLE_TITLE: ${article.title}`);
  } else {
    console.log("ARTICLE_NOT_FOUND_IN_DB");
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
