/** Montreal's Easter closure is a note before Week 8, never a rehearsal row. */
export const showMontrealClosureBefore = (location: string, sessionDate: string): boolean =>
  location === "Montreal" && sessionDate.slice(0, 10) === "2027-04-05";