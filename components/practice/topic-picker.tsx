"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/field";

export interface PickerSubject {
  id: string;
  name: string;
  chapters: { id: string; name: string; topics: { id: string; name: string }[] }[];
}

/** Subject → chapter → topic, then Start practice (the screen's one primary button). */
export function TopicPicker({
  lang,
  subjects,
  labels,
}: {
  lang: string;
  subjects: PickerSubject[];
  labels: {
    subject: string;
    chapter: string;
    topic: string;
    chooseSubject: string;
    chooseChapter: string;
    chooseTopic: string;
    start: string;
    pickFirst: string;
  };
}) {
  const router = useRouter();
  const [subjectId, setSubjectId] = useState("");
  const [chapterId, setChapterId] = useState("");
  const [topicId, setTopicId] = useState("");
  const subject = subjects.find((s) => s.id === subjectId);
  const chapter = subject?.chapters.find((c) => c.id === chapterId);

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (topicId) router.push(`/${lang}/student/practice/${topicId}`);
      }}
    >
      <Select
        id="pick-subject"
        label={labels.subject}
        placeholder={labels.chooseSubject}
        value={subjectId}
        onChange={(e) => {
          setSubjectId(e.target.value);
          setChapterId("");
          setTopicId("");
        }}
        options={subjects.map((s) => ({ value: s.id, label: s.name }))}
      />
      <Select
        id="pick-chapter"
        label={labels.chapter}
        placeholder={labels.chooseChapter}
        value={chapterId}
        disabled={!subject}
        onChange={(e) => {
          setChapterId(e.target.value);
          setTopicId("");
        }}
        options={(subject?.chapters ?? []).map((c) => ({ value: c.id, label: c.name }))}
      />
      <Select
        id="pick-topic"
        label={labels.topic}
        placeholder={labels.chooseTopic}
        value={topicId}
        disabled={!chapter}
        onChange={(e) => setTopicId(e.target.value)}
        options={(chapter?.topics ?? []).map((t) => ({ value: t.id, label: t.name }))}
      />
      <Button type="submit" variant="primary" size="lg" full disabled={!topicId} aria-describedby="pick-hint">
        {labels.start}
      </Button>
      {!topicId && (
        <p id="pick-hint" className="text-sm">
          {labels.pickFirst}
        </p>
      )}
    </form>
  );
}
