// Seed data for the mock backend. Only lib/mock-db.ts should import from here.
import { batches } from "./batches";
import { exams } from "./exams";
import { questions } from "./questions";

export { users } from "./users";
export { batches } from "./batches";
export { subjects } from "./subjects";
export { chapters } from "./chapters";
export { topics } from "./topics";
export { questions } from "./questions";
export { exams } from "./exams";
export { attempts } from "./attempts";
export { answers } from "./answers";
export { practiceAnswers, reviewDays } from "./practice";
export { settings, defaultSettings } from "./settings";
export { notifications } from "./notifications";
export { liveClasses, recordings, announcements } from "./classes";
export { MOCK_NOW } from "./session";
export { friendOf } from "./friends";
export { DEMO_PASSWORD } from "./credentials";

// Guard the rule "an exam paper is always in its batch's medium" so a bad
// edit to the mocks fails loudly (including during `next build`).
for (const exam of exams) {
  const medium = batches.find((b) => b.id === exam.batchId)?.medium;
  for (const id of exam.questionIds) {
    const question = questions.find((q) => q.id === id);
    if (!question || question.language !== medium) {
      throw new Error(
        `Mock data: exam ${exam.id} uses ${id} (${question?.language ?? "missing"}) but its batch medium is ${medium}`,
      );
    }
  }
}
