# morningbrief.dashable.dev — build plan

**What:** A landing page that *is* the product. Visitors walk a sectioned flow of ~100
pre-filled questions and get a copy-paste prompt that turns any LLM (Claude / ChatGPT /
Gemini) into a personalized daily morning brief.

**Decisions (locked):**
- Scope: morning-brief-specific (not a generic prompt builder).
- Flow: 100 questions across 10 sections, **section-per-screen**, every field pre-filled
  with a smart default. "Use defaults & finish" escape at every step. Section toggles skip
  whole sections.
- Output: loading animation → generated prompt in a copy box → paste instructions. No
  backend, no API keys, no capture. Pure client-side toy.
- Stack: vanilla HTML/CSS/JS, single static site. Cloudflare Pages → morningbrief.dashable.dev.
- Repo: public github.com/sboghossian/morningbrief. License: MIT (viral toy, max forkability).

## Tasks
- [x] Scaffold dir + plan
- [x] js/questions.js — 10 sections × ~10 questions, each with default + prompt() mapper
- [x] js/app.js — flow state, renderer (text/select/multi/toggle/number/textarea), nav,
      progress, loading, prompt assembler, copy + instructions
- [x] css/styles.css — sunrise aesthetic, landing + flow + result views
- [x] index.html — landing (hero / with-vs-without / 3 steps / sample / CTA) + flow + result
- [x] README.md (honest), LICENSE (MIT), .gitignore
- [x] Local smoke test (headless): landing loads, flow advances, prompt generates
- [x] git init + commit (conventional)
- [x] gh repo create sboghossian/morningbrief --public + push
- [x] Cloudflare Pages deploy + custom domain morningbrief.dashable.dev
- [x] Verify live URL

## Notes / lessons
- Honored "100 questions" but section-per-screen + pre-filled defaults to kill drop-off.
- Pushback logged: the magic of yalla-brief tuning was adaptive defaults, not raw volume.
