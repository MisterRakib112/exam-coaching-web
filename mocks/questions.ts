import type { Difficulty, Language, Question } from "@/types";

/*
 * MCQ bank. Every Question is in ONE language; text may contain inline
 * KaTeX between `$…$`. Option ids are "a"–"d".
 *
 * Authoring helpers:
 *   bilingual() — writes a bn/en pair side by side and emits two
 *                 Questions, "<id>-bn" and "<id>-en", sharing a pairId.
 *   single()    — emits one Question with no translation.
 */

/** Authoring only: a plain string is the same in both languages (e.g. pure LaTeX). */
type Text = string | Record<Language, string>;
const pick = (t: Text, lang: Language) => (typeof t === "string" ? t : t[lang]);

const OPTION_IDS = ["a", "b", "c", "d"] as const;
type OptionId = (typeof OPTION_IDS)[number];

interface Draft<T> {
  id: string;
  topicId: string;
  difficulty: Difficulty;
  marks?: number;
  stem: T;
  options: [T, T, T, T];
  answer: OptionId;
  explanation: T;
}

function build(q: Draft<Text>, language: Language, id: string, pairId?: string): Question {
  return {
    id,
    language,
    ...(pairId ? { pairId } : {}),
    topicId: q.topicId,
    difficulty: q.difficulty,
    marks: q.marks ?? 1,
    stem: pick(q.stem, language),
    options: q.options.map((text, i) => ({ id: OPTION_IDS[i], text: pick(text, language) })),
    correctOptionId: q.answer,
    explanation: pick(q.explanation, language),
  };
}

function bilingual(q: Draft<Text>): Question[] {
  const pairId = `pair-${q.id.replace(/^q-/, "")}`;
  return [build(q, "bn", `${q.id}-bn`, pairId), build(q, "en", `${q.id}-en`, pairId)];
}

function single(language: Language, q: Draft<string>): Question[] {
  return [build(q, language, `${q.id}-${language}`)];
}

