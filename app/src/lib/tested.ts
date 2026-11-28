/** One definition of "tested" everywhere: the setup type has a positive after-cost edge in past data. */
export const isTested = (row: { setup?: { edge?: { ok?: boolean } | null } | null }): boolean => row.setup?.edge?.ok === true;
