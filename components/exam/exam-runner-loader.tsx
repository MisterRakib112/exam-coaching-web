"use client";

import { useSyncExternalStore, type ComponentProps } from "react";
import { Loading } from "@/components/ui/feedback";
import ExamRunner from "./exam-runner";

type Props = ComponentProps<typeof ExamRunner> & { loadingLabel: string };

const subscribe = () => () => {};

/**
 * The runner reads saved answers from localStorage, which only exists in
 * the browser. The server (and the first browser render) show "Opening
 * the exam…"; then the runner takes over.
 */
export function ExamRunnerLoader({ loadingLabel, ...props }: Props) {
  const inBrowser = useSyncExternalStore(subscribe, () => true, () => false);
  return inBrowser ? <ExamRunner {...props} /> : <Loading label={loadingLabel} />;
}
