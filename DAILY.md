# HypeVault daily routine (for the scheduled Claude task)

Goal: every day make today's stories (EN + HI), post them to YouTube (HypeVault) and Instagram (hypevaultclips.360), message Prachit on Telegram, then clean up. Follow `.claude/skills/reels/SKILL.md` and `CLAUDE.md` for all rules (simple words, hook in the first 3 seconds, every action shown with contact, comedy beats, no empty scenes, ending "Follow for more crazy stories").

## Steps
0. Setup: `npm ci`; `pip install numpy pocketsphinx`; need ffmpeg and Chrome (Remotion). If something is missing, say so on Telegram and stop.
1. Topic: pick a story with high viral potential that is NOT in `posted.json`. Open real sources and note them. Make every day a different format, setting and joke style.
2. Write EN + HI voice scripts (simple words, emotion tags), captions, story json (`python tools/check-anchors.py` must say OK).
3. Voice with vidIQ voiceover (EN "Liam" TX3LPaxmHKxFdv7VOQHJ, HI "Bunty" FZkK3TvQ0pjyDmT8fzIW). Download the mp3 (the task environment must allow assets.vidiq.com).
4. `python tools/captions/align_forced.py ... --lang en|hi`, `python tools/sfx.py ...`, add a royalty-free/self-made music bed under the voice, render 1080x1920 with Remotion, mix audio with ffmpeg.
5. Make title, description and hashtags (growth pack in SKILL.md).
6. Post with the connected Zapier actions: YouTube upload (HypeVault channel), Instagram publish video (hypevaultclips.360). Schedule at the best times if asked.
7. Telegram: send Prachit (chat id 8895492294) a message with titles, links or scheduled times, and any errors.
8. Clean up: delete rendered videos, audio and temp files in this working folder. Never delete anything from the channels. Append the story to `posted.json` and commit.

## Known gaps (tell Prachit if one blocks a run)
- Each new story needs new shot code in the style of `src/reels/lustig/Story.tsx` (this is the heavy part).
- Instagram posting through Zapier needs the Facebook Page link to be fixed.
- Rendering in the cloud environment is untested.
