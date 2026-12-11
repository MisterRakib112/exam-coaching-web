# Build plan: exam coaching system frontend

This file is the task list for building the whole frontend with mock data.
Work through it from top to bottom. The checkboxes are the progress record:
tick a task (`- [x]`) only after it passes the checks below.

## Rules for the autonomous build

1. Do the tasks in order. Do not stop to ask me for approval between tasks.
2. Read CLAUDE.md and follow it on every task (colours, fonts, Bangla and
   English, mobile first, one primary button per screen, all data through
   `lib/api.ts`).
3. After each task:
   - run `npm run lint` and `npm run build`, and fix every error;
   - open the new pages at 360px width in both `/bn` and `/en` and fix
     anything that overflows or breaks;
   - tick the task in this file;
   - commit with the message `task NN: short description` and push to `main`.
4. If something is unclear, make the simplest sensible choice, write it under
   "Decisions" at the bottom of this file, and keep going. Only stop if you
   are truly blocked (for example, a package will not install).
5. If your context is getting full, finish the current task, commit, and
   continue. This file is your memory: the next unticked task is where to
   resume.
6. Keep components small and reusable (put shared UI in `components/`).
   Every user-facing word goes in the i18n dictionaries, in both languages.
7. Every page needs a loading state, an empty state that tells the user what
   to do, and an error state.
8. No real backend. Writes (new question, new exam, enrolment, answers) go
   through `lib/api.ts` into a mock store. Pick the simplest approach that
   keeps components calling `lib/api.ts`, and record it under "Decisions".

All routes below sit under `/[lang]` (`/bn/...` or `/en/...`).

---

## Part A: shell and login

- [x] **01 · Shared UI kit.** `components/ui`: Button (primary, secondary,
  ghost), TextInput, Select, Checkbox, Radio, Tabs, Badge, RuledList and
  RuledRow (the merit-list row style), EmptyState, Spinner, Dialog,
  Toast, ProgressBar. Install KaTeX and add a `<MathText>` component that
  renders `$...$` inside Bangla or English text.
- [x] **02 · Mock login and session.** (Done in commit e87dfea.) `/login`: phone number and password,
  with demo accounts listed on the page (one student, one teacher, one
  admin). Store the mock session so it is easy to replace with real auth
  later. Logging out goes back to `/login`. Unknown roles cannot open
  another role's pages.
- [x] **03 · Layouts.** (Done in commit e87dfea; role pages are "coming soon" placeholders to replace in later tasks.) Student layout: header (app name, language switch,
  notifications bell) and a bottom tab bar (Home, Exams, Practice, Results,
  Profile). Teacher and admin layouts: a sidebar on desktop that becomes a
  menu on phones. After login each role lands on its own home page.

## Part B: student

