import "server-only";

import { revalidatePath } from "next/cache";

/**
 * Call after any write to the mock store. In this Next.js version it also
 * makes every previously visited page refetch when you go back to it, so
 * kept-alive pages never show old data.
 */
export function afterWrite() {
  revalidatePath("/[lang]", "layout");
}
