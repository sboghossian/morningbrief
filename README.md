# 🌅 morningbrief

**Design the morning brief that was built for you — then run it on any AI.**

Live: [morningbrief.dashable.dev](https://morningbrief.dashable.dev)

morningbrief is a single static page that *is* the product. You walk through ~100
pre-filled questions across 10 sections (about you, format, news, markets, weather,
calendar, inbox, health, inspiration, finishing touches). At the end you get one clean,
copy-paste **prompt** that turns Claude, ChatGPT, or Gemini into a personal morning brief —
your topics, your tone, your length, your timezone.

## The honest version

This is a **prompt generator**, not an app that emails you. The output is text you own and
paste anywhere. That's the point:

- **Free.** No signup, no account, no API keys.
- **Private.** Pure client-side — your answers never leave your browser. No backend, no
  analytics, no storage.
- **Portable.** Works with whatever AI you already pay for.
- **Honest about live data.** A pasted prompt can't read your real calendar or today's
  headlines. The generated prompt instructs your AI to use its own tools/integrations where
  it has them, or ask you to paste the data — and to *never fabricate* headlines, prices,
  weather, or events.

## How it works

1. **Answer** — 10 short sections, every field pre-filled with a smart default. Accept a
   default in one tap, or make it exactly yours. Toggle whole sections off if you don't want
   them.
2. **Generate** — your answers are assembled client-side into one structured prompt.
3. **Paste & run** — drop it into your AI. Save it as a Claude Project / Custom GPT / Gem to
   get a brief every morning.

## Run locally

It's plain HTML/CSS/JS — no build step.

```bash
# any static server works
python3 -m http.server 8000
# then open http://localhost:8000
```

## Project structure

```
index.html        landing + flow + loading + result views
css/styles.css    sunrise aesthetic
js/questions.js   the 100 questions (10 sections), each with a default + prompt mapper
js/app.js         flow state, rendering, prompt assembly, copy
```

### Adding or editing questions

All content lives in `js/questions.js`. Each question carries a `default` and a
`prompt(value, answers)` function that returns the line it contributes to the final prompt
(return `null` to contribute nothing). Sections with a `gate` are skipped entirely when their
toggle is off.

## License

MIT — fork it, remix it, ship your own.

---

Built with [Claude Code](https://claude.com/claude-code). Part of the
[dashable.dev](https://dashable.dev) experiments.
