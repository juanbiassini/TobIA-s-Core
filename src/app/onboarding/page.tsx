import { Suspense } from "react";
import { connection } from "next/server";
import { Loader2 } from "lucide-react";
import { OnboardingClient } from "@/components/onboarding/onboarding-client";

async function OnboardingContent() {
  await connection();
  return <OnboardingClient baseDateIso={new Date().toISOString()} />;
}

export default function OnboardingPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-background text-muted-foreground">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-primary" />
          Preparando tu onboarding...
        </div>
      }
    >
      <OnboardingContent />
    </Suspense>
  );
}
