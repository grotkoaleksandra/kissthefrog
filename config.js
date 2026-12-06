// ─────────────────────────────────────────────────────────────
//  Invite config: one event.
//  supabaseUrl / supabaseAnonKey empty → DEMO MODE (answers stay in this browser)
//  filled in → LIVE MODE (answers saved to Supabase, list on admin.html)
// ─────────────────────────────────────────────────────────────
window.INVITE = {
  supabaseUrl: "https://vfflffhhchbpndjrbswv.supabase.co",
  supabaseAnonKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZmZmxmZmhoY2hicG5kanJic3d2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY1MDQxOTEsImV4cCI6MjExMjA4MDE5MX0.a2gw0qs0P9_O1WNXAw0EUYPwxCxlqXXUSZAKA8bVm94", // public anon key (safe in the browser)
  eventSlug: "ktf-sledzik-2026",
  languages: ["pl"],     // add "en" once there's English text in event.json

  // ── look ──
  seal: { initials: "KTF", wax: "#b81f24" },
  card: {
    number: "XII",
    titleHeavy: "ŚLEDZIK",
    titleScript: "Kiss the Frog",
  },

  // ── content lives in event.json (the email function reads it too) ──
  site: "https://kissthefrog.cotoaleksandra.com",

  // ── RSVP fields: the business version lets hosts add their own here ──
  rsvpFields: [
    { id: "name", type: "text", required: true, max: 80,
      label: { pl: "Imię i nazwisko", en: "Your name" } },
    { id: "attending", type: "choice", required: true,
      label: { pl: "Wpadniesz?", en: "Will you come?" },
      options: [{ v: "yes", pl: "Tak", en: "Yes" }, { v: "maybe", pl: "Może", en: "Maybe" }, { v: "no", pl: "Nie", en: "No" }] },
    { id: "plus_one", type: "choice", showIf: { attending: "yes" },
      label: { pl: "Czy przyjdziesz z osobą towarzyszącą (+1)?", en: "Are you bringing a +1?" },
      options: [{ v: "yes", pl: "Tak", en: "Yes" }, { v: "no", pl: "Nie", en: "No" }] },
    { id: "email", type: "email", required: true, max: 200, showIf: { attending: "yes" },  // only a "yes" gets the details by email
      label: { pl: "Twój email", en: "Your email" },
      hint: { pl: "Dostaniesz potwierdzenie i wszystkie informacje o śledziku. Email służy tylko do tego, nic więcej.",
              en: "You'll get a confirmation with all the party details. Your email is only used for this, nothing else." } },
    { id: "message", type: "textarea", max: 1000,
      label: { pl: "Wiadomość lub pytanie (opcjonalnie)", en: "Message or question (optional)" } },
  ],
};
