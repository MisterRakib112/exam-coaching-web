import type { User } from "@/types";

const SSC = "b-ssc-2027";
const HSC = "b-hsc-2026";

const generated: [string, string][] = [
  ["রহিম উদ্দিন", "Rahim Uddin"],
  ["করিম হোসেন", "Karim Hossain"],
  ["সুমাইয়া আক্তার", "Sumaiya Akter"],
  ["ফাহিম রহমান", "Fahim Rahman"],
  ["নাদিয়া ইসলাম", "Nadia Islam"],
  ["সিয়াম আহমেদ", "Siam Ahmed"],
  ["রিয়া দাস", "Riya Das"],
  ["অনিক সাহা", "Anik Saha"],
  ["তাহমিদ হাসান", "Tahmid Hasan"],
  ["লামিয়া খান", "Lamia Khan"],
  ["সাব্বির হোসেন", "Sabbir Hossain"],
  ["মেহজাবিন চৌধুরী", "Mehjabin Chowdhury"],
  ["অর্ণব রায়", "Arnob Roy"],
  ["পূজা সরকার", "Puja Sarkar"],
  ["জুবায়ের আলম", "Jubayer Alam"],
  ["তাসফিয়া নূর", "Tasfia Noor"],
  ["রিফাত করিম", "Rifat Karim"],
  ["ইশরাত জাহান", "Ishrat Jahan"],
];

/** Ids of the generated students (u-s15 … u-s32). */
export const generatedStudentIds = generated.map((_, i) => `u-s${String(15 + i).padStart(2, "0")}`);

export const users: User[] = [
  // Admin
  { id: "u-a01", phone: "01711000001", role: "admin", name: { bn: "শারমিন আক্তার", en: "Sharmin Akter" }, batchIds: [] },

  // Teachers
  { id: "u-t01", phone: "01811000011", role: "teacher", name: { bn: "কামরুল ইসলাম", en: "Kamrul Islam" }, batchIds: [SSC, HSC] },
  { id: "u-t02", phone: "01811000012", role: "teacher", name: { bn: "শিরিন সুলতানা", en: "Shirin Sultana" }, batchIds: [SSC] },

  // SSC 2027 students (u-s01 = current user, u-s02 = friend)
  { id: "u-s01", phone: "01911000101", role: "student", roll: "270101", name: { bn: "নুসরাত জাহান", en: "Nusrat Jahan" }, batchIds: [SSC] },
  { id: "u-s02", phone: "01911000102", role: "student", roll: "270102", name: { bn: "তানভীর হাসান", en: "Tanvir Hasan" }, batchIds: [SSC] },
  { id: "u-s03", phone: "01911000103", role: "student", roll: "270103", name: { bn: "ফারহানা আক্তার", en: "Farhana Akter" }, batchIds: [SSC] },
  { id: "u-s04", phone: "01911000104", role: "student", roll: "270104", name: { bn: "মাহমুদুল হাসান", en: "Mahmudul Hasan" }, batchIds: [SSC] },
  { id: "u-s05", phone: "01911000105", role: "student", roll: "270105", name: { bn: "সাদিয়া ইসলাম", en: "Sadia Islam" }, batchIds: [SSC] },
  { id: "u-s06", phone: "01911000106", role: "student", roll: "270106", name: { bn: "আরিফ হোসেন", en: "Arif Hossain" }, batchIds: [SSC] },
  { id: "u-s07", phone: "01911000107", role: "student", roll: "270107", name: { bn: "জান্নাতুল ফেরদৌস", en: "Jannatul Ferdous" }, batchIds: [SSC] },
  { id: "u-s08", phone: "01911000108", role: "student", roll: "270108", name: { bn: "রাকিবুল ইসলাম", en: "Rakibul Islam" }, batchIds: [SSC] },
  { id: "u-s09", phone: "01911000109", role: "student", roll: "270109", name: { bn: "তাসনিম রহমান", en: "Tasnim Rahman" }, batchIds: [SSC] },
  { id: "u-s10", phone: "01911000110", role: "student", roll: "270110", name: { bn: "ইমরান খান", en: "Imran Khan" }, batchIds: [SSC] },
  { id: "u-s11", phone: "01911000111", role: "student", roll: "270111", name: { bn: "মিম আক্তার", en: "Mim Akter" }, batchIds: [SSC] },
  { id: "u-s12", phone: "01911000112", role: "student", roll: "270112", name: { bn: "শাকিল আহমেদ", en: "Shakil Ahmed" }, batchIds: [SSC] },

  // 18 more SSC 2027 students so merit lists and leaderboards have a real
  // "top 10 … gap … your rows" shape. Their answers are generated in answers.ts.
  ...generated.map(([bn, en], i) => ({
    id: `u-s${String(15 + i).padStart(2, "0")}`,
    phone: `019110001${15 + i}`,
    role: "student" as const,
    roll: String(270113 + i),
    name: { bn, en },
    batchIds: [SSC],
  })),

  // HSC 2026 students
  { id: "u-s13", phone: "01911000113", role: "student", roll: "260201", name: { bn: "আয়েশা সিদ্দিকা", en: "Ayesha Siddika" }, batchIds: [HSC] },
  { id: "u-s14", phone: "01911000114", role: "student", roll: "260202", name: { bn: "নাফিস ইকবাল", en: "Nafis Iqbal" }, batchIds: [HSC] },
];
