import type { Chapter } from "@/types";

export const chapters: Chapter[] = [
  // SSC Physics
  { id: "ch-phy-motion", subjectId: "sub-ssc-phy", order: 2, name: { bn: "গতি", en: "Motion" } },
  { id: "ch-phy-force", subjectId: "sub-ssc-phy", order: 3, name: { bn: "বল", en: "Force" } },
  { id: "ch-phy-energy", subjectId: "sub-ssc-phy", order: 4, name: { bn: "কাজ, ক্ষমতা ও শক্তি", en: "Work, Power and Energy" } },

  // SSC Chemistry
  { id: "ch-chem-matter", subjectId: "sub-ssc-chem", order: 3, name: { bn: "পদার্থের গঠন", en: "Structure of Matter" } },
  { id: "ch-chem-periodic", subjectId: "sub-ssc-chem", order: 4, name: { bn: "পর্যায় সারণি", en: "Periodic Table" } },
  { id: "ch-chem-mole", subjectId: "sub-ssc-chem", order: 6, name: { bn: "মোলের ধারণা ও রাসায়নিক গণনা", en: "Mole Concept and Chemical Calculations" } },

  // SSC Higher Mathematics
  { id: "ch-hm-algebra", subjectId: "sub-ssc-hmath", order: 2, name: { bn: "বীজগাণিতিক রাশি", en: "Algebraic Expressions" } },
  { id: "ch-hm-trig", subjectId: "sub-ssc-hmath", order: 8, name: { bn: "ত্রিকোণমিতি", en: "Trigonometry" } },
  { id: "ch-hm-explog", subjectId: "sub-ssc-hmath", order: 9, name: { bn: "সূচকীয় ও লগারিদমীয় ফাংশন", en: "Exponential and Logarithmic Functions" } },

  // HSC Physics 1st Paper
  { id: "ch-hsc-vector", subjectId: "sub-hsc-phy1", order: 2, name: { bn: "ভেক্টর", en: "Vectors" } },
];
