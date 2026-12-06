# Śledzik w Kiss the Frog: envelope invite + RSVP

A cream envelope with a wax seal (KTF). Tap the seal, the flap opens and a card rises out with a herring drawn as a cross-stitch pattern. Tap the card to see the details. The longer letter and the RSVP sit below. Replies land on a private guest list.

Fully separate from every other invite: its own repo, domain (kissthefrog.cotoaleksandra.com) and Supabase project.

## Files
- `index.html`, `invite.css`, `invite.js`: the invite
- `crossstitch.js`: draws the cross-stitch herring on the card
- `event.json`: all the text (the email function reads it too)
- `config.js`: Supabase URL + anon key, seal, card titles, RSVP fields
- `admin.html`, `admin.js`: the guest list, opened with the private link (kept only locally in `.guest-list-link.txt`, never committed)
- `data.js`: saving (demo = this browser only, live = Supabase)
- `supabase/schema.sql`: database setup for the new project
- `supabase/functions/rsvp/index.ts`: saves a reply, emails the guest (yes) and the host (every reply)
- `tools/capture.sh`: renders card/share images into `img/` from the local preview

## Updating
After changing any .css or .js file, bump the `?v=` stamp on the links in `index.html` and `admin.html`, or Safari may mix old and new files.
