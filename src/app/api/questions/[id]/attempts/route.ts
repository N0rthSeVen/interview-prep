import { prisma } from "@/lib/prisma";
import { validateAttemptInput } from "@/lib/validation";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(request: Request, { params }: RouteContext) {
  const { id } = await params;
  console.log(`[POST] /api/questions/${id}/attempts`);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const result = validateAttemptInput(body);
  if (!result.ok) {
    return Response.json({ fieldErrors: result.fieldErrors }, { status: 400 });
  }

  try {
    const question = await prisma.question.findUnique({ where: { id } });
    if (!question) {
      return Response.json({ error: "Question not found" }, { status: 404 });
    }
    const attempt = await prisma.attempt.create({
      data: {
        questionId: id,
        score: result.data.score,
        notes: result.data.notes,
      },
    });
    return Response.json(attempt, { status: 201 });
  } catch (err) {
    console.error(`[POST] /api/questions/${id}/attempts failed:`, err);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
