import { eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import { z } from "zod";
import { db } from "@/lib/db";
import { assessment, assessmentAttempt, userLessonProgress, type AssessmentAnswerResult } from "@/db/schema";
import { requireApiUser } from "@/lib/session";
import { recordUserDailyActivity } from "@/lib/streak-server";

const submitSchema = z.object({
  assessmentId: z.string().min(1),
  answers: z.array(
    z.object({
      questionId: z.string().min(1),
      selectedIndex: z.number().int().min(0).max(3),
      hintsUsed: z.number().int().min(0).max(3).default(0),
    }),
  ),
});

export async function POST(req: Request) {
  const session = await requireApiUser();
  if (!session) return Response.json({ error: "No autorizado" }, { status: 401 });

  const parsed = submitSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return Response.json({ error: "Respuestas inválidas" }, { status: 400 });

  const [found] = await db
    .select()
    .from(assessment)
    .where(eq(assessment.id, parsed.data.assessmentId))
    .limit(1);

  if (!found) return Response.json({ error: "Evaluación no encontrada" }, { status: 404 });

  const answerMap = new Map(parsed.data.answers.map((a) => [a.questionId, a]));
  const results: AssessmentAnswerResult[] = found.questions.map((q) => {
    const submitted = answerMap.get(q.id);
    const selectedIndex = submitted?.selectedIndex ?? -1;
    const isCorrect = selectedIndex === q.correctIndex;
    return {
      questionId: q.id,
      selectedIndex,
      correctIndex: q.correctIndex,
      isCorrect,
      hintsUsed: submitted?.hintsUsed ?? 0,
    };
  });

  const correctCount = results.filter((r) => r.isCorrect).length;
  const totalQuestions = Math.max(1, found.questions.length);
  const score = Math.round((correctCount / totalQuestions) * 100);
  const passed = score >= found.passingScore;

  const [attempt] = await db
    .insert(assessmentAttempt)
    .values({
      id: nanoid(),
      userId: session.user.id,
      assessmentId: found.id,
      score,
      correctCount,
      totalQuestions,
      passed,
      answers: results,
    })
    .returning();

  // If passing a lesson mini-quiz, mark lesson completed automatically
  if (passed && found.lessonId) {
    await db
      .insert(userLessonProgress)
      .values({
        id: nanoid(),
        userId: session.user.id,
        lessonId: found.lessonId,
        status: "completed",
        completedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: [userLessonProgress.userId, userLessonProgress.lessonId],
        set: { status: "completed", completedAt: new Date() },
      });
  }

  await recordUserDailyActivity(session.user.id);
  return Response.json({ attempt, passingScore: found.passingScore });
}
