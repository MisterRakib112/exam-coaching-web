@AGENTS.md

# Exam coaching system — frontend

## Product
Exam-centred coaching app for SSC/HSC students in Bangladesh.
Roles: student, teacher, admin. Core loop: exam → instant result with
explanations → weak topics → practice → re-test later.

## Rules
- Mobile first: design at 360px width, then scale up.
- Every label in Bangla and English (i18n file, no hard-coded text).
- Math with KaTeX. Bangla text must render correctly.
- No backend yet: all data comes from lib/api.ts, which returns
  mock data from mocks/. Never fetch inside components directly.
- One primary button per screen. Same word for the same action everywhere.
- Accessible: visible focus, 44px tap targets, good contrast.

## Visual direction: "merit list"
- Background #F6F7F9, text #1E2230, rules #DADFE8
- Yellow #FFE45C highlight ALWAYS means "you" (own row, own score)
- Green #9BE7B4 = the friend being compared
- Teal #0F5E63 for buttons and links
- Red #D7263D only for "live" and the last minute of the exam timer
- Fonts: Tiro Bangla for exam titles and question text,
  Noto Sans Bengali for UI. Tabular numbers for marks and roll numbers.
- Lists are ruled rows like a printed merit list, not card grids.

## Workflow
- Build one screen per task. Show me the plan before writing code.
- Run `npm run lint` and `npm run build` before saying a task is done.
