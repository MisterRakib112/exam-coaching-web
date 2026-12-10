"use client";

import { useEffect } from "react";
import { clearSavedExam, examStorageKey } from "@/lib/exam-storage";

/** Once a result exists, the answers kept on the device are no longer needed. */
export function ClearSavedExam({ userId, examId }: { userId: string; examId: string }) {
  useEffect(() => {
    clearSavedExam(examStorageKey(userId, examId));
  }, [userId, examId]);
  return null;
}
