import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { isPlatformOwner } from "@/lib/owner-auth";
import AppShell from "@/components/AppShell";
import OwnerPortalClient from "@/components/OwnerPortalClient";

export const dynamic = "force-dynamic";

export default async function OwnerPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login");
  }
  if (!isPlatformOwner(user)) {
    return (
      <AppShell user={user}>
        <div className="mx-auto my-16 max-w-lg rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
          <h1 className="text-lg font-extrabold text-red-900">403 — Access Restricted</h1>
          <p className="mt-2 text-sm text-red-700">
            The SaaS Owner Portal is strictly reserved for platform administrators.
          </p>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell user={user}>
      <OwnerPortalClient />
    </AppShell>
  );
}
