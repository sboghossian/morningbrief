/* app.js — flow state, rendering, prompt assembly. No dependencies. */
(function () {
  'use strict';

  // ── State ──────────────────────────────────────────────────────────────
  const answers = {};
  SECTIONS.forEach(s => s.questions.forEach(q => {
    answers[q.id] = Array.isArray(q.default) ? q.default.slice() : q.default;
  }));
  let current = 0; // section index

  // ── Elements ───────────────────────────────────────────────────────────
  const $ = sel => document.querySelector(sel);
  const views = {
    landing: $('#landing'),
    flow: $('#flow'),
    loading: $('#loading'),
    result: $('#result'),
  };
  function show(view) {
    Object.values(views).forEach(v => v.classList.add('hidden'));
    views[view].classList.remove('hidden');
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
  }

  // ── Question rendering ───────────────────────────────────────────────────
  function chip(qid, val, active) {
    return `<button type="button" class="chip${active ? ' active' : ''}" data-qid="${qid}" data-val="${escapeAttr(val)}">${escapeHtml(val)}</button>`;
  }

  function renderQuestion(q) {
    const v = answers[q.id];
    let control = '';
    switch (q.type) {
      case 'text':
        control = `<input class="field" type="text" data-qid="${q.id}" value="${escapeAttr(v || '')}" placeholder="${escapeAttr(q.placeholder || '')}">`;
        break;
      case 'number':
        control = `<input class="field" type="number" data-qid="${q.id}" value="${escapeAttr(v || '')}" placeholder="${escapeAttr(q.placeholder || '')}">`;
        break;
      case 'textarea':
        control = `<textarea class="field" rows="2" data-qid="${q.id}" placeholder="${escapeAttr(q.placeholder || '')}">${escapeHtml(v || '')}</textarea>`;
        break;
      case 'toggle':
        control = `<div class="chips">${chip(q.id, 'Yes', v === 'Yes')}${chip(q.id, 'No', v === 'No')}</div>`;
        break;
      case 'select':
        control = `<div class="chips">${q.options.map(o => chip(q.id, o, v === o)).join('')}</div>`;
        break;
      case 'multi':
        control = `<div class="chips">${q.options.map(o => chip(q.id, o, Array.isArray(v) && v.includes(o))).join('')}</div>`;
        break;
    }
    const help = q.help ? `<p class="q-help">${escapeHtml(q.help)}</p>` : '';
    return `<div class="q"><label class="q-label">${escapeHtml(q.label)}</label>${help}${control}</div>`;
  }

  function renderSection() {
    const s = SECTIONS[current];
    const gated = !!s.gate;
    const on = !gated || answers[s.gate] === 'Yes';

    const gateQ = gated ? s.questions.find(q => q.gateToggle) : null;
    let body;
    if (gated && !on) {
      // show only the include toggle + a muted note
      body = renderQuestion(gateQ) +
        `<p class="skip-note">This section is off — your brief will skip it. Flip it on to customize.</p>`;
    } else {
      body = s.questions.map(renderQuestion).join('');
    }

    const progress = Math.round(((current) / (SECTIONS.length - 1)) * 100);
    const isLast = current === SECTIONS.length - 1;

    $('#flow').innerHTML = `
      <div class="flow-head">
        <div class="flow-progress"><span style="width:${progress}%"></span></div>
        <div class="flow-meta">
          <span class="step-count">Section ${current + 1} of ${SECTIONS.length}</span>
          <button type="button" class="link-btn" id="finish-now">Use defaults & finish →</button>
        </div>
      </div>
      <div class="section-card">
        <div class="section-title"><span class="section-icon">${s.icon}</span>
          <div><h2>${escapeHtml(s.title)}</h2><p>${escapeHtml(s.blurb)}</p></div>
        </div>
        <div class="q-list">${body}</div>
      </div>
      <div class="flow-nav">
        <button type="button" class="btn ghost" id="prev" ${current === 0 ? 'disabled' : ''}>← Back</button>
        <button type="button" class="btn primary" id="next">${isLast ? 'Build my prompt ✦' : 'Next →'}</button>
      </div>`;
  }

  // ── Events (delegated) ───────────────────────────────────────────────────
  $('#flow').addEventListener('click', e => {
    const t = e.target;
    if (t.dataset && t.dataset.qid && t.classList.contains('chip')) {
      const qid = t.dataset.qid, val = t.dataset.val;
      const q = findQuestion(qid);
      if (q.type === 'multi') {
        const arr = Array.isArray(answers[qid]) ? answers[qid].slice() : [];
        const i = arr.indexOf(val);
        if (i >= 0) arr.splice(i, 1); else arr.push(val);
        answers[qid] = arr;
      } else {
        answers[qid] = val;
      }
      renderSection();
      return;
    }
    if (t.id === 'prev') { current = Math.max(0, current - 1); renderSection(); }
    else if (t.id === 'next') {
      if (current === SECTIONS.length - 1) generate();
      else { current++; renderSection(); }
    }
    else if (t.id === 'finish-now') generate();
  });

  $('#flow').addEventListener('input', e => {
    const t = e.target;
    if (t.dataset && t.dataset.qid && t.classList.contains('field')) {
      answers[t.dataset.qid] = t.value;
    }
  });

  // ── Prompt assembly ──────────────────────────────────────────────────────
  function assemblePrompt() {
    const out = [];
    out.push('You are my personal morning-brief assistant.');
    out.push('');
    out.push('Every morning, generate ONE concise briefing tailored to the preferences below. Treat all of this as standing instructions. Use the current date and my timezone.');

    SECTIONS.forEach(s => {
      if (s.gate && answers[s.gate] !== 'Yes') return;
      const lines = [];
      s.questions.forEach(q => {
        if (q.gateToggle || typeof q.prompt !== 'function') return;
        const line = q.prompt(answers[q.id], answers);
        if (line) lines.push('- ' + line);
      });
      if (lines.length) {
        out.push('');
        out.push('## ' + s.title);
        out.push(lines.join('\n'));
      }
    });

    out.push('');
    out.push('## Handling missing or live data');
    out.push('- If you have tools or integrations (web, calendar, email, market data), use them.');
    out.push('- If you don\'t, clearly mark those items as needing live data and ask me to paste them.');
    out.push('- Never invent specifics — no fabricated headlines, prices, weather, events, or emails.');
    out.push('');
    out.push('— End of instructions. Generate today\'s brief now.');
    return out.join('\n');
  }

  function pasteTips() {
    const model = answers.fin_model || 'Any / not sure';
    const map = {
      'Claude': 'Open a new chat in Claude and paste this as your first message. To make it recur: save it as the custom instructions of a Claude <b>Project</b>, then just say “run my brief” each morning.',
      'ChatGPT': 'Open a new chat in ChatGPT and paste this in. To make it recur: save it as a <b>Custom GPT</b>’s instructions (or in Settings → Personalization), then say “morning brief” each day.',
      'Gemini': 'Open Gemini and paste this in. To make it recur: save it as a <b>Gem</b> and reuse it every morning.',
      'Any / not sure': 'Paste this as your first message in a fresh chat each morning — or save it wherever your assistant keeps reusable instructions (a project, a custom assistant, a saved prompt).',
    };
    return map[model] || map['Any / not sure'];
  }

  // ── Generate (loading → result) ──────────────────────────────────────────
  function generate() {
    show('loading');
    const msgs = ['Reading your answers…', 'Choosing your sections…', 'Tuning the tone…', 'Writing your prompt…'];
    let i = 0;
    const el = $('#loading-msg');
    el.textContent = msgs[0];
    const iv = setInterval(() => { i = (i + 1) % msgs.length; el.textContent = msgs[i]; }, 420);
    setTimeout(() => {
      clearInterval(iv);
      const prompt = assemblePrompt();
      $('#prompt-box').value = prompt;
      $('#paste-tips').innerHTML = pasteTips();
      const included = SECTIONS.filter(s => !s.gate || answers[s.gate] === 'Yes').length;
      $('#result-sub').textContent = `${included} sections · ${prompt.split('\n').filter(l => l.startsWith('- ')).length} tuned instructions`;
      show('result');
    }, 1750);
  }

  // ── Result actions ───────────────────────────────────────────────────────
  $('#copy-btn').addEventListener('click', async () => {
    const box = $('#prompt-box');
    try {
      await navigator.clipboard.writeText(box.value);
    } catch (_) {
      box.select(); document.execCommand('copy');
    }
    const btn = $('#copy-btn');
    const old = btn.textContent;
    btn.textContent = '✓ Copied';
    btn.classList.add('copied');
    setTimeout(() => { btn.textContent = old; btn.classList.remove('copied'); }, 1600);
  });
  $('#tweak-btn').addEventListener('click', () => { show('flow'); renderSection(); });
  $('#restart-btn').addEventListener('click', () => {
    SECTIONS.forEach(s => s.questions.forEach(q => {
      answers[q.id] = Array.isArray(q.default) ? q.default.slice() : q.default;
    }));
    current = 0; show('landing');
  });

  // ── Launch buttons on landing ────────────────────────────────────────────
  document.querySelectorAll('[data-start]').forEach(b =>
    b.addEventListener('click', () => { current = 0; show('flow'); renderSection(); }));

  // ── Helpers ──────────────────────────────────────────────────────────────
  function findQuestion(id) {
    for (const s of SECTIONS) for (const q of s.questions) if (q.id === id) return q;
    return null;
  }
  function escapeHtml(str) {
    return String(str).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  }
  function escapeAttr(str) { return escapeHtml(str).replace(/'/g, '&#39;'); }
})();
