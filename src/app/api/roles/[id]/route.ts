import { prisma } from "@/lib/prisma";
import { validateRoleInput } from "@/lib/validation";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: RouteContext) {
  const { id } = await params;
  console.log(`[GET] /api/roles/${id}`);
  try {
    const role = await prisma.role.findUnique({
      where: { id },
      include: {
        questions: {
          orderBy: { createdAt: "asc" },
          include: { attempts: { orderBy: { createdAt: "desc" } } },
        },
      },
    });
    if (!role) {
      return Response.json({ error: "Role not found" }, { status: 404 });
    }
    const questions = role.questions.map((q) => {
      const count = q.attempts.length;
      const avg =
        count > 0
          ? Math.round(
              (q.attempts.reduce((sum, a) => sum + a.score, 0) / count) * 10
            ) / 10
          : null;
      return {
        ...q,
        stats: {
          attemptCount: count,
          avgScore: avg,
          latestScore: count > 0 ? q.attempts[0].score : null,
        },
      };
    });
    return Response.json({ ...role, questions });
  } catch (err) {
    console.error(`[GET] /api/roles/${id} failed:`, err);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: RouteContext) {
  const { id } = await params;
  console.log(`[PUT] /api/roles/${id}`);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const result = validateRoleInput(body);
  if (!result.ok) {
    return Response.json({ fieldErrors: result.fieldErrors }, { status: 400 });
  }

  try {
    const existing = await prisma.role.findUnique({ where: { id } });
    if (!existing) {
      return Response.json({ error: "Role not found" }, { status: 404 });
    }
    const role = await prisma.role.update({
      where: { id },
      data: result.data,
    });
    return Response.json(role);
  } catch (err) {
    console.error(`[PUT] /api/roles/${id} failed:`, err);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  const { id } = await params;
  console.log(`[DELETE] /api/roles/${id}`);
  try {
    const existing = await prisma.role.findUnique({ where: { id } });
    if (!existing) {
      return Response.json({ error: "Role not found" }, { status: 404 });
    }
    await prisma.role.delete({ where: { id } });
    return Response.json({ deleted: existing.id });
  } catch (err) {
    console.error(`[DELETE] /api/roles/${id} failed:`, err);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
