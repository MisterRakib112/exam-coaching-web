# Build report: exam coaching frontend

This is the report for `BUILD_PLAN.md`. All 34 tasks are done and ticked.
Each task was checked with `npm run lint` and `npm run build`, looked at
on a 360px-wide screen in Bangla and English, then committed and pushed.

There is **no real backend yet**. All data is mock data. You can still
click through every screen as a student, a teacher and an admin.

---

## 1. How to run it

You need Node.js 20 or newer.

```bash
npm install
npm run dev
```

Then open <http://localhost:3000>. You will be sent to the Bangla login
page (`/bn/login`). Use `/en/...` instead of `/bn/...` for English.

For a production build:

```bash
npm run build
npm start
```

---

## 2. Demo login

Every demo account uses the password **`demo1234`**. The three main
accounts are also listed on the login page.

| Role | Name | Phone |
|---|---|---|
| Student | Nusrat Jahan | 01911000101 |
| Teacher | Kamrul Islam | 01811000011 |
| Admin | Sharmin Akter | 01711000001 |

More accounts, if you want them:

- Other SSC students: `01911000102` to `01911000112`, and `01911000115`
  to `01911000132`. Tanvir Hasan (`01911000102`) is Nusrat's "friend" on
  the compare and merit pages.
- Second teacher: Shirin Sultana, `01811000012`.
- HSC (English version) students: `01911000113` and `01911000114`.

You can type the phone number in Bangla digits too (০১৯১১০০০১০১).

---

## 3. What to open first (a 5-minute tour)

1. Log in as the **student** (01911000101). Home shows a **live
   Chemistry exam**. Press "পরীক্ষায় যাও" (Go to exam), then "Start exam".
2. Answer a few questions, reload the page (your answers stay), then
   submit. You land on the **result**: weakest topic first, then score,
   rank, topic breakdown and every question with its explanation.
3. Open **Practice**, then the **mistake book** and the **daily review**.
   Finishing the review raises the streak from 6 to 7 days.
4. Log out (Profile → লগ আউট). Log in as the **teacher**. Open
   **Exams → the live Chemistry exam** to see the live count, or a
   finished exam to see the analysis. Try **Create exam**.
5. Log in as the **admin**. The overview shows **students at risk**.

The mock clock is fixed at **Friday 11 December 2026, 10:30 (Dhaka)**,
so the Chemistry exam is always live.

---

## 4. Every page

All pages exist in both languages: put `/bn` or `/en` in front.
Words in `[brackets]` are ids; an example is given.

### Everyone

| Page | URL |
|---|---|
| Login | `/bn/login` |
| Start (goes to your home or login) | `/bn` |
| Not found (any wrong address) | e.g. `/bn/abc` |
| Offline page | `/offline.html` |

### Student

| Page | URL |
|---|---|
| Home | `/bn/student` |
| Exam list (Live, Upcoming, Past) | `/bn/student/exams` |
| Exam page (rules, Start exam) | `/bn/student/exams/[examId]` e.g. `e-chem-01` |
| Exam screen (timer, question grid) | `/bn/student/exams/e-chem-01/take` |
| Result | `/bn/student/exams/[examId]/result` e.g. `e-hm-01` |
| Merit list | `/bn/student/exams/e-hm-01/merit` |
| Practice | `/bn/student/practice` |
| Practise one topic | `/bn/student/practice/[topicId]` e.g. `t-phy-accel` |
| Mistake book | `/bn/student/practice/mistakes` |
| Try mistakes again (one subject) | `/bn/student/practice/mistakes/[subjectId]` e.g. `sub-ssc-phy` |
| Daily review | `/bn/student/review` |
| Results history and chart | `/bn/student/results` |
| Compare with friend and batch | `/bn/student/results/compare` |
| Weekly leaderboard | `/bn/student/leaderboard` |
| Profile (mastery map, privacy, language, log out) | `/bn/student/profile` |
| Notifications | `/bn/student/notifications` |
| Classes (live class, recordings) | `/bn/student/classes` |

### Teacher

| Page | URL |
|---|---|
| Home | `/bn/teacher` |
| Exam list | `/bn/teacher/exams` |
| Create exam (3 steps) | `/bn/teacher/exams/new` |
| Exam analysis | `/bn/teacher/exams/[examId]` e.g. `e-chem-01` (live), `e-hm-01` (finished) |
| Question bank | `/bn/teacher/questions` |
| Add question | `/bn/teacher/questions/new` |
| Edit question | `/bn/teacher/questions/[questionId]/edit` e.g. `q-phy-03-bn` |
| Import questions (CSV) | `/bn/teacher/questions/import` |
| Announcements | `/bn/teacher/announcements` |
| Class schedule | `/bn/teacher/classes` |

