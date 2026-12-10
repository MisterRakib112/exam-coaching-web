import "server-only";

import type { Language, Role, User, UserSettings } from "@/types";
import { copy, db } from "./shared";

/**
 * MOCK login: the user with this phone and password, or null.
 * `phone` must already be normalised to 11 ASCII digits ("01XXXXXXXXX").
 * The logged-in user is read from the session cookie in lib/auth.ts.
 */
export async function login(phone: string, password: string): Promise<User | null> {
  const user = db.users.find((u) => u.phone === phone);
  return user && password === db.DEMO_PASSWORD ? copy(user) : null;
}

/** MOCK: one demo account per role (student, teacher, admin) for the login page. */
export async function getDemoAccounts(): Promise<{ users: User[]; password: string }> {
  const ids = ["u-s01", "u-t01", "u-a01"];
  return {
    users: copy(ids.map((id) => db.users.find((u) => u.id === id)!)),
    password: db.DEMO_PASSWORD,
  };
}

/** The friend a student compares against (green highlight), if any. */
export async function getFriend(userId: string): Promise<User | null> {
  const friend = db.users.find((u) => u.id === db.friendOf[userId]);
  return friend ? copy(friend) : null;
}

export async function getUser(id: string): Promise<User | null> {
  const user = db.users.find((u) => u.id === id);
  return user ? copy(user) : null;
}

export async function getUsers(filter: { role?: Role; batchId?: string } = {}): Promise<User[]> {
  return copy(
    db.users.filter(
      (u) =>
        (!filter.role || u.role === filter.role) &&
        (!filter.batchId || u.batchIds.includes(filter.batchId)),
    ),
  );
}

/**
 * The medium of a user's batch, or null if they have no batch (teachers
 * and admins can be in several). Students belong to one batch.
 */
export async function getUserMedium(userId: string): Promise<Language | null> {
  const user = db.users.find((u) => u.id === userId);
  const batch = user && db.batches.find((b) => b.id === user.batchIds[0]);
  return batch?.medium ?? null;
}

export async function getSettings(userId: string): Promise<UserSettings> {
  return copy(db.settings[userId] ?? db.defaultSettings);
}

export async function updateSettings(userId: string, patch: Partial<UserSettings>): Promise<UserSettings> {
  db.settings[userId] = { ...(db.settings[userId] ?? db.defaultSettings), ...patch };
  return copy(db.settings[userId]);
}
