# TripBoard

**Chat answers are walls of text. TripBoard burns the chat.**

TripBoard is a small original app built for the [Burn The Chat OpenUI Buildathon](https://www.burnthechat.com/). Instead of replying with paragraphs, the answer is written in **OpenUI Lang**, streamed line by line, and rendered as an interactive board: stat cards, timed itinerary stops, comparable options, tickable checklists and follow-up buttons that send `@ToAssistant(...)` actions back to the app.

## Try it

- Live demo: https://jm251.github.io/openui-tripboard/
- Pick a scenario (a 2-day Jaipur trip, a laptop shortlist, weeknight meals) or type your own request.
- Click follow-up buttons on the board ("Make it cheaper", "More food stops", "Slower pace") and watch a new OpenUI Lang program stream in.
- Tick checklist items, then edit the OpenUI Lang in the inspector and see the board re-render live, with renderer errors reported instead of a crash.

## How OpenUI is used

- A custom component library (`Board`, `Stat`, `Stop`, `Option`, `Check`, `ActionButton`) is defined with `defineComponent` and Zod schemas in `src/main.jsx`.
- `createLibrary` builds the library, and `<Renderer>` from `@openuidev/react-lang` renders the streamed OpenUI Lang against it.
- `ActionButton` uses `action()` props and `useTriggerAction`, so board buttons emit real OpenUI actions handled in `onAction`.
- The inspector shows the system prompt generated from the library (`library.prompt()`), ready to give to any LLM.

This demo uses a deterministic local generator that emits OpenUI Lang, so it runs anywhere with no API key. To use a real model, prompt it with the generated system prompt and stream its output into the same `<Renderer>`.

## Run locally

```bash
npm install
npm run dev
```

Build with `npm run build`. Deployment to GitHub Pages is automated by `.github/workflows/deploy.yml` on every push to `main`.

## Track

Build something useful on OpenUI.
