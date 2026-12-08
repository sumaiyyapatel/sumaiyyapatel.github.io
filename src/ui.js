// DOM side of the portfolio: section panel, pins, header nav, loader.
import { PROFILE, SECTIONS, SECTION_ORDER, HOTSPOTS } from './data.js';

const esc = (s = '') =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const ext = (href) => (href.startsWith('http') ? 'target="_blank" rel="noopener noreferrer"' : '');

export function renderSectionBody(key) {
  const s = SECTIONS[key];
  switch (key) {
    case 'work':
      return `
        <p class="lede">${esc(s.intro)}</p>
        <div class="tickets">${s.caseStudies
          .map(
            (c) => `
          <a class="ticket" href="${esc(c.href)}" ${ext(c.href)}>
            <span class="ticket__top"><span class="ticket__name">${esc(c.name)}</span><span class="pill">${esc(c.kind)}</span></span>
            <span class="ticket__line">${esc(c.line)}</span>
            <span class="ticket__meta"><span>Focus <b>${esc(c.focus)}</b></span><span>Status <b>${esc(c.status)}</b></span><span class="ticket__cta">Read case study ↘</span></span>
          </a>`,
          )
          .join('')}</div>
        <p class="label">Side quests</p>
        <ul class="rows">${s.sideQuests
          .map(
            (q) => `
          <li><a href="${esc(q.href)}" ${ext(q.href)}>
            <span class="rows__name">${esc(q.name)}</span>
            <span class="rows__meta">${esc(q.tags)} · ${esc(q.year)}</span>
            <span class="rows__arrow" aria-hidden="true">→</span>
          </a></li>`,
          )
          .join('')}</ul>`;
    case 'skills': {
      const words = (list, dir) =>
        list.map((w, i) => `<li><sup>${dir === 'across' ? [2, 6, 7, 8, 9][i] : i + 1}</sup>${esc(w)}</li>`).join('');
      return `
        <p class="lede">${esc(s.intro)}</p>
        <div class="crossword">
          <div><p class="label">Across</p><ul class="words">${words(s.across, 'across')}</ul></div>
          <div><p class="label">Down</p><ul class="words">${words(s.down, 'down')}</ul></div>
        </div>
        <p class="label">Also in the toolbox</p>
        ${s.toolbox
          .map(
            (g) => `<div class="group"><h3>${esc(g.group)}</h3><ul class="chips">${g.items
              .map((i) => `<li>${esc(i)}</li>`)
              .join('')}</ul></div>`,
          )
          .join('')}`;
    }
    case 'about':
      return `
        <h3 class="display">I design things that feel like their <mark>brand,</mark> and the <mark>systems</mark> that keep them that way.</h3>
        <p class="lede">${esc(s.story)}</p>
        <p class="label">What I focus on</p>
        <div class="cards">${s.focus
          .map((f) => `<div class="card"><h3>${esc(f.name)}</h3><p>${esc(f.text)}</p></div>`)
          .join('')}</div>
        <p class="label">Education</p>
        <ol class="timeline">${s.education
          .map((e) => `<li><span class="mono">${esc(e.when)}</span><h3>${esc(e.name)}</h3><p>${esc(e.where)}</p></li>`)
          .join('')}</ol>`;
    case 'contact':
      return `
        <h3 class="display">Hiring a product designer <mark>who ships?</mark></h3>
        <p class="lede">${esc(PROFILE.status)}</p>
        <a class="email" href="mailto:${esc(PROFILE.email)}">${esc(PROFILE.email)}</a>
        <div class="btns">
          <a class="btn" href="mailto:${esc(PROFILE.email)}?subject=${encodeURIComponent('CV request')}">Request CV</a>
          <a class="btn btn--ghost" href="mailto:${esc(PROFILE.email)}">Email me</a>
        </div>
        <p class="label">Elsewhere</p>
        <ul class="rows">${s.links
          .map(
            (l) => `<li><a href="${esc(l.href)}" ${ext(l.href)}><span class="rows__name">${esc(l.label)}</span><span class="rows__arrow" aria-hidden="true">↗</span></a></li>`,
          )
          .join('')}</ul>`;
    default:
      return '';
  }
}

