import { notFound } from "next/navigation";
import { StaffShell } from "@/components/shell/staff-shell";
import { getDictionary, hasLocale } from "@/i18n";

/** Admin shell: sidebar (slide-in on phones). Static; pages check the user. */
export default async function AdminLayout({ children, params }: LayoutProps<"/[lang]/admin">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  return (
    <StaffShell lang={lang} t={getDictionary(lang)} role="admin">
      {children}
    </StaffShell>
  );
}
