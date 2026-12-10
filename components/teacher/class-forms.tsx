"use client";

import { CircleAlert, Plus, X } from "lucide-react";
import { useState, useTransition, type ChangeEvent, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Select, TextInput } from "@/components/ui/field";
import { Tabs } from "@/components/ui/tabs";
import { useToast } from "@/components/ui/toast";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { saveRecording, scheduleClass } from "@/lib/actions/teacher";
import type { ClassError, RecordingError } from "@/lib/api";

export interface ClassBatch {
  id: string;
  name: string;
  /** Topics of the batch's subjects: [id, "Physics · Acceleration"] */
  topics: [string, string][];
}

type Labels = Dictionary["schedule"] & { scheduleClass: string; saveRecording: string };

function ErrorSummary({ text }: { text: string }) {
  return (
    <p role="alert" className="flex items-start gap-2 border-l-4 border-ink bg-white px-3 py-2 text-sm font-semibold">
      <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
      {text}
    </p>
  );
}

/** Two forms in tabs (so only one primary button shows): schedule a live class, add a recording. */
export function ClassForms({
  batches,
  defaultStart,
  defaultDate,
  labels,
}: {
  batches: ClassBatch[];
  /** "2026-12-12T19:00" */
  defaultStart: string;
  /** "2026-12-11" */
  defaultDate: string;
  labels: Labels;
}) {
  const toast = useToast();
  const [pending, startTransition] = useTransition();
  const one = batches.length === 1 ? batches[0].id : "";

  // Live class
  const [cBatch, setCBatch] = useState(one);
  const [cTopic, setCTopic] = useState("");
  const [cStart, setCStart] = useState(defaultStart);
  const [cDuration, setCDuration] = useState(60);
  const [cUrl, setCUrl] = useState("https://");
  const [cErrors, setCErrors] = useState<ClassError[]>([]);

  // Recording
  const [rBatch, setRBatch] = useState(one);
  const [rTitle, setRTitle] = useState("");
  const [rUrl, setRUrl] = useState("");
  const [rDate, setRDate] = useState(defaultDate);
  const [rDuration, setRDuration] = useState(40);
  const [chapters, setChapters] = useState([{ key: 1, topicId: "", start: "0:00" }]);
  const [rErrors, setRErrors] = useState<RecordingError[]>([]);

  const topicsOf = (batchId: string) => batches.find((b) => b.id === batchId)?.topics ?? [];
  const batchOptions = batches.map((b) => ({ value: b.id, label: b.name }));

  function submitClass(e: FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const result = await scheduleClass({
        batchId: cBatch,
        topicId: cTopic,
        startsAtLocal: cStart,
        durationMinutes: cDuration,
        joinUrl: cUrl,
      });
      setCErrors(result.errors);
      if (result.ok) {
        toast(labels.scheduled);
        setCTopic("");
        setCUrl("https://");
      }
    });
  }

  function submitRecording(e: FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const result = await saveRecording({
        batchId: rBatch,
        title: rTitle,
        videoUrl: rUrl,
        recordedOn: rDate,
        durationMinutes: rDuration,
        chapters: chapters.map(({ topicId, start }) => ({ topicId, start })),
      });
      setRErrors(result.errors);
      if (result.ok) {
        toast(labels.recordingSaved);
        setRTitle("");
        setRUrl("");
        setChapters([{ key: Date.now(), topicId: "", start: "0:00" }]);
      }
    });
  }

  const num = (value: number, set: (v: number) => void) => ({
    value: Number.isFinite(value) ? value : "",
    onChange: (e: ChangeEvent<HTMLInputElement>) => set(e.target.value === "" ? NaN : Number(e.target.value)),
  });

  return (
    <Tabs
      label={labels.liveTab}
      tabs={[
        {
          id: "live",
          label: labels.liveTab,
          content: (
            <form onSubmit={submitClass} noValidate className="mt-2 space-y-4">
              {cErrors.length > 0 && <ErrorSummary text={labels.errorSummary} />}
              <Select id="c-batch" label={labels.batch} placeholder={labels.chooseBatch} value={cBatch} onChange={(e) => { setCBatch(e.target.value); setCTopic(""); }} options={batchOptions} error={cErrors.includes("batch") ? labels.errors.batch : undefined} />
              <Select id="c-topic" label={labels.topic} placeholder={labels.chooseTopic} value={cTopic} disabled={!cBatch} onChange={(e) => setCTopic(e.target.value)} options={topicsOf(cBatch).map(([value, label]) => ({ value, label }))} error={cErrors.includes("topic") ? labels.errors.topic : undefined} />
              <TextInput id="c-start" type="datetime-local" label={labels.start} hint={labels.startHint} value={cStart} onChange={(e) => setCStart(e.target.value)} error={cErrors.includes("start") ? labels.errors.start : undefined} />
              <TextInput id="c-duration" type="number" inputMode="numeric" min={10} max={240} label={labels.duration} {...num(cDuration, setCDuration)} error={cErrors.includes("duration") ? labels.errors.duration : undefined} />
              <TextInput id="c-url" type="url" inputMode="url" label={labels.joinUrl} hint={labels.joinHint} value={cUrl} onChange={(e) => setCUrl(e.target.value)} error={cErrors.includes("url") ? labels.errors.url : undefined} />
              <Button type="submit" variant="primary" size="lg" full disabled={pending}>
                {pending ? labels.saving : labels.scheduleClass}
              </Button>
            </form>
          ),
        },
        {
          id: "recording",
          label: labels.recordingTab,
          content: (
            <form onSubmit={submitRecording} noValidate className="mt-2 space-y-4">
              {rErrors.length > 0 && <ErrorSummary text={labels.errorSummary} />}
              <Select id="r-batch" label={labels.batch} placeholder={labels.chooseBatch} value={rBatch} onChange={(e) => setRBatch(e.target.value)} options={batchOptions} error={rErrors.includes("batch") ? labels.errors.batch : undefined} />
              <TextInput id="r-title" label={labels.title} value={rTitle} onChange={(e) => setRTitle(e.target.value)} error={rErrors.includes("title") ? labels.errors.title : undefined} />
              <TextInput id="r-url" type="url" inputMode="url" label={labels.videoUrl} hint={labels.videoHint} value={rUrl} onChange={(e) => setRUrl(e.target.value)} error={rErrors.includes("url") ? labels.errors.url : undefined} />
              <div className="grid grid-cols-2 gap-3">
                <TextInput id="r-date" type="date" label={labels.recordedOn} value={rDate} onChange={(e) => setRDate(e.target.value)} error={rErrors.includes("date") ? labels.errors.date : undefined} />
                <TextInput id="r-duration" type="number" inputMode="numeric" min={1} max={600} label={labels.duration} {...num(rDuration, setRDuration)} error={rErrors.includes("duration") ? labels.errors.duration : undefined} />
              </div>
              <fieldset>
                <legend className="font-medium">{labels.chapters}</legend>
                <p className="text-sm">{labels.chaptersHint}</p>
                <ol className="mt-2 space-y-3">
                  {chapters.map((c, i) => (
                    <li key={c.key} className="flex items-end gap-2 border-b border-rule pb-3">
                      <Select
                        id={`r-ch-topic-${c.key}`}
                        label={labels.topic}
                        placeholder={labels.chooseTopic}
                        value={c.topicId}
                        disabled={!rBatch}
                        onChange={(e) => setChapters((list) => list.map((x) => (x.key === c.key ? { ...x, topicId: e.target.value } : x)))}
                        options={topicsOf(rBatch).map(([value, label]) => ({ value, label }))}
                        className="min-w-0 flex-1"
                      />
                      <TextInput
                        id={`r-ch-start-${c.key}`}
                        label={labels.chapterStart}
                        inputMode="numeric"
                        value={c.start}
                        onChange={(e) => setChapters((list) => list.map((x) => (x.key === c.key ? { ...x, start: e.target.value } : x)))}
                        className="w-28 shrink-0 [&_input]:tabular-nums"
                      />
                      {chapters.length > 1 && (
                        <Button
                          variant="ghost"
                          className="shrink-0 px-2"
                          aria-label={`${labels.removeChapter} ${i + 1}`}
                          onClick={() => setChapters((list) => list.filter((x) => x.key !== c.key))}
                        >
                          <X aria-hidden className="size-5" />
                        </Button>
                      )}
                    </li>
                  ))}
                </ol>
                {rErrors.includes("chapters") && <p className="mt-2 text-sm font-semibold">{labels.errors.chapters}</p>}
                <Button className="mt-3" onClick={() => setChapters((list) => [...list, { key: Date.now(), topicId: "", start: "" }])}>
                  <Plus aria-hidden className="size-5" />
                  {labels.addChapter}
                </Button>
              </fieldset>
              <Button type="submit" variant="primary" size="lg" full disabled={pending}>
                {pending ? labels.saving : labels.saveRecording}
              </Button>
            </form>
          ),
        },
      ]}
    />
  );
}
