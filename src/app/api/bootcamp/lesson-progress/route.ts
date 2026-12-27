import { nanoid } from "nanoid";
import { z } from "zod";
import { db } from "@/lib/db";
import { userLessonProgress, userUpdateRead } from "@/db/schema";
import { requireApiUser } from "@/lib/session";
import { recordUserDailyActivity } from "@/lib/streak-server";

const schema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("lesson"),
    lessonId: z.string().min(1),
    status: z.enum(["in_progress", "completed"]).default("completed"),
  }),
  z.object({
    kind: z.literal("update"),
    updateId: z.string().min(1),
  }),
]);

export async function POST(req: Request) {
  const session = await requireApiUser();
  if (!session) return Response.json({ error: "No autorizado" }, { status: 401 });

  const parsed = schema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return Response.json({ error: "Datos inválidos" }, { status: 400 });

  if (parsed.data.kind === "lesson") {
    await db
      .insert(userLessonProgress)
      .values({
        id: nanoid(),
        userId: session.user.id,
        lessonId: parsed.data.lessonId,
        status: parsed.data.status,
        completedAt: parsed.data.status === "completed" ? new Date() : null,
      })
      .onConflictDoUpdate({
        target: [userLessonProgress.userId, userLessonProgress.lessonId],
        set: {
          status: parsed.data.status,
          completedAt: parsed.data.status === "completed" ? new Date() : null,
        },
      });
    await recordUserDailyActivity(session.user.id);
    return Response.json({ ok: true });
  }

  await db
    .insert(userUpdateRead)
    .values({
      id: nanoid(),
      userId: session.user.id,
      updateId: parsed.data.updateId,
    })
    .onConflictDoNothing({
      target: [userUpdateRead.userId, userUpdateRead.updateId],
    });
  await recordUserDailyActivity(session.user.id);

  return Response.json({ ok: true });
}
