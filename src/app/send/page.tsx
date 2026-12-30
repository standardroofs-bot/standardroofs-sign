import { redirect } from "next/navigation";

export default function SendRedirectPage() {
  redirect("/requests/new");
}
