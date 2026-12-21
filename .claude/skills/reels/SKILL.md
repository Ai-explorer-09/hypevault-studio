---
name: reels
description: Make a finished vertical (9:16) reel from one line such as "reel banao: <topic>" or "make a reel: <topic>". Research, script (approval gate), voice, word-synced captions, scenes, render, self-check, then the post caption and hashtags.
---

# Reel workflow

Follow the steps in order. Never skip the two gates: **script approval** (step 2) and **self-check** (step 7).
Read `CLAUDE.md` first for commands, folders and ground rules. The reel id is a short lowercase slug of the topic (`sleep-mistakes`).

## 0. Read the request

Pull out: topic, language (English / Hindi / Hinglish), avatar style (`flat`, `illustrated`, `pixel`, `none`), brand preset, handle. If something is missing, use a default and say so in one line. Ask a question only when the topic itself is unclear.
Before starting check the tools instead of asking the user: `node -v`, `ffmpeg -version`, `ls node_modules` (if missing: `npm install`).

## 1. Research

- Open real sources (web search, then fetch the page). Prefer primary sources: studies, official sites, the product's own docs.
- Keep a list: claim, number, source URL. **A number or claim without a source you opened is cut or labelled as opinion.**
- Skip trivia everybody has seen. Look for the one surprising, specific, useful fact.

## 2. Script, then STOP

`npm run new -- <id>` scaffolds the reel. Write `projects/<id>/script.md`:

1. **HOOK (0-3 s)**: a specific claim, number or question. No "Hey guys", no greeting, no logo. The first spoken word must already be the point.
2. **PROMISE (3-5 s)**: what they get if they stay.
3. **BODY**: 2-4 beats, one idea each, 4-8 s per beat. A new scene for every beat.
4. **TWIST / PAYOFF**: the surprising part, saved for the end of the body.
5. **CTA**: comment keyword ("Comment KIT and I send it") that matches something real you can deliver.
6. **Facts and sources**: the table from step 1.

Rules: under 60 s (about 150 spoken words at most, 110 is comfortable), short sentences, spoken language, one idea per sentence, no filler. Hinglish scripts: write them the way people speak, in Roman letters unless the user wants Devanagari.

Also write `voice.txt` (the exact words spoken) and `captions.txt` (the exact words shown on screen, same order; usually identical, numbers may be written as digits).

**Show the script, the sources and the plan (avatar, preset), then wait for a clear yes.** Do not generate voice or render before it. If they change something, edit and show again.

## 3. Voice

Ask which one, unless the user already said:

- OpenAI: `npm run voice -- <id> --provider openai --voice cedar --style "warm, quick, friendly"`
- ElevenLabs: `npm run voice -- <id> --provider elevenlabs`
- Own recording: `npm run voice -- <id> --provider own --file <path>`

Keys come from the environment or `.env`. Never print or write a key. If a key is missing, tell the user which variable to set. The command warns if the voice is over 58 s: shorten the script.

## 4. Caption sync

`npm run sync -- <id> --lang en` (`hi` for Hindi/Hinglish, `auto` if unsure). If it says the tool is not set up: `npm run setup:captions` once.
Read the "Matched" percentage. Under 70 % means `captions.txt` differs from what was spoken: fix the text (or the voice) and run again. Words in "Filled stretches" are estimated: if one is long, say so.
This writes `public/reels/<id>/captions.words.json` and `mouth.json`.

## 5. Scenes

Edit `src/reels/<id>/Reel.tsx`. Look at `src/reels/demo/Reel.tsx` first: it is the pattern.

