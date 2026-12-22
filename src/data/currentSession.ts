// The session the site presents as current. Earlier sessions stay in the database
// under their own session_label (song resources move to "archive").

export const CURRENT_SESSION = "winter-spring-2027";
export const CURRENT_SESSION_NAME = { en: "Winter/Spring 2027", fr: "Hiver/Printemps 2027" };
export const CURRENT_SESSION_RESOURCES_PATH = `/resources/${CURRENT_SESSION}`;

export type SessionLocation = "Montreal" | "Hudson" | "Saint-Hubert" | "Pointe-Claire";

/** First rehearsal to showcase week, per choir. */
export const SESSION_DATES: Record<SessionLocation, { en: string; fr: string }> = {
  Montreal: { en: "Feb 8 – May 17, 2027", fr: "8 févr. – 17 mai 2027" },
  Hudson: { en: "Feb 16 – May 18, 2027", fr: "16 févr. – 18 mai 2027" },
  "Saint-Hubert": { en: "Feb 17 – May 19, 2027", fr: "17 févr. – 19 mai 2027" },
  "Pointe-Claire": { en: "Feb 18 – May 20, 2027", fr: "18 févr. – 20 mai 2027" },
};

export const SESSION_VENUES: Record<SessionLocation, { name: string; address: string; city: string }> = {
  Montreal: { name: "Kensington Presbyterian Church", address: "6225 Ave. Godfrey", city: "Montréal" },
  Hudson: { name: "Hudson Legion", address: "56 Beach Road", city: "Hudson" },
  "Saint-Hubert": { name: "St-Gabriel Catholic Church", address: "5070 Rue Gilbert", city: "Saint-Hubert" },
  "Pointe-Claire": { name: "Valois United Church", address: "70 Av. Belmont", city: "Pointe-Claire" },
};

/** Song list with the week each song is learned (Weeks 11–13 are review weeks, Week 14 is show night). */
export const SESSION_SONGS: { week: number; title: string; artist: string | null }[] = [
  { week: 1, title: "Summer Breeze", artist: "Seals and Crofts" },
  { week: 2, title: "We Go Home", artist: "Adam Cohen" },
  { week: 3, title: "Running Up That Hill", artist: "Kate Bush" },
  { week: 4, title: "Through Glass", artist: "Stone Sour" },
  { week: 5, title: "The Door", artist: "Teddy Swims" },
  { week: 6, title: "Love Is a Battlefield", artist: "Pat Benatar" },
  { week: 7, title: "Pour un instant", artist: "Harmonium" },
  { week: 8, title: "California Dreamin", artist: "The Mamas and The Papas" },
  { week: 9, title: "High and Dry", artist: "Radiohead" },
  { week: 10, title: "Jolene", artist: "Dolly Parton" },
];

export const MONTREAL_SCHEDULE_NOTE =
  "Montreal: Week 1 is Monday, February 8 (California Dreamin). There is no rehearsal on Monday, March 29 (Kensington is closed Easter Monday). Week 8 is Monday, April 5: Pour un instant (Harmonium). Week 14 is the showcase on Monday, May 17 at Knox Hall.";

/** Match the stored placeholder too, so preview can show the chosen song before the shared live rows change. */
export const sessionSongForTitle = (title: string) => {
  const normalized = title.trim().toLowerCase();
  if (normalized === "french song (to be determined)" || normalized === "french song (to be decided)") {
    return SESSION_SONGS.find((song) => song.week === 7) ?? null;
  }
  return SESSION_SONGS.find((song) => song.title.toLowerCase() === normalized) ?? null;
};

/** Resource week for a song title on the schedule, if it is one of this session's songs. */
export const songWeekForTitle = (title: string): number | null =>
  sessionSongForTitle(title)?.week ?? null;
