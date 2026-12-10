/**
 * Each student's comparison friend (green highlight). Pairs go both ways.
 * Example: when Nusrat (u-s01) is logged in, Tanvir (u-s02) is her friend.
 */
const pairs: [string, string][] = [
  ["u-s01", "u-s02"],
  ["u-s03", "u-s04"],
  ["u-s05", "u-s06"],
  ["u-s07", "u-s08"],
  ["u-s09", "u-s10"],
  ["u-s11", "u-s12"],
  ["u-s13", "u-s14"],
];

export const friendOf: Record<string, string> = Object.fromEntries(
  pairs.flatMap(([a, b]) => [
    [a, b],
    [b, a],
  ]),
);
