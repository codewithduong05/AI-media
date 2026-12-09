# ĐỦ THỨ HAY Studio

Local-first control center for ideas and short-form production files in this repository.

## Run locally

```bash
cd studio
npm install
npm run dev
```

Open the local URL printed by the command. The dev launcher selects free loopback ports for both UI and API, so it can run beside the reference AI-media Studio and avoids existing port conflicts. For the production UI:

```bash
npm run build
npm start
```

Then open <http://127.0.0.1:3100>. Set `STUDIO_PORT` to another available port if needed.

Studio stores idea records and job history under the ignored `studio/data/` directory. Ideas are
converted into new `shorts/short-N-<slug>/` folders only after approval; existing project folders
are never overwritten. Script approval requires at least one saved source marked verified. Local
Vietnamese TTS is an explicit per-project action and uses the repo's existing VieNeu preset.

AI research, model calls, full pipeline automation, Remotion rendering and upload are not connected
in this workspace. The UI displays these as unavailable rather than simulating them. Project
storyboards, research notes, QA checklist and SEO metadata are structured JSON files alongside the
existing `script.md` and `beats.json` contracts.
