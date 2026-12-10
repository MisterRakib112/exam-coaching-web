/**
 * Fixed "what time is it" for the mock backend.
 *
 * MOCK_NOW is frozen so exam statuses (live / upcoming / finished) never
 * drift, and so pages can still be prerendered with Cache Components
 * (reading the real clock during render would make them dynamic).
 *
 * Who is logged in comes from the session cookie (lib/auth.ts), not from here.
 */
export const MOCK_NOW = "2026-12-11T10:30:00+06:00";
