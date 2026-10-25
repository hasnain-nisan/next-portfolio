import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { adminSession } from "@/lib/auth";
import { getEditorContent } from "@/lib/content";
import { AdminEditor } from "@/components/admin/editor";

export default async function AdminPage() {
  const session = await adminSession(await headers());
  if (!session) redirect("/admin/login");
  const initial = await getEditorContent();
  return <AdminEditor initial={initial} email={session.user.email} />;
}
