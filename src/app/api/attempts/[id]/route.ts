import { prisma } from "@/lib/prisma";
import { validateAttemptInput } from "@/lib/validation";

type RouteContext = { params: Promise<{ id: string }> };

export async function PUT(request: Request, { params }: RouteContext) {
  const { id } = await params;
  console.log(`[PUT] /api/attempts/${id}`);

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
    const existing = await prisma.attempt.findUnique({ where: { id } });
    if (!existing) {
      return Response.json({ error: "Attempt not found" }, { status: 404 });
    }
    const attempt = await prisma.attempt.update({
      where: { id },
      data: { score: result.data.score, notes: result.data.notes },
    });
    return Response.json(attempt);
  } catch (err) {
    console.error(`[PUT] /api/attempts/${id} failed:`, err);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  const { id } = await params;
  console.log(`[DELETE] /api/attempts/${id}`);
  try {
    const existing = await prisma.attempt.findUnique({ where: { id } });
    if (!existing) {
      return Response.json({ error: "Attempt not found" }, { status: 404 });
    }
    await prisma.attempt.delete({ where: { id } });
    return Response.json({ deleted: existing.id });
  } catch (err) {
    console.error(`[DELETE] /api/attempts/${id} failed:`, err);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