### Admin

| Page | URL |
|---|---|
| Overview | `/bn/admin` |
| People | `/bn/admin/people` |
| Add person | `/bn/admin/people/new` |
| Edit person | `/bn/admin/people/[personId]/edit` e.g. `u-s01` |
| Batches | `/bn/admin/batches` |
| Create batch | `/bn/admin/batches/new` |
| Enrol students, assign teachers | `/bn/admin/batches/[batchId]` e.g. `b-ssc-2027` |
| Syllabus tree | `/bn/admin/syllabus` |

---

## 5. Main decisions

The full list (about 80 lines, one per choice, by task) is at the bottom
of `BUILD_PLAN.md` under "Decisions". The most important ones:

**Data and saving**
- All data comes through `lib/api.ts`. It re-exports small files in
  `lib/data/` (people, exams, practice, teacher, admin…).
- Saving works through a **mock store**: one copy of the data in the
  server's memory (`lib/mock-db.ts`). Saved changes show at once but are
  **lost when the server restarts**.
- Buttons that save call Server Actions in `lib/actions/`. After a save,
  pages you visited earlier load fresh data when you go back.
- More mock data was added: 7 exams, 83 questions, 30 SSC students (18 of
  them generated by a fixed formula), practice history, classes,
  recordings, announcements and notifications.

**Colours and words**
- Yellow is only ever "you", green only "the friend", red only "live" and
  the timer's last minute. So form errors and wrong answers are dark ink
  with an icon, never red.
- The colour checker found yellow and green are close for some readers.
  The colours stay (they are your design), but colour never works alone:
  names, outlines, stripes and tables carry the meaning too.
- Students are spoken to as তুমি; teachers and admins as আপনি.
- Bangla times use the 24-hour clock; ranks use Bangla ordinals (১ম, ২য়…).

**Exams**
- An exam paper is always in the batch's medium, even when the screen is
  in English.
- The exam screen saves every answer in the browser at once. The timer
  counts from when the student first opened the exam.
- Opening a page that needs the URL (for example an exam page) needed
  extra care with this Next.js version: the tab bar, sidebar and language
  switch show a plain version first, then highlight the current page.

**Menus**
- Teacher menu: Home, Exams, Question bank, Classes, Announcements.
- Admin menu: Home, People, Batches, Syllabus.
- Classes (student) is linked from Home and Practice, because the tab bar
  has room for 5 items only.

---

## 6. What is not finished, or works only as a demo

- **No backend.** Login, saving and notifications are all mock. The login
  cookie is not signed, so it is not secure. Replace `lib/mock-db.ts`,
  `lib/data/*` and `lib/auth.ts` when the real backend exists. Pages call
  `lib/api.ts`, so they should not need to change.
- **Saved data resets** when the server restarts.
- **The clock is frozen** at 11 Dec 2026, 10:30. Exam windows, the streak
  and "starts in 7 days" all use this time.
- **Offline support was not fully tested.** The service worker
  (`public/sw.js`) could not be registered inside the desktop app's
  built-in browser, which blocks it. Please check it once in Chrome:
  open the app, go offline in DevTools, and open a new page. The offline
  page, the "you are offline" banner, the manifest and the icons were
  checked and work.
- **No delete buttons** for questions, exams, people, batches or syllabus
  items. Answers and exams point to them, so deleting needs rules first.
- **A published exam cannot be edited.** Announcements, classes and
  recordings cannot be edited after saving either.
- **Recordings use a placeholder player**, and class join links are fake
  (`meet.example.com`).
- **HSC Physics has no questions yet**, so HSC students see "no questions"
  messages in practice. This is expected with the current mock data.
- **No automated tests** (unit or end-to-end) were written. Checking was
  done with lint, build, and a browser script plus screenshots.
- The app uses one **experimental** Next.js setting:
  `experimental.globalNotFound`, for the 404 page.

---

## 7. Where things are

| Folder | What is in it |
|---|---|
| `app/[lang]/` | All pages, by role: `student/`, `teacher/`, `admin/`, `login/` |
| `components/ui/` | Shared pieces: buttons, fields, tabs, ruled lists, dialog, toast, chart, maths text |
| `components/shell/` | Header, tab bar, sidebar, language switch, error and not-found views |
| `components/student/`, `teacher/`, `admin/`, `exam/`, `practice/` | Pieces for one area |
| `i18n/` | Bangla and English words (`dictionaries/bn.ts`, `en.ts`) and number/date helpers |
| `lib/api.ts` and `lib/data/` | The data layer (mock today) |
| `lib/actions/` | Server Actions used by buttons that save |
| `mocks/` | The starting mock data |
| `scripts/make-icons.mjs` | Makes the app icons: `node scripts/make-icons.mjs` |
