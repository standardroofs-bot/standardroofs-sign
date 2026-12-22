import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { OnboardingForm } from "@/components/OnboardingForm";

export const dynamic = "force-dynamic";

export default async function OnboardingPage() {
  const user = await getSessionUser();
  if (!user || !user.activeOrg) {
    redirect("/login");
  }

  return (
    <OnboardingForm
      initialName={user.name}
      initialEmail={user.email}
      initialWorkspace={user.activeOrg.name}
    />
  );
}
