import type { Announcement, LiveClass, Recording } from "@/types";

/** Live classes. lc-1 is running now (MOCK_NOW 11 Dec 10:30). Join links are mock. */
export const liveClasses: LiveClass[] = [
  {
    id: "lc-0",
    batchId: "b-ssc-2027",
    teacherId: "u-t01",
    topicId: "t-phy-accel",
    startsAt: "2026-12-03T19:00:00+06:00",
    durationMinutes: 60,
    joinUrl: "https://meet.example.com/ssc-physics-motion",
  },
  {
    id: "lc-1",
    batchId: "b-ssc-2027",
    teacherId: "u-t01",
    topicId: "t-phy-work",
    startsAt: "2026-12-11T10:15:00+06:00",
    durationMinutes: 60,
    joinUrl: "https://meet.example.com/ssc-physics-work",
  },
  {
    id: "lc-2",
    batchId: "b-ssc-2027",
    teacherId: "u-t02",
    topicId: "t-chem-mole",
    startsAt: "2026-12-12T19:00:00+06:00",
    durationMinutes: 60,
    joinUrl: "https://meet.example.com/ssc-chemistry-mole",
  },
  {
    id: "lc-3",
    batchId: "b-hsc-2026",
    teacherId: "u-t01",
    topicId: "t-hsc-vector-basics",
    startsAt: "2026-12-13T18:00:00+06:00",
    durationMinutes: 60,
    joinUrl: "https://meet.example.com/hsc-vectors",
  },
];

/** Recorded classes, split into topic chapters. Empty videoUrl = placeholder player. */
export const recordings: Recording[] = [
  {
    id: "rec-1",
    batchId: "b-ssc-2027",
    teacherId: "u-t01",
    title: { bn: "গতি — পুরো অধ্যায়", en: "Motion — the whole chapter" },
    recordedAt: "2026-12-03T19:00:00+06:00",
    durationSec: 2400,
    videoUrl: "",
    chapters: [
      { topicId: "t-phy-speed", startSec: 0 },
      { topicId: "t-phy-accel", startSec: 750 },
      { topicId: "t-phy-equations", startSec: 1450 },
    ],
  },
  {
    id: "rec-2",
    batchId: "b-ssc-2027",
    teacherId: "u-t01",
    title: { bn: "বীজগাণিতিক রাশি", en: "Algebraic expressions" },
    recordedAt: "2026-12-05T19:00:00+06:00",
    durationSec: 1800,
    videoUrl: "",
    chapters: [
      { topicId: "t-hm-polynomial", startSec: 0 },
      { topicId: "t-hm-factor", startSec: 920 },
    ],
  },
  {
    id: "rec-3",
    batchId: "b-ssc-2027",
    teacherId: "u-t02",
    title: { bn: "পদার্থের গঠন", en: "Structure of matter" },
    recordedAt: "2026-11-28T19:00:00+06:00",
    durationSec: 2100,
    videoUrl: "",
    chapters: [
      { topicId: "t-chem-atom", startSec: 0 },
      { topicId: "t-chem-config", startSec: 605 },
      { topicId: "t-chem-isotope", startSec: 1300 },
    ],
  },
];

/** Teacher messages to a batch, in the language the teacher wrote them. */
export const announcements: Announcement[] = [
  {
    id: "an-1",
    batchId: "b-ssc-2027",
    teacherId: "u-t01",
    message:
      "আগামী ১৮ ডিসেম্বর সকাল ১০টায় পদার্থবিজ্ঞান সাপ্তাহিক পরীক্ষা ২। চতুর্থ অধ্যায় (কাজ, ক্ষমতা ও শক্তি) ভালো করে পড়ে এসো।",
    createdAt: "2026-12-10T18:00:00+06:00",
  },
  {
    id: "an-2",
    batchId: "b-ssc-2027",
    teacherId: "u-t02",
    message: "আজ সকাল ১০টা থেকে ১১টা পর্যন্ত রসায়ন লাইভ পরীক্ষা। সময়মতো জমা দিও।",
    createdAt: "2026-12-11T08:00:00+06:00",
  },
  {
    id: "an-3",
    batchId: "b-hsc-2026",
    teacherId: "u-t01",
    message: "The vectors worksheet is in the class group. We will solve it together on Sunday.",
    createdAt: "2026-12-09T17:00:00+06:00",
  },
];
