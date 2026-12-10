/**
 * English dictionary. Its shape defines the `Dictionary` type, so every
 * key added here must also be added to bn.ts or the build fails.
 *
 * Rule: one word per action. Reuse `actions.*` everywhere instead of
 * inventing a new label for the same thing.
 */
export const en = {
  app: {
    name: "Exam Coaching",
    tagline: "Take the exam, see your result, fix weak topics.",
  },
  language: {
    label: "Language",
    bn: "বাংলা",
    en: "English",
  },
  nav: {
    home: "Home",
    exams: "Exams",
    results: "Results",
    practice: "Practice",
    profile: "Profile",
  },
  roles: {
    student: "Student",
    teacher: "Teacher",
    admin: "Admin",
  },
  actions: {
    startExam: "Start exam",
    submit: "Submit",
    next: "Next",
    previous: "Previous",
    seeResult: "See result",
    practice: "Practice",
    retake: "Retake",
    back: "Back",
  },
  exam: {
    live: "Live",
    upcoming: "Upcoming",
    finished: "Finished",
    questions: "Questions",
    marks: "Marks",
    duration: "Duration",
    minutes: "min",
    timeLeft: "Time left",
    negativeMark: "Negative mark",
  },
  result: {
    score: "Score",
    rank: "Rank",
    roll: "Roll",
    name: "Name",
    correct: "Correct",
    wrong: "Wrong",
    skipped: "Skipped",
    explanation: "Explanation",
    weakTopics: "Weak topics",
    meritList: "Merit list",
    you: "You",
    friend: "Friend",
  },
};

type Widen<T> = { [K in keyof T]: T[K] extends string ? string : Widen<T[K]> };

export type Dictionary = Widen<typeof en>;
