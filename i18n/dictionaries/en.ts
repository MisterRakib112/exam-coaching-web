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
    main: "Main menu",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    home: "Home",
    exams: "Exams",
    results: "Results",
    practice: "Practice",
    profile: "Profile",
    questionBank: "Question bank",
    batches: "Batches",
    users: "Users",
    syllabus: "Syllabus",
  },
  common: {
    welcome: "Welcome",
    loading: "Loading…",
    comingSoon: "This screen is coming soon.",
    batch: "Batch",
    close: "Close",
    errorTitle: "Something went wrong",
    errorMessage: "This page could not load. Try again, or go back to your home page.",
    tryAgain: "Try again",
    goHome: "Go to home",
  },
  auth: {
    title: "Log in",
    intro: "Use the phone number your coaching centre registered.",
    phone: "Phone number",
    phoneHint: "11 digits, for example 01712345678",
    password: "Password",
    showPassword: "Show password",
    hidePassword: "Hide password",
    loggingIn: "Logging in…",
    demoTitle: "Demo accounts",
    demoNote: "This is a demo with no real accounts. Every demo account uses the password {password}.",
    errors: {
      invalidPhone: "Enter an 11-digit phone number that starts with 01.",
      passwordRequired: "Enter your password.",
      wrongCredentials: "The phone number or password is wrong.",
    },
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
    logIn: "Log in",
    logOut: "Log out",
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