export function createUI({ onSelect, onClose, onToggleTheme }) {
  const panel = document.getElementById('panel');
  const panelTitle = document.getElementById('panel-title');
  const panelTag = document.getElementById('panel-tag');
  const panelBody = document.getElementById('panel-body');
  const pinsEl = document.getElementById('pins');
  const nav = document.getElementById('nav');
  let current = null;

  nav.innerHTML = SECTION_ORDER.map((k) => {
    const h = HOTSPOTS.find((x) => x.key === k);
    return `<button type="button" data-key="${k}">${esc(h.label)}</button>`;
  }).join('');
  nav.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-key]');
    if (btn) onSelect(btn.dataset.key);
  });

  document.getElementById('panel-close').addEventListener('click', () => onClose());
  document.getElementById('home').addEventListener('click', () => onClose());
  document.getElementById('theme-toggle').addEventListener('click', () => onToggleTheme());
  document.querySelectorAll('[data-open]').forEach((b) => b.addEventListener('click', () => onSelect(b.dataset.open)));

  const step = (dir) => {
    const i = SECTION_ORDER.indexOf(current);
    onSelect(SECTION_ORDER[(i + dir + SECTION_ORDER.length) % SECTION_ORDER.length]);
  };
  document.getElementById('panel-prev').addEventListener('click', () => step(-1));
  document.getElementById('panel-next').addEventListener('click', () => step(1));

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && current) onClose();
    if (current && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) step(e.key === 'ArrowRight' ? 1 : -1);
  });

  // Pins: one DOM button per hotspot, positioned every frame from 3D.
  const pins = new Map();
  for (const h of HOTSPOTS) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = h.action ? 'pin pin--note' : 'pin';
    b.dataset.key = h.key;
    b.innerHTML = h.action
      ? `<span class="pin__dot" aria-hidden="true"></span><span class="pin__note">${esc(h.label)}</span>`
      : `<span class="pin__dot" aria-hidden="true"></span><span class="pin__label">${esc(h.label)}</span>`;
    if (h.action) b.setAttribute('aria-label', 'Switch the lamp (dark mode)');
    b.addEventListener('click', () => (h.action ? onToggleTheme() : onSelect(h.key)));
    pinsEl.appendChild(b);
    pins.set(h.key, b);
  }

  function open(key) {
    const section = SECTIONS[key];
    const swapping = current && current !== key;
    current = key;
    const fill = () => {
      panelTag.textContent = section.tag;
      panelTitle.textContent = section.title;
      panelBody.innerHTML = renderSectionBody(key);
      panelBody.scrollTop = 0;
      panel.classList.remove('is-swapping');
    };
    if (swapping) {
      panel.classList.add('is-swapping');
      setTimeout(fill, 180);
    } else fill();
    panel.classList.add('is-open');
    panel.setAttribute('aria-hidden', 'false');
    panel.inert = false;
    document.body.classList.add('panel-open');
    nav.querySelectorAll('button').forEach((b) => b.setAttribute('aria-current', b.dataset.key === key ? 'true' : 'false'));
  }

  function close() {
    current = null;
    panel.classList.remove('is-open');
    panel.setAttribute('aria-hidden', 'true');
    panel.inert = true;
    document.body.classList.remove('panel-open');
    nav.querySelectorAll('button').forEach((b) => b.setAttribute('aria-current', 'false'));
  }
  panel.inert = true;

  function setHovered(key) {
    pins.forEach((el, k) => el.classList.toggle('is-hot', k === key));
  }

  return { open, close, pins, setHovered, get current() { return current; } };
}

export function setLoader(progress) {
  const bar = document.getElementById('loader-bar');
  const pct = document.getElementById('loader-pct');
  if (bar) bar.style.transform = `scaleX(${progress})`;
  if (pct) pct.textContent = `${Math.round(progress * 100)}%`;
}

export function hideLoader() {
  const loader = document.getElementById('loader');
  loader.classList.add('is-done');
  setTimeout(() => loader.remove(), 900);
  document.body.classList.add('is-ready');
}

// If WebGL isn't available, show everything as a plain page instead.
export function renderFallback(message) {
  document.body.classList.add('no-webgl', 'is-ready');
  document.getElementById('loader')?.remove();
  const el = document.getElementById('fallback');
  el.hidden = false;
  el.innerHTML =
    `<p class="fallback__note">${esc(message)}</p>` +
    SECTION_ORDER.map(
      (k) => `<section class="panel__body"><p class="tag">${esc(SECTIONS[k].tag)}</p><h2>${esc(SECTIONS[k].title)}</h2>${renderSectionBody(k)}</section>`,
    ).join('');
}
