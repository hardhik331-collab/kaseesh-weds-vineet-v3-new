# Placeholders to replace before sending invitations

Most of the words live in `src/content/wedding.ts`, the 3D and video slots in `src/content/media.ts`, and the images in `public/`.

## Images

| What | Where | Notes |
| --- | --- | --- |
| 8 celebration banners | `public/banners/01.svg` … `08.svg` | In order: Chap Tilak, Haldi, Mayra, Sangeet Sandhya, Carnival, Barat Swagat, Reception, Phere. The `assets/banners/` folder named in the brief was not in the project folder, so these are generated stand-ins. Drop in your files (e.g. `01.jpg`) and update each `banner:` path in `wedding.ts`. A 16:9 landscape crop works best. |
| Story photos (4) | `public/story/placeholder-1.svg` … `4.svg` | Replace the files and the `photos` entries (with alt text) in `story` in `wedding.ts`. You can add more photos per moment. |
| Couple photo in the lake chhatri | `src/components/scene/Lake.tsx` (the "gold frame" plane) | Currently a plain cream panel. |

## 3D models and videos (`src/content/media.ts`)

| Slot | Current | To swap |
| --- | --- | --- |
| `models.shikhar` | Low-poly marble shikhar | Put `ranakpur.glb` in `public/models/`, set `shikhar: "models/ranakpur.glb"`, then adjust `shikharScale` / `shikharYOffset`. Base at y=0, door facing +Z, about 1 unit = 1 m. |
| `models.venue` | Haveli-style resort diorama | Put a `.glb` in `public/models/` and set `venue:`. It sits on a 2.3 × 1.7 m brass base. |
| `videos.opening` | None (dawn sky) | Put an `.mp4` in `public/videos/` and set `opening:`. It plays muted and looped behind the doves. |
| `videos.arrival` | None | As above. It plays on a large panel behind the shikhar. |

## Words and details (`src/content/wedding.ts`)

| Field | Current placeholder |
| --- | --- |
| `venue.address` | "Balotra, Rajasthan, India (full address to be added)" |
| `venue.phone` | Empty, so the Call and WhatsApp buttons show "(soon)". Add digits with country code, e.g. `919800000000`. |
| `venue.contactName` | "Family contact (to be added)" |
| `venue.travelNotes` | Balotra Junction and Jodhpur airport lines are unconfirmed. |
| `ceremony.end` | 1:00 PM (assumed; the Phere start of 10:30 AM is yours). Used by the calendar entries. |
| `muhuratDetails` | The five diya medallions: Wed / 10 / Feb / 2027 (Vikram Samvat 2083) / 10:30. Check the samvat note. |
| `celebrations[].dressCode` | "Dress code coming soon" for all eight (on hold). |
| `celebrations[].swatches` | Placeholder colours for all eight. |
| `celebrations[].venue` | All set to "The Grand Bahubali Resort, Balotra". Change any that differ. |
| `story` | Four placeholder moments (title and copy). |
| `thali` | Eight placeholder dishes (Jain: no onion, garlic or root vegetables). Replace with the real menu. |
| `rsvp.maxGuests` | 6 seats per invite. |
| `rsvp.meals` | Jain / Jain before sunset (chauvihar) / No preference. |
| `couple.welcome`, `couple.signOff` | Written for you. Edit freely. |
| Ascent and chapter lines | `src/components/sections/*.tsx` (e.g. the two lines in `Exterior.tsx`). |
| `credits` | Two short lines. |

## Sound

| What | Where |
| --- | --- |
| Background music | `MUSIC_URL` in `src/lib/audio.ts`. Empty means a soft synthesised drone. Put e.g. `public/audio/shehnai.mp3` there and set `MUSIC_URL = "audio/shehnai.mp3"`. Sound only plays after a guest switches it on. |

## Replies and blessings

| What | Where |
| --- | --- |
| Form endpoint | `NEXT_PUBLIC_FORM_ENDPOINT` (see `.env.example`). On GitHub, set it as an Actions **variable** with that name. While it is empty, RSVP and blessings show a friendly "coming soon" note. Blessings are kept on the guest's own device for now. |
