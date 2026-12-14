import { prisma } from "@/lib/prisma";
import { validateQuestionInput } from "@/lib/validation";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: RouteContext) {
  const { id } = await params;
  console.log(`[GET] /api/questions/${id}`);
  try {
    const question = await prisma.question.findUnique({
      where: { id },
      include: {
        role: { select: { id: true, company: true, title: true } },
        attempts: { orderBy: { createdAt: "desc" } },
      },
    });
    if (!question) {
      return Response.json({ error: "Question not found" }, { status: 404 });
    }
    return Response.json(question);
  } catch (err) {
    console.error(`[GET] /api/questions/${id} failed:`, err);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: RouteContext) {
  const { id } = await params;
  console.log(`[PUT] /api/questions/${id}`);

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
    const existing = await prisma.question.findUnique({ where: { id } });
    if (!existing) {
      return Response.json({ error: "Question not found" }, { status: 404 });
    }
    const question = await prisma.question.update({
      where: { id },
      data: { text: result.data.text, type: result.data.type },
    });
    return Response.json(question);
  } catch (err) {
    console.error(`[PUT] /api/questions/${id} failed:`, err);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  const { id } = await params;
  console.log(`[DELETE] /api/questions/${id}`);
  try {
    const existing = await prisma.question.findUnique({ where: { id } });
    if (!existing) {
      return Response.json({ error: "Question not found" }, { status: 404 });
    }
    await prisma.question.delete({ where: { id } });
    return Response.json({ deleted: existing.id });
  } catch (err) {
    console.error(`[DELETE] /api/questions/${id} failed:`, err);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
