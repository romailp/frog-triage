# Frog Triage

Personal productivity app (Eat That Frog style) with A/B/C triage, habits, dailies, and light gamification.

## Run locally

Open `index.html` in a browser (double-click, or serve the folder):

```bash
python3 -m http.server 8080
```

Then visit http://localhost:8080

## Profiles (Romi + partner)

Use a **separate profile for each person** so tasks never overwrite each other:

1. Open ⚙️ Settings → Profiles → type a name (e.g. your partner’s) → **Add**
2. Switch profiles with the **Profile** dropdown in the header
3. Each profile has its own local save and its own GitHub Gist ID (recommended: one Gist per person)

Cloud sync compares timestamps. If both this device and the cloud changed, you’ll see **Keep mine / Use cloud / Cancel** — never a silent overwrite.

## Auto-backup

With **Enable auto-backup** on, the app writes a backup a few seconds after each change (OneDrive-style), containing tasks/habits/XP only — **never API keys or tokens**.

- **Chrome / Edge:** click **Choose backup folder** once; backups go there as `frog-triage-backup.json` (plus a few dated copies).
- **Safari / others:** folder picker isn’t available; backups stay in the browser, and you can **Download latest** or **Restore from file**.

## Settings (optional)

In the app ⚙️ settings (stored only in your browser):

- OpenRouter API key — AI triage and sticky-note image extraction (shared)
- GitHub token + Gist ID — optional cloud sync (**per profile**)
- Auto-backup folder / restore

API keys are never committed in this repo and are never written into backup files.

## Midnight while open

If you leave the tab open past midnight, the new-day check also runs about every minute, when you return to the tab, and on window focus (without double-firing while a day-rollover dialog is open).

## Install as an app (PWA files, not released yet)

These files are the first step towards installing Frog Triage like a normal app (for example on a phone) and opening it offline:

- `manifest.json` — tells the browser the app's name, colours, and which icons to use when it is installed.
- `sw.js` — the "service worker". It saves a copy of the app files so Frog Triage can still open without internet. It never touches OpenRouter (AI) or GitHub Gist (sync) calls.
- `icons/` — the app icons (`icon-192.png` and `icon-512.png`).

Service workers only work when the app is served over `http://localhost` or `https://`. Opening `index.html` directly by double-clicking still works exactly as before.

## Version

Current tracked build: **V2.4.7**

V2.4.7: "Analyse & Triage" fixed so it stops getting stuck. It tries live free OpenRouter models first, then falls back to two cheap paid models (gpt-4o-mini, gemini-2.5-flash-lite) using your OpenRouter credits. Each model has its own timeout (12s free / 15s paid, 55s total), dead free models were removed, and errors now say what really happened (bad key, no credits, rate limited, timed out) instead of always "busy".

V2.4.6: new "Take a break" option in Settings. Pick 1-14 days and the daily "Yesterday's Activity" catch-up question is hidden for that long (header shows "On a break until ..." with a Resume button). Break days are never asked about later and never cost HP. The break is saved per profile and syncs through the Gist and backups.

V2.4.5: "Analyse & Triage" no longer gets stuck on 429 busy errors. Longer, mixed-provider free model lists; a busy model is skipped straight away, with at most one short wait and final retry (max 6 attempts, about 30s). A used-up daily free limit shows a clear message, and the button shows "Trying model 2 of 5…".

V2.4.4: photo upload no longer fails with "not valid JSON". The AI calls now use an explicit list of free OpenRouter models (tried in order) instead of `openrouter/free`, and odd AI replies show a friendly message.

V2.4.3: level-up Poké Ball celebration.

Notable since V2.4: gentler XP leveling, midnight-while-open checks, automatic backups, multi-profile isolation + sync conflict UI, safer toast/HTML escaping.
