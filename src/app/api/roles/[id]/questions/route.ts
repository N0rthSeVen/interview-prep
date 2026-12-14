import { prisma } from "@/lib/prisma";
import { computeQuestionStats } from "@/lib/question-stats";
import { validateQuestionInput } from "@/lib/validation";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(request: Request, { params }: RouteContext) {
  const { id } = await params;
  console.log(`[POST] /api/roles/${id}/questions`);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const result = validateQuestionInput(body);
  if (!result.ok) {
    return Response.json({ fieldErrors: result.fieldErrors }, { status: 400 });
  }

  try {
    const role = await prisma.role.findUnique({ where: { id } });
    if (!role) {
      return Response.json({ error: "Role not found" }, { status: 404 });
    }
    const question = await prisma.question.create({
      data: { roleId: id, text: result.data.text, type: result.data.type },
      include: { attempts: { orderBy: { createdAt: "desc" } } },
    });
    return Response.json(
      { ...question, stats: computeQuestionStats(question.attempts) },
      { status: 201 }
    );
  } catch (err) {
    console.error(`[POST] /api/roles/${id}/questions failed:`, err);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