export const questions: Question[] = [
  // ------------------------------------------------------------ SSC Physics
  bilingual({
    id: "q-phy-01",
    topicId: "t-phy-speed",
    difficulty: "easy",
    stem: {
      bn: "একটি গাড়ি ২ ঘণ্টায় ১২০ কিমি পথ অতিক্রম করে। গাড়িটির গড় দ্রুতি কত?",
      en: "A car covers 120 km in 2 hours. What is its average speed?",
    },
    options: [
      { bn: "৪০ কিমি/ঘণ্টা", en: "40 km/h" },
      { bn: "৬০ কিমি/ঘণ্টা", en: "60 km/h" },
      { bn: "১২০ কিমি/ঘণ্টা", en: "120 km/h" },
      { bn: "২৪০ কিমি/ঘণ্টা", en: "240 km/h" },
    ],
    answer: "b",
    explanation: {
      bn: "গড় দ্রুতি $v = \\dfrac{s}{t} = \\dfrac{120}{2} = 60$ কিমি/ঘণ্টা।",
      en: "Average speed $v = \\dfrac{s}{t} = \\dfrac{120}{2} = 60$ km/h.",
    },
  }),
  bilingual({
    id: "q-phy-02",
    topicId: "t-phy-speed",
    difficulty: "easy",
    stem: { bn: "নিচের কোনটি ভেক্টর রাশি?", en: "Which of the following is a vector quantity?" },
    options: [
      { bn: "দ্রুতি", en: "Speed" },
      { bn: "দূরত্ব", en: "Distance" },
      { bn: "বেগ", en: "Velocity" },
      { bn: "ভর", en: "Mass" },
    ],
    answer: "c",
    explanation: {
      bn: "বেগের মান ও দিক দুটোই আছে, তাই এটি ভেক্টর রাশি। দ্রুতি, দূরত্ব ও ভরের শুধু মান আছে।",
      en: "Velocity has both magnitude and direction, so it is a vector. Speed, distance and mass have magnitude only.",
    },
  }),
  bilingual({
    id: "q-phy-03",
    topicId: "t-phy-accel",
    difficulty: "medium",
    stem: {
      bn: "স্থির অবস্থা থেকে একটি বস্তু ৫ সেকেন্ডে $20\\ \\text{m s}^{-1}$ বেগ প্রাপ্ত হলে এর ত্বরণ কত?",
      en: "Starting from rest, a body reaches $20\\ \\text{m s}^{-1}$ in 5 seconds. What is its acceleration?",
    },
    options: [
      "$2\\ \\text{m s}^{-2}$",
      "$5\\ \\text{m s}^{-2}$",
      "$4\\ \\text{m s}^{-2}$",
      "$100\\ \\text{m s}^{-2}$",
    ],
    answer: "c",
    explanation: {
      bn: "$a = \\dfrac{v - u}{t} = \\dfrac{20 - 0}{5} = 4\\ \\text{m s}^{-2}$",
      en: "$a = \\dfrac{v - u}{t} = \\dfrac{20 - 0}{5} = 4\\ \\text{m s}^{-2}$",
    },
  }),
  bilingual({
    id: "q-phy-04",
    topicId: "t-phy-accel",
    difficulty: "easy",
    stem: { bn: "ত্বরণের এসআই একক কোনটি?", en: "What is the SI unit of acceleration?" },
    options: ["$\\text{m s}^{-1}$", "$\\text{m s}^{-2}$", "$\\text{m}^2\\,\\text{s}^{-1}$", "$\\text{N}$"],
    answer: "b",
    explanation: {
      bn: "ত্বরণ = বেগের পরিবর্তন ÷ সময়, তাই একক $\\text{m s}^{-1} \\div \\text{s} = \\text{m s}^{-2}$।",
      en: "Acceleration = change in velocity ÷ time, so the unit is $\\text{m s}^{-1} \\div \\text{s} = \\text{m s}^{-2}$.",
    },
  }),
  bilingual({
    id: "q-phy-05",
    topicId: "t-phy-equations",
    difficulty: "easy",
    stem: { bn: "$v = u + at$ সমীকরণে $u$ কী নির্দেশ করে?", en: "In $v = u + at$, what does $u$ stand for?" },
    options: [
      { bn: "আদিবেগ", en: "Initial velocity" },
      { bn: "শেষবেগ", en: "Final velocity" },
      { bn: "ত্বরণ", en: "Acceleration" },
      { bn: "সময়", en: "Time" },
    ],
    answer: "a",
    explanation: {
      bn: "$u$ = আদিবেগ, $v$ = শেষবেগ, $a$ = ত্বরণ, $t$ = সময়।",
      en: "$u$ = initial velocity, $v$ = final velocity, $a$ = acceleration, $t$ = time.",
    },
  }),
  bilingual({
    id: "q-phy-06",
    topicId: "t-phy-equations",
    difficulty: "medium",
    stem: {
      bn: "একটি বস্তু $10\\ \\text{m s}^{-1}$ আদিবেগে $2\\ \\text{m s}^{-2}$ সমত্বরণে চলছে। ৫ সেকেন্ড পর এর বেগ কত?",
      en: "A body moves with initial velocity $10\\ \\text{m s}^{-1}$ and uniform acceleration $2\\ \\text{m s}^{-2}$. What is its velocity after 5 seconds?",
    },
    options: [
      "$15\\ \\text{m s}^{-1}$",
      "$20\\ \\text{m s}^{-1}$",
      "$25\\ \\text{m s}^{-1}$",
      "$50\\ \\text{m s}^{-1}$",
    ],
    answer: "b",
    explanation: {
      bn: "$v = u + at = 10 + 2 \\times 5 = 20\\ \\text{m s}^{-1}$",
      en: "$v = u + at = 10 + 2 \\times 5 = 20\\ \\text{m s}^{-1}$",
    },
  }),
  bilingual({
    id: "q-phy-07",
    topicId: "t-phy-newton",
    difficulty: "medium",
    stem: {
      bn: "৫ কেজি ভরের একটি বস্তুর ওপর ২০ নিউটন বল প্রয়োগ করলে এর ত্বরণ কত হবে?",
      en: "A force of 20 N acts on a body of mass 5 kg. What is its acceleration?",
    },
    options: [
      "$0.25\\ \\text{m s}^{-2}$",
      "$25\\ \\text{m s}^{-2}$",
      "$100\\ \\text{m s}^{-2}$",
      "$4\\ \\text{m s}^{-2}$",
    ],
    answer: "d",
    explanation: {
      bn: "নিউটনের দ্বিতীয় সূত্র: $F = ma \\Rightarrow a = \\dfrac{F}{m} = \\dfrac{20}{5} = 4\\ \\text{m s}^{-2}$",
      en: "Newton's second law: $F = ma \\Rightarrow a = \\dfrac{F}{m} = \\dfrac{20}{5} = 4\\ \\text{m s}^{-2}$",
    },
  }),
  bilingual({
    id: "q-phy-08",
    topicId: "t-phy-momentum",
    difficulty: "easy",
    stem: {
      bn: "২ কেজি ভরের একটি বস্তু $3\\ \\text{m s}^{-1}$ বেগে চললে এর ভরবেগ কত?",
      en: "A 2 kg body moves at $3\\ \\text{m s}^{-1}$. What is its momentum?",
    },
    options: [
      "$1.5\\ \\text{kg m s}^{-1}$",
      "$5\\ \\text{kg m s}^{-1}$",
      "$6\\ \\text{kg m s}^{-1}$",
      "$9\\ \\text{kg m s}^{-1}$",
    ],
    answer: "c",
    explanation: {
      bn: "$p = mv = 2 \\times 3 = 6\\ \\text{kg m s}^{-1}$",
      en: "$p = mv = 2 \\times 3 = 6\\ \\text{kg m s}^{-1}$",
    },
  }),
  bilingual({
    id: "q-phy-09",
    topicId: "t-phy-work",
    difficulty: "easy",
    stem: {
      bn: "১০ নিউটন বল প্রয়োগে একটি বস্তু বলের দিকে ৫ মিটার সরে গেলে কৃতকাজ কত?",
      en: "A 10 N force moves a body 5 m in the direction of the force. How much work is done?",
    },
    options: ["$2\\ \\text{J}$", "$15\\ \\text{J}$", "$50\\ \\text{J}$", "$500\\ \\text{J}$"],
    answer: "c",
    explanation: {
      bn: "$W = Fs = 10 \\times 5 = 50\\ \\text{J}$",
      en: "$W = Fs = 10 \\times 5 = 50\\ \\text{J}$",
    },
  }),
  bilingual({
    id: "q-phy-10",
    topicId: "t-phy-energy",
    difficulty: "easy",
    stem: {
      bn: "$m$ ভরের একটি বস্তু $v$ বেগে চললে এর গতিশক্তি কত?",
      en: "What is the kinetic energy of a body of mass $m$ moving with velocity $v$?",
    },
    options: ["$mv$", "$\\tfrac{1}{2}mv^2$", "$mv^2$", "$mgh$"],
    answer: "b",
    explanation: {
      bn: "গতিশক্তি $E_k = \\tfrac{1}{2}mv^2$। $mgh$ হলো বিভবশক্তি।",
      en: "Kinetic energy $E_k = \\tfrac{1}{2}mv^2$. $mgh$ is potential energy.",
    },
  }),
  bilingual({
    id: "q-phy-11",
    topicId: "t-phy-energy",
    difficulty: "medium",
    stem: {
      bn: "৫ কেজি ভরের একটি বস্তুকে ভূমি থেকে ২ মিটার উঁচুতে তোলা হলো। এর বিভবশক্তি কত? ($g = 9.8\\ \\text{m s}^{-2}$)",
      en: "A 5 kg body is lifted 2 m above the ground. What is its potential energy? ($g = 9.8\\ \\text{m s}^{-2}$)",
    },
    options: ["$10\\ \\text{J}$", "$49\\ \\text{J}$", "$98\\ \\text{J}$", "$196\\ \\text{J}$"],
    answer: "c",
    explanation: {
      bn: "$E_p = mgh = 5 \\times 9.8 \\times 2 = 98\\ \\text{J}$",
      en: "$E_p = mgh = 5 \\times 9.8 \\times 2 = 98\\ \\text{J}$",
    },
  }),
  bilingual({
    id: "q-phy-12",
    topicId: "t-phy-power",
    difficulty: "easy",
    stem: { bn: "ক্ষমতার এসআই একক কোনটি?", en: "What is the SI unit of power?" },
    options: [
      { bn: "ওয়াট", en: "Watt" },
      { bn: "জুল", en: "Joule" },
      { bn: "নিউটন", en: "Newton" },
      { bn: "পাস্কাল", en: "Pascal" },
    ],
    answer: "a",
    explanation: {
      bn: "ক্ষমতা = কাজ ÷ সময়, একক $\\text{J s}^{-1}$ বা ওয়াট ($\\text{W}$)।",
      en: "Power = work ÷ time, unit $\\text{J s}^{-1}$ or watt ($\\text{W}$).",
    },
  }),

  // ------------------------------------------------------------ SSC Higher Math
  bilingual({
    id: "q-hm-01",
    topicId: "t-hm-polynomial",
    difficulty: "easy",
    stem: { bn: "$P(x) = 2x^3 - x + 5$ বহুপদীর মাত্রা কত?", en: "What is the degree of $P(x) = 2x^3 - x + 5$?" },
    options: ["$1$", "$2$", "$3$", "$5$"],
    answer: "c",
    explanation: {
      bn: "চলকের সর্বোচ্চ ঘাত $3$, তাই মাত্রা $3$।",
      en: "The highest power of $x$ is $3$, so the degree is $3$.",
    },
  }),
  bilingual({
    id: "q-hm-02",
    topicId: "t-hm-factor",
    difficulty: "easy",
    stem: { bn: "$P(x) = x^2 - 5x + 6$ হলে $P(2)$ এর মান কত?", en: "If $P(x) = x^2 - 5x + 6$, what is $P(2)$?" },
    options: ["$0$", "$2$", "$6$", "$12$"],
    answer: "a",
    explanation: {
      bn: "$P(2) = 4 - 10 + 6 = 0$। তাই $(x - 2)$, $P(x)$ এর একটি উৎপাদক।",
      en: "$P(2) = 4 - 10 + 6 = 0$, so $(x - 2)$ is a factor of $P(x)$.",
    },
  }),
  bilingual({
    id: "q-hm-03",
    topicId: "t-hm-factor",
    difficulty: "medium",
    stem: { bn: "$(x - 1)$ নিচের কোন বহুপদীর উৎপাদক?", en: "$(x - 1)$ is a factor of which polynomial?" },
    options: ["$x^2 + 1$", "$x^2 - 1$", "$x^2 + x + 1$", "$x^2 + 2x + 3$"],
    answer: "b",
    explanation: {
      bn: "উৎপাদক উপপাদ্য: $P(1) = 0$ হতে হবে। $1^2 - 1 = 0$, তাই $x^2 - 1$।",
      en: "Factor theorem: we need $P(1) = 0$. $1^2 - 1 = 0$, so $x^2 - 1$.",
    },
  }),
  bilingual({
    id: "q-hm-04",
    topicId: "t-hm-trig-ratio",
    difficulty: "easy",
    stem: { bn: "$\\sin 30^\\circ$ এর মান কত?", en: "What is the value of $\\sin 30^\\circ$?" },
    options: ["$0$", "$\\tfrac{1}{2}$", "$\\tfrac{\\sqrt{3}}{2}$", "$1$"],
    answer: "b",
    explanation: { bn: "$\\sin 30^\\circ = \\tfrac{1}{2}$", en: "$\\sin 30^\\circ = \\tfrac{1}{2}$" },
  }),
  bilingual({
    id: "q-hm-05",
    topicId: "t-hm-trig-identity",
    difficulty: "easy",
    stem: { bn: "$\\sin^2\\theta + \\cos^2\\theta$ এর মান কত?", en: "What is $\\sin^2\\theta + \\cos^2\\theta$?" },
    options: ["$2$", "$0$", "$\\tan\\theta$", "$1$"],
    answer: "d",
    explanation: {
      bn: "এটি মৌলিক ত্রিকোণমিতিক অভেদ: যেকোনো $\\theta$ এর জন্য $\\sin^2\\theta + \\cos^2\\theta = 1$।",
      en: "This is the basic identity: $\\sin^2\\theta + \\cos^2\\theta = 1$ for every $\\theta$.",
    },
  }),
  bilingual({
    id: "q-hm-06",
    topicId: "t-hm-index",
    difficulty: "easy",
    stem: { bn: "$a \\neq 0$ হলে $a^0$ এর মান কত?", en: "If $a \\neq 0$, what is $a^0$?" },
    options: ["$0$", "$1$", "$a$", { bn: "অসংজ্ঞায়িত", en: "Undefined" }],
    answer: "b",
    explanation: {
      bn: "$a^0 = \\dfrac{a^n}{a^n} = 1$, যখন $a \\neq 0$।",
      en: "$a^0 = \\dfrac{a^n}{a^n} = 1$ when $a \\neq 0$.",
    },
  }),
  bilingual({
    id: "q-hm-07",
    topicId: "t-hm-log",
    difficulty: "medium",
    stem: { bn: "$\\log_2 8$ এর মান কত?", en: "What is $\\log_2 8$?" },
    options: ["$8$", "$4$", "$3$", "$2$"],
    answer: "c",
    explanation: {
      bn: "$2^3 = 8$, তাই $\\log_2 8 = 3$।",
      en: "$2^3 = 8$, so $\\log_2 8 = 3$.",
    },
  }),

  // ------------------------------------------------------------ SSC Chemistry
  bilingual({
    id: "q-chem-01",
    topicId: "t-chem-atom",
    difficulty: "easy",
    stem: { bn: "পরমাণুর নিউক্লিয়াসে কোন কণাগুলো থাকে?", en: "Which particles are found in the nucleus of an atom?" },
    options: [
      { bn: "ইলেকট্রন ও প্রোটন", en: "Electrons and protons" },
      { bn: "প্রোটন ও নিউট্রন", en: "Protons and neutrons" },
      { bn: "ইলেকট্রন ও নিউট্রন", en: "Electrons and neutrons" },
      { bn: "শুধু ইলেকট্রন", en: "Electrons only" },
    ],
    answer: "b",
    explanation: {
      bn: "নিউক্লিয়াসে প্রোটন ও নিউট্রন থাকে; ইলেকট্রন নিউক্লিয়াসের চারপাশে ঘোরে।",
      en: "The nucleus holds protons and neutrons; electrons move around it.",
    },
  }),
  bilingual({
    id: "q-chem-02",
    topicId: "t-chem-config",
    difficulty: "medium",
    stem: {
      bn: "সোডিয়ামের ($\\text{Na}$, পারমাণবিক সংখ্যা ১১) ইলেকট্রন বিন্যাস কোনটি?",
      en: "What is the electron configuration of sodium ($\\text{Na}$, atomic number 11)?",
    },
    options: [
      "$1s^2\\,2s^2\\,2p^6\\,3s^1$",
      "$1s^2\\,2s^2\\,2p^7$",
      "$1s^2\\,2s^2\\,2p^6\\,3s^2$",
      "$1s^2\\,2s^1\\,2p^6\\,3s^2$",
    ],
    answer: "a",
    explanation: {
      bn: "১১টি ইলেকট্রন: $2 + 2 + 6 + 1$। $2p$ অরবিটালে সর্বোচ্চ ৬টি ইলেকট্রন থাকতে পারে।",
      en: "11 electrons: $2 + 2 + 6 + 1$. A $2p$ subshell holds at most 6 electrons.",
    },
  }),
  bilingual({
    id: "q-chem-03",
    topicId: "t-chem-isotope",
    difficulty: "easy",
    stem: { bn: "একই মৌলের আইসোটোপগুলোর মধ্যে কোনটি ভিন্ন?", en: "What differs between isotopes of the same element?" },
    options: [
      { bn: "প্রোটন সংখ্যা", en: "Number of protons" },
      { bn: "ইলেকট্রন সংখ্যা", en: "Number of electrons" },
      { bn: "নিউট্রন সংখ্যা", en: "Number of neutrons" },
      { bn: "পারমাণবিক সংখ্যা", en: "Atomic number" },
    ],
    answer: "c",
    explanation: {
      bn: "আইসোটোপের প্রোটন সংখ্যা একই কিন্তু নিউট্রন সংখ্যা ভিন্ন, তাই ভরসংখ্যা ভিন্ন।",
      en: "Isotopes have the same number of protons but different numbers of neutrons, so different mass numbers.",
    },
  }),
  bilingual({
    id: "q-chem-04",
    topicId: "t-chem-groups",
    difficulty: "easy",
    stem: { bn: "আধুনিক পর্যায় সারণিতে কয়টি গ্রুপ আছে?", en: "How many groups are there in the modern periodic table?" },
    options: [
      { bn: "৭", en: "7" },
      { bn: "৮", en: "8" },
      { bn: "১৬", en: "16" },
      { bn: "১৮", en: "18" },
    ],
    answer: "d",
    explanation: {
      bn: "আধুনিক পর্যায় সারণিতে ১৮টি গ্রুপ ও ৭টি পর্যায় আছে।",
      en: "The modern periodic table has 18 groups and 7 periods.",
    },
  }),
  bilingual({
    id: "q-chem-05",
    topicId: "t-chem-families",
    difficulty: "easy",
    stem: { bn: "নিচের কোনটি নিষ্ক্রিয় গ্যাস?", en: "Which of these is a noble gas?" },
    options: [
      { bn: "নাইট্রোজেন", en: "Nitrogen" },
      { bn: "অক্সিজেন", en: "Oxygen" },
      { bn: "আর্গন", en: "Argon" },
      { bn: "ক্লোরিন", en: "Chlorine" },
    ],
    answer: "c",
    explanation: {
      bn: "আর্গন গ্রুপ ১৮-এর মৌল; এর সর্ববহিঃস্থ শক্তিস্তর পূর্ণ, তাই এটি নিষ্ক্রিয়।",
      en: "Argon is in group 18; its outer shell is full, so it is unreactive.",
    },
  }),
  bilingual({
    id: "q-chem-06",
    topicId: "t-chem-mole",
    difficulty: "easy",
    stem: { bn: "১ মোল পদার্থে কতটি কণা থাকে?", en: "How many particles are in 1 mole of a substance?" },
    options: [
      "$6.022 \\times 10^{22}$",
      "$6.022 \\times 10^{23}$",
      "$3.011 \\times 10^{23}$",
      "$1.66 \\times 10^{-24}$",
    ],
    answer: "b",
    explanation: {
      bn: "অ্যাভোগাড্রো সংখ্যা $N_A = 6.022 \\times 10^{23}$।",
      en: "Avogadro's number $N_A = 6.022 \\times 10^{23}$.",
    },
  }),
  // Bangla only — no English version yet (exercises the no-pair case).
  single("bn", {
    id: "q-chem-07",
    topicId: "t-chem-molar-mass",
    difficulty: "easy",
    stem: "$\\text{H}_2\\text{O}$ এর আণবিক ভর কত?",
    options: ["$16$", "$17$", "$18$", "$20$"],
    answer: "c",
    explanation: "হাইড্রোজেনের পারমাণবিক ভর ১, অক্সিজেনের ১৬। তাই $2 \\times 1 + 16 = 18$।",
  }),
].flat();
