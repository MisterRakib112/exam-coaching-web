import type { Topic } from "@/types";

export const topics: Topic[] = [
  // Physics — Motion
  { id: "t-phy-speed", chapterId: "ch-phy-motion", name: { bn: "দ্রুতি ও বেগ", en: "Speed and velocity" } },
  { id: "t-phy-accel", chapterId: "ch-phy-motion", name: { bn: "ত্বরণ", en: "Acceleration" } },
  { id: "t-phy-equations", chapterId: "ch-phy-motion", name: { bn: "গতির সমীকরণ", en: "Equations of motion" } },
  // Physics — Force
  { id: "t-phy-newton", chapterId: "ch-phy-force", name: { bn: "নিউটনের গতিসূত্র", en: "Newton's laws of motion" } },
  { id: "t-phy-momentum", chapterId: "ch-phy-force", name: { bn: "ভরবেগ", en: "Momentum" } },
  { id: "t-phy-friction", chapterId: "ch-phy-force", name: { bn: "ঘর্ষণ", en: "Friction" } },
  // Physics — Work, power, energy
  { id: "t-phy-work", chapterId: "ch-phy-energy", name: { bn: "কাজ", en: "Work" } },
  { id: "t-phy-energy", chapterId: "ch-phy-energy", name: { bn: "গতিশক্তি ও বিভবশক্তি", en: "Kinetic and potential energy" } },
  { id: "t-phy-power", chapterId: "ch-phy-energy", name: { bn: "ক্ষমতা", en: "Power" } },

  // Chemistry — Structure of matter
  { id: "t-chem-atom", chapterId: "ch-chem-matter", name: { bn: "পরমাণুর গঠন", en: "Atomic structure" } },
  { id: "t-chem-config", chapterId: "ch-chem-matter", name: { bn: "ইলেকট্রন বিন্যাস", en: "Electron configuration" } },
  { id: "t-chem-isotope", chapterId: "ch-chem-matter", name: { bn: "আইসোটোপ", en: "Isotopes" } },
  // Chemistry — Periodic table
  { id: "t-chem-groups", chapterId: "ch-chem-periodic", name: { bn: "গ্রুপ ও পর্যায়", en: "Groups and periods" } },
  { id: "t-chem-families", chapterId: "ch-chem-periodic", name: { bn: "মৌলের পরিবার", en: "Element families" } },
  // Chemistry — Mole concept
  { id: "t-chem-mole", chapterId: "ch-chem-mole", name: { bn: "মোল", en: "The mole" } },
  { id: "t-chem-molar-mass", chapterId: "ch-chem-mole", name: { bn: "আণবিক ভর", en: "Molecular mass" } },

  // Higher Math — Algebraic expressions
  { id: "t-hm-polynomial", chapterId: "ch-hm-algebra", name: { bn: "বহুপদী", en: "Polynomials" } },
  { id: "t-hm-factor", chapterId: "ch-hm-algebra", name: { bn: "উৎপাদক উপপাদ্য", en: "Factor theorem" } },
  // Higher Math — Trigonometry
  { id: "t-hm-trig-ratio", chapterId: "ch-hm-trig", name: { bn: "ত্রিকোণমিতিক অনুপাত", en: "Trigonometric ratios" } },
  { id: "t-hm-trig-identity", chapterId: "ch-hm-trig", name: { bn: "ত্রিকোণমিতিক অভেদ", en: "Trigonometric identities" } },
  // Higher Math — Exponential and logarithmic
  { id: "t-hm-index", chapterId: "ch-hm-explog", name: { bn: "সূচক", en: "Indices" } },
  { id: "t-hm-log", chapterId: "ch-hm-explog", name: { bn: "লগারিদম", en: "Logarithms" } },

  // HSC Physics — Vectors
  { id: "t-hsc-vector-basics", chapterId: "ch-hsc-vector", name: { bn: "ভেক্টরের মৌলিক ধারণা", en: "Vector basics" } },
  { id: "t-hsc-vector-product", chapterId: "ch-hsc-vector", name: { bn: "ভেক্টর গুণন", en: "Vector products" } },
];
