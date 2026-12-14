import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

type AttemptSeed = { score: number; notes: string; daysAgo: number };

type QuestionSeed = {
  text: string;
  type: "BEHAVIORAL" | "TECHNICAL";
  attempts: AttemptSeed[];
};

type RoleSeed = {
  company: string;
  title: string;
  questions: QuestionSeed[];
};

const daysAgo = (n: number) => new Date(Date.now() - n * 86_400_000);

const roles: RoleSeed[] = [
  {
    company: "Stripe",
    title: "Data Analyst",
    questions: [
      {
        text: "Tell me about a time you explained a complex analysis to a non-technical stakeholder.",
        type: "BEHAVIORAL",
        attempts: [
          {
            score: 3,
            notes: "Rambling, lost the thread at the end.",
            daysAgo: 6,
          },
          {
            score: 4,
            notes: "Used the metric-first structure, felt much clearer.",
            daysAgo: 2,
          },
        ],
      },
      {
        text: "Describe a time your analysis contradicted what the team expected. What did you do?",
        type: "BEHAVIORAL",
        attempts: [
          {
            score: 2,
            notes: "Got defensive instead of walking through the data.",
            daysAgo: 5,
          },
        ],
      },
      {
        text: "Tell me about a tight deadline you nearly missed. What did you change afterwards?",
        type: "BEHAVIORAL",
        attempts: [],
      },
      {
        text: "Write a SQL query for the second-highest salary in each department.",
        type: "TECHNICAL",
        attempts: [
          { score: 2, notes: "Forgot to dedupe salaries.", daysAgo: 7 },
          {
            score: 3,
            notes: "Used DENSE_RANK correctly after a hint.",
            daysAgo: 4,
          },
          {
            score: 4,
            notes: "Clean solution, explained the window function well.",
            daysAgo: 1,
          },
        ],
      },
      {
        text: "Explain the difference between INNER JOIN and LEFT JOIN.",
        type: "TECHNICAL",
        attempts: [
          { score: 4, notes: "Solid, good concrete examples.", daysAgo: 3 },
        ],
      },
      {
        text: "How would you handle missing or dirty data in a dashboard?",
        type: "TECHNICAL",
        attempts: [
          {
            score: 3,
            notes: "Covered null handling, missed the validation angle.",
            daysAgo: 2,
          },
        ],
      },
    ],
  },
  {
    company: "Amazon",
    title: "Data Analyst",
    questions: [
      {
        text: "Tell me about a time you used data to change someone's mind.",
        type: "BEHAVIORAL",
        attempts: [
          { score: 4, notes: "Good STAR structure.", daysAgo: 8 },
          {
            score: 5,
            notes: "Sharpest version yet, led with the business impact.",
            daysAgo: 3,
          },
        ],
      },
      {
        text: "Describe a time you had to prioritize conflicting stakeholder requests.",
        type: "BEHAVIORAL",
        attempts: [
          { score: 3, notes: "Fine, but the example was weak.", daysAgo: 4 },
        ],
      },
      {
        text: "How would you explain a p-value to a product manager?",
        type: "TECHNICAL",
        attempts: [
          { score: 2, notes: "Too jargon-heavy.", daysAgo: 6 },
          { score: 3, notes: "Better analogy, still working on it.", daysAgo: 1 },
        ],
      },
      {
        text: "How would you detect an outlier in daily order data?",
        type: "TECHNICAL",
        attempts: [],
      },
    ],
  },
  {
    company: "Airbnb",
    title: "Senior Data Analyst",
    questions: [
      {
        text: "Tell me about a project where your initial approach failed.",
        type: "BEHAVIORAL",
        attempts: [
          {
            score: 3,
            notes: "Decent story, needs a sharper takeaway.",
            daysAgo: 5,
          },
        ],
      },
      {
        text: "Compare window functions vs GROUP BY for running totals.",
        type: "TECHNICAL",
        attempts: [
          {
            score: 4,
            notes: "Confident on both syntax and when to use each.",
            daysAgo: 4,
          },
          {
            score: 4,
            notes: "Second pass, tighter explanation.",
            daysAgo: 1,
          },
        ],
      },
      {
        text: "How would you design a metrics dashboard for a growth team?",
        type: "TECHNICAL",
        attempts: [
          {
            score: 3,
            notes: "Good structure, forgot to discuss refresh cadence.",
            daysAgo: 2,
          },
        ],
      },
    ],
  },
];

async function main() {
  await prisma.attempt.deleteMany();
  await prisma.question.deleteMany();
  await prisma.role.deleteMany();

  let questionCount = 0;
  let attemptCount = 0;

  for (const r of roles) {
    const role = await prisma.role.create({
      data: { company: r.company, title: r.title },
    });
    for (const q of r.questions) {
      const question = await prisma.question.create({
        data: {
          roleId: role.id,
          text: q.text,
          type: q.type,
        },
      });
      questionCount += 1;
      for (const a of q.attempts) {
        await prisma.attempt.create({
          data: {
            questionId: question.id,
            score: a.score,
            notes: a.notes,
            createdAt: daysAgo(a.daysAgo),
          },
        });
        attemptCount += 1;
      }
    }
  }

  console.log(
    `Seeded ${roles.length} roles, ${questionCount} questions, ${attemptCount} attempts.`
  );
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