- [x] **04 · Student home** `/student`: the one next action first (live exam,
  next exam countdown, or today's review), then a live class banner if one
  is running, the latest result with rank, and the streak.
- [x] **05 · Exam list** `/student/exams`: tabs for Live, Upcoming and Past.
  Each row shows title, subject, date, duration and marks.
- [x] **06 · Exam intro** `/student/exams/[examId]`: rules, number of
  questions, duration, negative marking, and one "Start exam" button
  (only active while the exam is live).
- [x] **07 · Exam screen** `/student/exams/[examId]/take`: one question at a
  time with Previous and Next; a question grid showing answered, skipped
  and marked-for-review; a timer that turns red (`text-live`) in the last
  minute; every answer saved at once to local storage with a small "Saved"
  note; reload returns to the same place; a confirm dialog before submit;
  auto-submit at time up. Large tap targets. Math rendered with KaTeX.
- [x] **08 · Result** `/student/exams/[examId]/result`: first the weakest
  topic with a "Practise this topic" button, then score, rank, correct,
  wrong, skipped and time taken, then a topic breakdown, then every
  question with the student's answer, the correct answer and the
  explanation. Works for mock past attempts and for an exam just submitted.
- [x] **09 · Merit list** `/student/exams/[examId]/merit`: top 10, then a gap,
  then the student's own row (yellow `bg-you`) with two above and two
  below. The friend's row is green (`bg-friend`). Roll numbers and marks use
  tabular numbers.
- [x] **10 · Practice** `/student/practice`: weak topics first, then
  subject, chapter and topic pickers. `/student/practice/[topicId]`:
  untimed questions with instant right or wrong feedback and the
  explanation after each answer, and a summary at the end.
- [x] **11 · Mistake book** `/student/practice/mistakes`: every question the
  student got wrong, grouped by subject, with "Try again".
- [x] **12 · Daily review and streak** `/student/review`: 5 to 10 questions
  from earlier topics, picked with growing gaps (for example 1, 3, 7 and 14
  days after first practice). Finishing it keeps the streak. Show the
  streak on Home and Profile.
- [x] **13 · Results history** `/student/results`: past exams with score and
  rank, and a simple line chart of percentage over time (plain SVG, no
  chart library needed).
- [x] **14 · Compare** `/student/results/compare`: the student (yellow)
  against the friend (green) and the batch average, by subject and by
  topic.
- [x] **15 · Weekly leaderboard** `/student/leaderboard`: tabs "This week"
  and "Most improved". Top 10 plus the student's own row with two above
  and two below. A setting in Profile lets a student hide their name from
  other students.
- [x] **16 · Profile** `/student/profile`: name, roll, batch, medium, a topic
  mastery map (not started, weak, getting there, strong) for each subject,
  the name-hiding setting, language, and logout.
- [x] **17 · Notifications** `/student/notifications`: exam reminders,
  results out, live class starting, streak about to break. Unread ones are
  marked, and opening one goes to the right page.
- [x] **18 · Classes** `/student/classes`: a live class banner with "Join"
  (opens the mock join link), and recorded classes split into topic
  chapters; each chapter links to practice for that topic. Use a simple
  video placeholder or a YouTube embed for the player.

## Part C: teacher

- [x] **19 · Teacher home** `/teacher`: live exams with how many students
  started and submitted, upcoming exams, recent results, and the teacher's
  batches.
- [x] **20 · Question bank** `/teacher/questions`: search and filters
  (subject, chapter, topic, medium, difficulty); ruled-row list with the
  stem preview.
- [x] **21 · Add or edit question** `/teacher/questions/new` and
  `/teacher/questions/[id]/edit`: medium, topic (required), stem, four
  options, correct option, explanation, difficulty and marks, with a live
  KaTeX preview. Optional link to the other-language version (`pairId`).
- [x] **22 · Import questions** `/teacher/questions/import`: download a CSV
  template, upload a CSV, see a preview table with errors marked per row
  (missing topic, no correct option), and import only the valid rows.
- [x] **23 · Exam builder** `/teacher/exams/new`: details (title, batch,
  subject, start time, duration, negative marking, shuffle), then pick
  questions by hand or by rule (for example 10 from one chapter), then a
  preview, then "Publish exam". Only questions in the batch's medium can
  be picked.
- [x] **24 · Exam list and analysis** `/teacher/exams` and
  `/teacher/exams/[examId]`: for live exams a live count of started and
  submitted; for finished exams the percentage correct per question, the
  wrong option chosen most, the batch's weak topics, and students below a
  chosen mark.
- [x] **25 · Announcements** `/teacher/announcements`: write a message to a
  batch and see past messages.
- [x] **26 · Class schedule** `/teacher/classes`: schedule a live class
  (batch, topic, time, join link) and add a recording link with topic
  chapter times.

## Part D: admin

- [x] **27 · Admin overview** `/admin`: exam participation per batch,
  average marks over time (simple SVG chart), and students at risk (missed
  two exams in a row, or marks falling across three exams).
- [x] **28 · People** `/admin/people`: students and teachers with search;
  add and edit forms.
- [x] **29 · Batches** `/admin/batches`: create a batch (name, level,
  medium, year), enrol students, assign teachers.
- [x] **30 · Syllabus** `/admin/syllabus`: subject, chapter and topic tree
  with add, rename and reorder.

## Part E: finish

- [x] **31 · Not-found and error pages** in both languages, with a way back
  home.
- [x] **32 · Installable app (PWA)**: web manifest, app icons, theme colour,
  and an offline page that says what still works.
- [x] **33 · Final check**: visit every page at 360px and at desktop width,
  in both languages, as all three roles; fix layout, contrast and focus
  problems; make sure every button label matches what happens.
- [x] **34 · Build report**: write `BUILD_REPORT.md` with a list of every
  page and its URL, the demo login details, how to run the app, the
  decisions made, and anything not finished.

---

## Decisions

(Write each choice you made here, one line each, with the task number.)

- 02: Mock login uses a plain, unsigned cookie with role and user ID, read by lib/auth.ts (getCurrentUser, requireUser). Demo accounts are in README.md and mocks/credentials.ts.
- 02: proxy.ts redirects logged-out users to login and users of the wrong role to their own home; pages also call requireUser(role).
- 03: Icons come from lucide-react. Under 768px the teacher and admin sidebar opens as a native dialog from a menu button.
- 03: Anything that reads the login cookie sits inside a Suspense boundary, as Cache Components requires.
- 01: Task 01 (UI kit) was skipped before 02 and 03. Build it now and move the existing login and layout pieces onto it where that makes sense.
- 01: The kit lives in components/ui: Button and ButtonLink (primary, secondary, ghost), Field, TextInput, TextArea, Select, Checkbox, Radio, RadioGroup, Tabs, Badge, RuledList and RuledRow, Spinner, Loading, EmptyState, ErrorState, ProgressBar, Dialog (native <dialog>), Toast (ToastProvider in the root layout) and MathText.
- 01: MathText turns `$...$` into KaTeX HTML with katex.renderToString, so it works in both server and client components. KaTeX's red error colour is replaced with ink.
- 01: Form errors, wrong answers and KaTeX errors use ink with an icon, never red: red is kept for "live" and the timer's last minute. Green and yellow are kept for friend and you.
- 01: The demo accounts are now listed on the login page (task 02 asked for this), read through api.getDemoAccounts().
- 01: One error page, app/[lang]/error.tsx, covers every page. Client components that cannot get labels as props use useLocaleDictionary() from i18n/client.ts.
- 04: Rule 8 (writes): lib/mock-db.ts keeps one in-memory copy of the seed data on globalThis. lib/api.ts functions read and change it, and Client Components save through Server Actions in lib/actions/ that call lib/api.ts. Saved data lasts until the server restarts.
- 04: lib/api.ts is now one entry point that re-exports lib/data/*.ts (people, syllabus, exams, practice, classes…), so each file stays small. Pages still import only from lib/api.ts.
- 04: Mock data grew: 3 more past exams (17 Nov, 24 Nov, 1 Dec), 16 more question pairs, practice history, review days, live classes, recordings, announcements and notifications. Physics Weekly Test 1 moved to 6 Dec so this week and last week both have exams.
- 04: Home's next step order is: live exam first, then today's review, then the next exam's countdown. Its button says "Go to exam" (it opens the exam page) because "Start exam" is kept for the button that starts the timer.
- 04: Bangla times use the 24-hour clock (no Latin "AM"), and Bangla ranks use ordinals (১ম, ২য়, ৩য়, ৪র্থ … ১১তম) through formatRank().
- 05: The exam list opens on Live when an exam is live, otherwise on Upcoming. Past is newest first. Every row opens the exam page (task 06), which shows Start exam, Continue exam or See result.
- 06: With Cache Components, parts that read the URL (tab bar, sidebar links, language switch) must sit inside <Suspense> on pages like /exams/[examId]. They now show a plain version first (components/shell/nav-lists.tsx), then the version with the current page highlighted (nav-active.tsx).
- 06: The exam page's Start exam button is greyed out (disabled) unless the exam is live, with a note saying when it opens or that it has ended. After submitting, the button becomes See result, with See merit list below it.
- 07: The exam screen runs only in the browser because it reads localStorage. Answers, marks, the current question and the start time are saved on every change under exam:<userId>:<examId>. The timer counts from when the student first opened the exam on that device, not from the exam's start time.
- 07: On the exam screen the tab bar is hidden and a Previous / Next bar takes its place. On the last question Next becomes Submit, the only primary button; Submit is also in the All questions grid. A confirm dialog comes first. At zero the answers are submitted without asking.
- 07: Submitting calls a Server Action (lib/actions/exam.ts) that marks the paper through lib/api.ts and goes to the result page. Opening the exam also calls startExam(), so teachers can count students who have started.
- 07: Option letters follow the question's language (ক খ গ ঘ for Bangla papers, A B C D for English ones). The paper stays in the batch's medium even when the interface is in English, and lang=bn/en is set on the question for screen readers.
- 08: The result's weakest topic is the one with the lowest share of right answers in that exam; if two tie, the one with more questions wins. If every answer is right, a short "well done" line takes the place of the Practise button.
- 08: Your own score tile on the result page is yellow (bg-you). In the question review the right option has a teal tick and a wrong pick an ink cross: no red or green.
- 08: The result page clears the answers saved on the device (exam:<userId>:<examId>), so the device copy lives only until the server has the attempt. Tested: manual submit and auto-submit at time-up both land on the result.
- 09: Added 18 generated SSC students (u-s15 to u-s32) with seeded answer sheets (a fixed skill per student, about 8% absent), so merit lists have 30 rows and the gap shows. The batch now has 30 students.
- 09: Merit list rows: top 10, then a "more students between" row, then you with two above and two below. If you are near the top, it is one unbroken list. Tied scores share a rank and are listed by roll number.
- 09: A student who hides their name shows to other students as "Name hidden" with no roll number. Teachers still see every name. The setting is added in tasks 15 and 16.
- 10: In practice, tapping an option answers at once (no separate Check button), as the plan asks for instant feedback. The right answer and explanation reach the browser only after answering, from a Server Action (lib/actions/practice.ts).
- 10: A weak topic is one under 60% right, counting both exams and practice. A practice set is up to 10 questions in the batch's medium: never-answered ones first, then ones answered wrong.
- 10: PracticeRunner (components/practice) is shared by topic practice, the mistake book and the daily review. Its summary offers Practise again (same questions) and a way back.
- 11: The mistake book holds every question whose most recent answer (in an exam or in practice) was wrong or skipped. Answering it right removes it. Each mistake opens (native <details>) to show the wrong pick, the right answer and the explanation.
- 11: Try again is per subject, at /student/practice/mistakes/[subjectId]. It uses the same practice runner, and its one button goes back to the mistake book.
- 12: Daily review: a topic is due 1, 3, 7, 14 or 30 days after it was first practised. It takes up to 3 questions per due topic (ones answered wrong first), tops up to 5 from other practised topics, and stops at 10. With no practice history there is nothing to review, and the page says so.
- 12: The streak counts days in a row on which the daily review was finished, ending today or yesterday. Finishing today's review adds today. It shows on Home, the review page and Profile.
- 13: The results chart is plain SVG (components/ui/line-chart.tsx): one series (your percentage per exam, 0 to 100%), a teal 2px line, yellow points with an ink ring (yellow = you), a quiet grid, and a direct label on the latest point only. Each point shows a tooltip on hover or keyboard focus. The past exam list below is the chart's table view.
- 13: Results links to Compare (task 14) and the weekly leaderboard (task 15). Each past exam row opens its result.
- 14: The palette validator (dataviz skill) fails the brand pair: yellow #FFE45C and green #9BE7B4 are only ΔE 14.0 apart for normal vision (floor 15), and both are under 3:1 contrast on the page background. CLAUDE.md fixes those colours, so they stay. Colour never carries identity alone: every bar is in a named row with its value, bars have an ink outline, the friend's bar has diagonal stripes, and the topic table names every column.
- 14: Subject comparison uses the average exam percentage. Topic comparison uses the share of exam answers right (not practice), so everyone answered the same questions. The batch average includes every submitted attempt in the batch.
- 15: Weekly leaderboard: "This week" ranks the average percentage of exams that started in the last 7 days. "Most improved" ranks this week's average minus last week's (the 7 days before), in percentage points, for students with exams in both weeks. Same top 10 + gap + your rows layout as the merit list.
- 15: The hide-my-name setting is a checkbox on Profile (#privacy), saved through a Server Action into the mock store, with a "Saved" toast. The leaderboard links to it.
- 16: Mastery levels: no answers = not started, under 50% right = weak, 50–79% = getting there, 80%+ = strong (exams and practice together). Each level shows as a 3-step teal meter plus its name, so it never relies on colour, and yellow and green stay reserved for you and friend.
- 16: The profile's language setting links to the same page in the other language, with a note that exam papers stay in the batch's medium.
- 17: Task 03 asked for a notification bell in the student header; it is added here. The bell shows the unread count in an ink circle (not red) and loads behind <Suspense> because it reads the login cookie.
- 17: Opening a notification is a small form (Server Action): it marks the item read, refreshes the student layout so the bell updates (revalidatePath), and goes to the item's page. Only in-app /student paths are followed. Announcements open the notifications page, where the full message is shown.
- 17: Notification text is built from its kind and linked item in the reader's language (only ids are stored), so a reminder says "is live now", "starts in 7 days" or "has ended" depending on the exam.
- 18: Recordings use a placeholder player (a dark box with a play icon and a note) instead of a YouTube embed, so the demo needs no outside video. Each chapter row shows its start time and opens practice for its topic.
- 18: Classes is not in the 5-tab bar, so it is linked from Home (next to the live class banner) and from Practice ("More practice"). Join opens the mock meeting link in a new tab.
- 19: The teacher menu is now Home, Exams, Question bank, Classes and Announcements, to match tasks 19–26. The old "Batches" and "Results" placeholders were removed: batches are listed on the teacher home, and results are inside each exam's analysis. The admin menu is Home, People, Batches and Syllabus (tasks 27–30).
- 19: A teacher sees the exams and batches they teach (User.batchIds). The teacher home's primary button is Create exam. Live exams show started and submitted counts out of the batch size; finished exams show the batch average.
- 19: Teacher data lives in lib/data/teacher.ts: exam stats, exam analysis, question create/edit/import with checks, exam builder publish, announcements, live classes and recordings.
- 20: Question bank search and filters run in the browser over the whole bank (83 questions). Search matches words in the question or its subject/chapter/topic. Picking a subject resets chapter and topic. Each row shows medium, difficulty, marks and whether both languages exist, and opens the edit page.
- 20: Teacher and admin screens use the polite Bangla form (আপনি: করুন, দেখুন). Student screens use the friendly form (তুমি: করো, দেখো), as coaching centres usually do.
- 21: The add/edit question form previews the question, options (correct one ticked) and explanation live with KaTeX, exactly as students see them. It is checked on the server (lib/data/teacher.ts validateQuestion) and errors show per field with a summary that gets focus.
- 21: Linking the other-language version (pairId) only offers questions in the other medium, on the same topic, that do not already have a partner in this medium. A new pair id is made from the partner's id when it had none.
- 21: After any write, Server Actions call afterWrite() (revalidatePath("/[lang]", "layout")), so pages kept from earlier visits refetch and never show old mock data. Practice refreshes only when a set finishes, so a set never reshuffles mid-way.
- 22: CSV import is read in the browser (lib/csv.ts handles quotes, commas and new lines inside fields). Each row is checked and its problems are listed. Only ready rows are sent, and the server checks them again (validateQuestion) before saving. Correct may be a–d or ক–ঘ; blank marks mean 1; blank difficulty means medium.
- 22: The template download includes a UTF-8 BOM so Excel shows Bangla correctly, plus one Bangla and one English example row. A list of topic ids is on the page. The file picker uses our own translated button, because the browser's "Choose file" text is not translated.
- 23: Exam builder steps: 1 Details, 2 Questions (pick by hand, or by rule: "add N unused questions from a chapter", in book order), 3 Preview with Remove, then Publish exam. Only questions in the batch's medium and the chosen subject are offered, and the server checks this again.
- 23: Published exams start at the chosen Dhaka time and stay open for their time plus 30 minutes. Total marks is the sum of question marks. If only one title is filled, it is used in both languages. Every student in the batch gets an exam reminder notification.
- 23: A teacher can only publish for their own batches. After publishing, the builder opens the exam's analysis page (task 24).
- 24: Live exam analysis shows writing now / submitted / not started out of the batch, and refreshes every 15 seconds (router.refresh) with a Refresh now button. Upcoming exams show when they start and their questions. Finished exams show the batch average, % right per question, the most-picked wrong option, skips, the batch's weak topics, and a "students below a mark" filter (starts at 40% of total marks; absent students are listed apart).
- 24: Teachers see only exams of their own batches. Opening another batch's exam shows "Exam not found".
- 25: Announcements are written once, in the language the teacher types, and shown as written (like questions). Sending one notifies every student in that batch; students read it in their notifications. Teachers can only post to their own batches. Past messages cover all of the teacher's batches, from any teacher.
- 26: Class schedule has two forms in tabs (Live class, Recording), so only one primary button shows at a time. Join and video links must start with http(s). Chapter start times are typed as mm:ss (or h:mm:ss), must fall within the video, and are sorted by time when saved.
- 26: New live classes and recordings show at once on the students' Classes page for that batch. Recording titles are stored once, in the language the teacher typed, like announcements.
- 27: Admin overview: participation = exam seats taken / (finished exams × students) per batch. Average marks are one small SVG chart per batch (never two batches on one axis), with teal points (yellow is only for "you") and a table of the same numbers. At risk = missed two finished exams in a row, or strictly falling percentages across the last three exams taken.
- 27: Admin data lives in lib/data/admin.ts. It already has the functions for tasks 28–30 (people, batches, syllabus); their pages are not built yet.
- 28: People has Students and Teachers tabs sharing one search box, which matches both names, roll and phone (in either digit script). Rows open the edit form. Add person is the primary button.
- 28: Person form: role is chosen only when adding (not changed later). Phone (and roll) may be typed with Bangla digits or +880 and are stored as plain digits; both must be unique. A student has exactly one batch; a teacher may teach any number. New people log in with the mock demo password, as the form says.
- 28: Phone clean-up moved to lib/phone.ts so login and the admin form share it.
- 29: Create batch asks for names, level (SSC/HSC), medium, exam year and the level's subjects, then opens the new batch's page. Medium is chosen once at creation, because existing exam papers depend on it.
- 29: On a batch's page the admin ticks teachers and students and presses Save members. A student belongs to one batch, so ticking moves them from their old batch (the row says which), and unticking leaves them with no batch. Teachers can be in many batches. Count lines read "Students: 30 · Teachers: 2" so they work for any number.
- 30: The syllabus is one tree page: each subject is a fold-out section (all open when there are 2 or fewer). Chapters (numbered in book order) and topics have Rename and Move up/down buttons of 44px; "Add topic", "Add chapter" and "Add subject" open small two-language name forms. Every change saves at once with a toast.
- 30: Moving a chapter swaps its book number with its neighbour; moving a topic swaps it with its neighbour in the list. Both names are shown (the other language under the current one) so admins can check translations. Deleting is left out on purpose: questions, exams and answers point to topics.
- 31: URLs that match no route get app/global-not-found.tsx (experimental.globalNotFound is on, because our root layout is app/[lang]). It cannot know the intended language, so it shows Bangla and English together, each with its own Go to home link.
- 31: Errors and notFound() inside the student, teacher and admin areas use error.tsx / not-found.tsx files in each role folder, so the header, bell and tab bar or sidebar stay on screen. Error pages offer Try again (retry) and Go to home. /bn or /en then sends each person to their own home. Tested with a temporary page that throws, removed before committing.
- 32: PWA: app/manifest.ts (Bangla name, start /bn, standalone, teal theme #0F5E63, paper background), icons made by scripts/make-icons.mjs with no extra packages (a teal square with a merit-list card and one yellow row), including a maskable icon, apple-icon and favicon.
- 32: Offline: public/sw.js caches public/offline.html and shows it when a page cannot load. The offline page is in both languages and says what still works (answers in an already-open exam stay saved on the device) and what needs internet. Inside the app, a "You are offline" banner (online/offline events) says the same.
- 32: The service worker could not be registered inside the desktop app's built-in browser pane, which reports a fetch error even though /sw.js is served correctly (200, JavaScript). It should be checked once in a normal browser such as Chrome. The manifest, icons, offline page and banner were checked.
- 33: Final check method: a browser script loaded every page (17 student, 11 teacher, 8 admin, login) in a hidden frame at 360px and 1280px, in /bn and /en (156 page checks). It looked for sideways overflow, more than one visible primary button, tap targets under 44px, and English words left on Bangla pages. Logged in as each role. No overflow, double primaries or small targets were found.
- 33: Fixes from the check: the results/admin line chart is capped at max-w-xl so it is not oversized on desktop; the big "404" number went from 40% to 60% ink (it was below 3:1); teacher-written text (announcements) and the syllabus's second-language names now carry lang="bn"/"en"; a "Skip to main content" link (first Tab press) jumps past the header and sidebar.
- 33: Contrast was measured for every colour pair used: all text pairs are 4.5:1 or more (white on teal 7.5, ink on yellow 12.4, red timer on paper 4.6); decorative 60% icons are 4.2:1, above the 3:1 needed for non-text. Keyboard focus shows a 2px teal outline. Button labels match their actions (Start exam starts, Go to exam opens the exam page, See result, Save, Publish exam…).
- 34: BUILD_REPORT.md lists every page and URL by role, the demo logins, how to run the app, a short tour of what to open first, the main decisions (the full list stays here), and what is not finished or works only as a demo.
