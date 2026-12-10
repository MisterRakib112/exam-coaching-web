import { redirect } from "next/navigation";

/**
 * proxy.ts normally sends /bn to the user's home or to login before this
 * renders. This is only a fallback.
 */
export default async function LangRootPage({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  redirect(`/${lang}/login`);
}
