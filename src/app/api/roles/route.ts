import { prisma } from "@/lib/prisma";
import { validateRoleInput } from "@/lib/validation";

export async function GET() {
  console.log("[GET] /api/roles");
  try {
    const roles = await prisma.role.findMany({
      orderBy: { createdAt: "desc" },
      include: { _count: { select: { questions: true } } },
    });
    return Response.json(roles);
  } catch (err) {
    console.error("[GET] /api/roles failed:", err);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  console.log("[POST] /api/roles");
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
    const role = await prisma.role.create({
      data: result.data,
      include: { _count: { select: { questions: true } } },
    });
    return Response.json(role, { status: 201 });
  } catch (err) {
    console.error("[POST] /api/roles failed:", err);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
