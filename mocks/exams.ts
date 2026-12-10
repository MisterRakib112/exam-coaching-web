import type { Exam } from "@/types";

// Relative to MOCK_NOW (2026-12-11 10:30 Dhaka): two finished, one live, one upcoming.
// The SSC batch's medium is Bangla, so every paper uses the "-bn" questions.
// mocks/index.ts checks that each exam's questions match its batch's medium.
export const exams: Exam[] = [
  {
    id: "e-phy-01",
    title: { bn: "পদার্থবিজ্ঞান সাপ্তাহিক পরীক্ষা ১ — গতি ও বল", en: "Physics Weekly Test 1 — Motion and Force" },
    batchId: "b-ssc-2027",
    subjectId: "sub-ssc-phy",
    questionIds: ["q-phy-01-bn", "q-phy-02-bn", "q-phy-03-bn", "q-phy-04-bn", "q-phy-05-bn", "q-phy-06-bn", "q-phy-07-bn", "q-phy-08-bn"],
    durationMinutes: 20,
    totalMarks: 8,
    negativeMark: 0.25,
    startsAt: "2026-12-04T10:00:00+06:00",
    endsAt: "2026-12-04T10:30:00+06:00",
  },
  {
    id: "e-hm-01",
    title: { bn: "উচ্চতর গণিত মডেল টেস্ট ১", en: "Higher Math Model Test 1" },
    batchId: "b-ssc-2027",
    subjectId: "sub-ssc-hmath",
    questionIds: ["q-hm-01-bn", "q-hm-02-bn", "q-hm-03-bn", "q-hm-04-bn", "q-hm-05-bn", "q-hm-06-bn", "q-hm-07-bn"],
    durationMinutes: 15,
    totalMarks: 7,
    negativeMark: 0,
    startsAt: "2026-12-08T16:00:00+06:00",
    endsAt: "2026-12-08T16:30:00+06:00",
  },
  {
    id: "e-chem-01",
    title: { bn: "রসায়ন লাইভ পরীক্ষা — পদার্থের গঠন ও মোল", en: "Chemistry Live Test — Matter and the Mole" },
    batchId: "b-ssc-2027",
    subjectId: "sub-ssc-chem",
    questionIds: ["q-chem-01-bn", "q-chem-02-bn", "q-chem-03-bn", "q-chem-04-bn", "q-chem-05-bn", "q-chem-06-bn", "q-chem-07-bn"],
    durationMinutes: 15,
    totalMarks: 7,
    negativeMark: 0.25,
    startsAt: "2026-12-11T10:00:00+06:00",
    endsAt: "2026-12-11T11:00:00+06:00",
  },
  {
    id: "e-phy-02",
    title: { bn: "পদার্থবিজ্ঞান সাপ্তাহিক পরীক্ষা ২ — কাজ, ক্ষমতা ও শক্তি", en: "Physics Weekly Test 2 — Work, Power and Energy" },
    batchId: "b-ssc-2027",
    subjectId: "sub-ssc-phy",
    questionIds: ["q-phy-09-bn", "q-phy-10-bn", "q-phy-11-bn", "q-phy-12-bn"],
    durationMinutes: 10,
    totalMarks: 4,
    negativeMark: 0,
    startsAt: "2026-12-18T10:00:00+06:00",
    endsAt: "2026-12-18T10:30:00+06:00",
  },
];