- Time everything from the words, never from guessed seconds: `t.atText("word")`, `t.atText("word", fallbackSec, occurrence)`, `t.at(n)`. These are absolute frames. `t.duration()` is the length.
- One `SceneBlock id from to` per beat. Its children are stacked in the content area above the avatar (about 680 px tall, 960 px wide). Keep each scene to 1-3 elements.
- Elements: `Title` (use `[[word]]` for accent), `Card` + `Line`, `BigNumber`, `Sticker` (x, y in frame px, put it beside the avatar, x >= 440, y about 1000-1250), `EndCard` (last scene, with the comment keyword).
- Pacing: a new scene every 4-8 s, something pops or changes about every 2 s, the number or key word appears exactly when it is spoken, the hook scene is on screen from frame 0.
- Colours and fonts come from `src/brand.ts` through the components. Do not hard-code colours in a reel. Do not restyle the brand unless asked.
- Avatars: set `avatar="illustrated" | "pixel"` via props, or leave `flat`. For sprite avatars write the pose list by hand: `{ at: <seconds>, pose: "finger-up" }`. Pose names: see `POSE_NAMES` in `src/avatars/sheets.ts`. Use `debugCell` on `ReelFrame` to see cell numbers. Do not build an automatic pose engine unless asked.
- Register new variants (other avatar or preset) in `src/reels/registry.ts` under `variants`.
- Run `npm run typecheck` after every edit round.
- Preview with `npm run studio` if the user wants to look.

### Story style (cartoon channel): the default for the YouTube/Instagram channel

Use this instead of Title/Card scenes when the reel is a true story. Pattern: `src/reels/lustig/Reel.tsx` (copy it).

- `<ReelFrame ... avatar="none" captionStyle="word">` gives one big word at a time.
- One `<Shot from to zoom>` per beat, 15-20 shots, each 1.5-3.5 s, each starting on a spoken word (`A("word", occurrence)`).
- Per shot: `Backdrop` (day, dusk, night, hotel), `Person` (mood, arms, hat, hair, flip, `from` to slide in), props (`Eiffel`, `Case`, `Badge`, `Train`...), and one `Burst` (big comic word) timed to the spoken word. Add new props in `src/cartoon/Props.tsx` when a story needs them.
- Vary the camera: close-up shots (scale 2.3) alternate with wide shots, use `shakeAt` on impacts.
- Keep headlines (Burst) below y = 300 and inside the width; Burst shrinks long text itself.
- Every story: surprising true event, hook in the first sentence, twist near the end, "Follow for more ..." last.
- Language: write Hindi stories in Hindi (Devanagari in captions.txt/voice.txt, `--lang hi` for voice and sync). Daily plan from the user: 2 Hindi + 2 English videos.
- Voice: a HUMAN voice is required (never ship a robotic one). Best: vidIQ voiceover (ElevenLabs voices, ~14 credits per reel): English "Liam", Hindi "Bunty". Write emotion tags in the voice text, e.g. `[excited]`, `[whispers]`, `[sarcastic]`, `[laughs]`, and use `...` for dramatic pauses; keep tags OUT of captions.txt. Free fallback: `npm run voice -- <id> --provider edge [--lang hi]`.
- Sound effects: `python tools/sfx.py src/reels/<story>/story.<lang>.json public/reels/<id>/captions.words.json -o public/reels/<id>/sfx.wav --seconds <voice length>` (whoosh on every cut, pop on every headline, thud, cash, siren, sad trombone...). `ReelFrame sfx` plays it.
- Story reels are data-driven: `src/reels/lustig/Story.tsx` + `story.<lang>.json` (cut anchors = spoken words, headline texts, sound cues). A new story = copy Story.tsx, rewrite the shots, write the two json files. Hindi: `brand.font = "Devanagari"` (Story does it when lang="hi").
- Hook rule (first 3 s): the first sentence is the most shocking fact, the first frame already shows a big visual (stamp slam, shake, coins, reaction faces) and a headline, and a question is left open that only the end answers.
- Retention rule: every ~2 s a new shot; every shot has a reaction (shock/sweat/sparkle/faint) or a visual gag, not just a picture; one twist near the end that is funnier or crazier than the hook; short punchy sentences with pauses before the reveal.

## 6. Render

`npm run render -- <id>` writes `out/<id>.mp4`. (Another variant: `--comp <id>-Pixel`.)
First render needs internet (browser + fonts). If the browser fails, set `BROWSER_EXECUTABLE` to Chrome; the scripts retry with a Chrome they find.

