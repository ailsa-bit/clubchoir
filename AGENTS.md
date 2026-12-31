# Project Architecture Rules

- Read member-file notes only through an owner-authorized database function and owner-restricted timeline policies; never include notes in shared member queries or public assets, so other administrators cannot access private notes.

- Store member event RSVPs as one authenticated-user row per event, protected by row-level access rules, so members can safely revise their own answer.
- Render paid attendance sheets as one continuous CSS multicolumn flow, not two pre-split lists, so printing fills each page's left column then right column before continuing to the next page.
- Showcase campaigns resolve all four invitation versions from the portal's location-specific uploads and block missing or mismatched files, so attachments never cross choir locations.
- One-time campaign schedules use private-token authentication, pinned campaign versions, local-time date bounds and self-removing jobs; scheduled sends are paced to respect provider limits and never require an open browser.
- Decide signed-in vs signed-out only through the shared session watcher, which treats a missing session as signed out only after an explicit sign-out or when no saved sign-in remains, and sign out with local scope, so slow reconnects or another device never sign a member out.
- Campaign sends are always paced one at a time with rate-limit retries, and only `status = sent` rows count as already emailed, so provider rate-limit failures can be re-sent with the same button.
- Fall showcase-video campaigns use the same pure audience and renderer module for previews and server delivery, with a pinned location and separate tracking key per choir, so review and sending cannot drift or reuse old campaign history.
- The session the site presents as current (label, dates, venues, song list) lives in `src/data/currentSession.ts`; schedule rows and song resources are filtered by `session_label`, and ending a session relabels its song resources to `archive` instead of deleting, so past data is always kept.
- Dashboard and member-profile payment confirmation share `markRegistrationPaid`; target the selected current-session registration and use `notify-payment-confirmed`, so payment state and email behavior stay consistent.
- Registration and payment-received email wording lives in `supabase/functions/_shared/session-emails.ts` (pure TS, unit-tested from `src/test`); edge functions only choose recipient, language and location, so the texts cannot drift between senders.
- Member and current-session registration payment stay in step: the paid direction always goes through `markRegistrationPaid` in app code (so the email fires once), and the undo direction is mirrored both ways by database triggers, so no screen can update only one record; the same undo trigger returns the account to inactive, skipping admins and emails that still hold another paid current-session registration.
- Registration removals go through `remove_session_registration`: preserve the registration as withdrawn with its reason, exclude `removed_at` rows from active dashboard lists and counts, and keep the historical row visible in Reports; the trial-waitlist reason also creates an ordered entry in `trial_waitlist_entries` for the registration's location.

- Hudson New Year previews and delivery share one pure renderer in the campaign function folder, with a pinned Hudson Fall audience and dedicated tracking key, so approved wording and recipient selection cannot drift.
- Winter/Spring outreach campaigns share one pure audience-and-renderer module in the campaign function folder; lists are assigned in campaign order so no person is on two, and a campaign listed as a draft is refused by the server on every delivery path until the owner approves it.
