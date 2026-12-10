import type { Batch } from "@/types";

export const batches: Batch[] = [
  {
    id: "b-ssc-2027",
    name: { bn: "এসএসসি ২০২৭ — বিজ্ঞান", en: "SSC 2027 — Science" },
    level: "SSC",
    year: 2027,
    medium: "bn",
    subjectIds: ["sub-ssc-phy", "sub-ssc-chem", "sub-ssc-hmath"],
    teacherIds: ["u-t01", "u-t02"],
  },
  {
    id: "b-hsc-2026",
    name: { bn: "এইচএসসি ২০২৬ — বিজ্ঞান (ইংলিশ ভার্সন)", en: "HSC 2026 — Science (English Version)" },
    level: "HSC",
    year: 2026,
    medium: "en",
    subjectIds: ["sub-hsc-phy1"],
    teacherIds: ["u-t01"],
  },
];
