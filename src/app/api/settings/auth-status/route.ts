import { connection } from "next/server";
import { features } from "@/lib/env";

export async function GET() {
  await connection();
  return Response.json({
    github: features.github,
    google: features.google,
    email: features.email,
    ai: features.ai,
    objectStorage: features.objectStorage,
  });
}
