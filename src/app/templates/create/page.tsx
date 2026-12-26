import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import AppShell from "@/components/AppShell";
import TemplateStudioClient from "@/components/TemplateStudioClient";

export const dynamic = "force-dynamic";

export default async function CreateTemplatePage() {
  const user = await getSessionUser();
  if (!user || !user.activeOrg) {
    redirect("/login");
  }

  return (
    <AppShell user={user}>
      <TemplateStudioClient
        organizationName={user.activeOrg.name}
        userName={user.name}
        userRole={user.activeOrgRole}
        isSuperAdmin={user.role === "SUPER_ADMIN"}
      />
    </AppShell>
  );
}
