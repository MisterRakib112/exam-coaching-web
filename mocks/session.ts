/**
 * Fixed "who am I / what time is it" for the mock backend.
 *
 * MOCK_NOW is frozen so exam statuses (live / upcoming / finished) never
 * drift, and so pages can still be prerendered with Cache Components
 * (reading the real clock during render would make them dynamic).
 */
export const MOCK_NOW = "2026-12-11T10:30:00+06:00";

/** The logged-in student — always highlighted yellow. */
export const CURRENT_USER_ID = "u-s01";

/** The friend the current user compares against — highlighted green. */
export const FRIEND_USER_ID = "u-s02";