## 7. Self-check (mandatory)

`npm run check -- <id>` renders sample frames with the Instagram no-go zones in red, measures every element and writes `out/<id>/check/contact.jpg` and `report.json`.

1. Read the printed problems: outside the safe zone, text overflow, overlaps, empty scenes.
2. **Open `contact.jpg` with the image viewer and look at it.** The tool cannot see ugly. Look for: text too small or cramped, a scene that looks empty, caption covering content, avatar overlapping text, hook not visible in the first frame, wrong pose for the spoken word, brand colours off.
3. Fix, re-render, run the check again. Repeat until clean.

Never present a video you have not checked this way.

## 8. Hand over

Give the user:

- the file path (`out/<id>.mp4`) and its length;
- the **post caption** (first line repeats the hook, one line of value, the comment CTA) and **hashtags** (5-8, mix of broad and niche, no banned or spammy tags);
- the sources list, so they can verify the facts;
- anything estimated or unverified, stated plainly (filled caption stretches, claims presented as opinion).

Posting: this kit does not upload anything. The user posts the file, or sets up a separate uploader. Do not claim a reel was posted.

## Quality bar

If the answer to any of these is no, fix it before handing over: Is the first second interesting without sound? Is there one clear idea? Can a viewer repeat the main point? Would the reel still be worth watching if the avatar were removed? Is every fact sourced? Repetitive, copy-pasted reels do badly on both platforms: vary the hook, the visuals and the structure from reel to reel.

## Channel rules (from the owner)
- Use SIMPLE words everywhere (voice, headlines, titles): "trickster", "big idea", "junk", "lots of money".
- The ending line is always "Follow for more crazy stories." (or a Hindi version). Never say "true stories".
- Scenes must never look empty: bunting, balloon, plants, curtains, sparkles, props, a background gag.
- Every spoken action is SHOWN with real contact (hand over = the item passes hand to hand; hit = the tool touches the target).
- Run `python tools/check-anchors.py <story json> <captions.txt>` before making a voice.

## Daily auto-post flow (when the owner asks for it)
1. Pick the story (viral potential, facts opened and sourced), write EN + HI scripts in simple words.
2. Voice: vidIQ voiceover (Liam EN, Bunty HI), emotion tags in voice text only.
3. `align_forced.py` for word times, `sfx.py`, `check-anchors.py`, render at 1080x1920 (render on a machine with Chrome; local Desktop task is fastest).
4. Post 2 EN + 2 HI per day to YouTube Shorts and Instagram Reels at planned times (title, description, hashtags), then send a Telegram message with the links.
5. Delete the finished render and temp files from the work folder the same day (never delete anything from the channels).

## Growth pack (make for EVERY video, EN and HI separately)
- **Title** (max 60 characters, simple words): the shocking fact in the first 4 words + 1 emoji. Example: "He SOLD the Eiffel Tower... TWICE 😱".
- **Description / caption**: line 1 = the hook; then a 2-line teaser; then a question to make people comment ("Would you have bought it? 👇"); then "Follow for more crazy stories"; then hashtags.
- **Hashtags**: YouTube = #shorts + about 10 relevant ones (more than 15 and YouTube ignores ALL of them). Instagram = about 8-12 mixed: 3 broad (#reels #viral #fyp), 4 topic (#storytime #history #funnyvideos #crazystories), 3 niche. Hindi videos also get Hindi/Hinglish tags. Never stuff unrelated tags.
- **Music**: a background track under the voice (about 12-15 % loudness, ducked while the voice speaks), different style per video. Only royalty-free or self-made tracks: copyrighted trending songs get the video muted or claimed. Trending in-app audio can only be added by hand inside the app, not through any API.
- **Hook**: the craziest moment is in the first 3 seconds, on screen from frame 0, with big simple text.
- **Variety**: each video is a different format, place and joke style (logical or absurd). A new gag or reaction about every 2 seconds. Never repeat the same story setup twice in a row.
- Simple words and simple names in the voice, headlines, titles and descriptions.
