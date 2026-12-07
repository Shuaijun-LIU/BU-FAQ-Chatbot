import { state, storageNotice, campusURL } from './student.js';
import { respond, prompts } from './agent.js';
import { el, button, link, option } from './ui.js';

const box = document.querySelector('#chatbox'),
  input = document.querySelector('#question');
const sidebar = document.querySelector('#sidebar'),
  toggle = document.querySelector('#toggle-sidebar');
const topics = document.querySelector('#topics'),
  suggestions = document.querySelector('#questions-list');
let faq = [],
  loading,
  loadError = false;
const normalize = (s) =>
  s
    .toLowerCase()
    .trim()
    .replace(/[’‘]/g, "'")
    .replace(/\s+/g, ' ')
    .replace(/[?!.]+$/, '')
    .trim();
const stop = new Set(
  'what who when do does i a an is my for the are to can of in and or how have from it we me you at'.split(
    ' '
  )
);
function tokens(value) {
  return new Set(
    normalize(value)
      .match(/[a-z0-9]+/g)
      ?.filter((w) => !stop.has(w)) || []
  );
}
function answerNodes(html) {
  // Parse in an inert template; recreate only text and vetted links in the visible page.
  const t = document.createElement('template');
  t.innerHTML = html;
  const out = document.createDocumentFragment();
  for (const n of t.content.childNodes) {
    if (n.nodeName === 'A') {
      let url;
      try {
        url = new URL(n.getAttribute('href'));
      } catch {
        /* use its label */
      }
      if (url && ['https:', 'http:'].includes(url.protocol)) {
        const a = link(n.textContent, url.href);
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        out.append(a);
        continue;
      }
    }
    out.append(document.createTextNode(n.textContent));
  }
  return out;
}
function message(who, body, choices = []) {
  const entry = el('div', undefined, 'message ' + who);
  const avatar = el(
    'div',
    undefined,
    'avatar' + (who === 'user' ? ' user-avatar' : '')
  );
  const img = el('img');
  img.alt = '';
  img.src = 'images/' + (who === 'user' ? 'user' : 'bot') + '-icon.png';
  avatar.append(img);
  const content = el(
    'div',
    undefined,
    who === 'user' ? 'text user-text' : 'text'
  );
  content.append(el('strong', who === 'user' ? 'You: ' : 'Agent: '), body);
  if (choices.length) {
    const list = el('div', undefined, 'choices');
    list.append(...choices);
    content.append(list);
  }
  entry.append(avatar, content);
  box.append(entry);
  box.scrollTop = box.scrollHeight;
}
function showSuggestions() {
  suggestions.replaceChildren();
  const list =
    topics.value === 'campus'
      ? prompts
      : faq
          .filter((f) => topics.value === 'all' || f.module === topics.value)
          .map((f) => f.question);
  for (const s of list)
    suggestions.append(
      button(s, () => {
        input.value = s;
        setSidebar(false, false);
        input.focus();
      })
    );
  if (!list.length)
    suggestions.append(
      el(
        'p',
        loadError ? 'FAQ data could not be loaded.' : 'Loading questions…'
      )
    );
  if (loadError) suggestions.append(button('Retry FAQ', loadFAQ));
}
async function loadFAQ() {
  if (loading) return loading;
  loading = (async () => {
    try {
      const r = await fetch('./data/BU_MET_FAQs.json');
      if (!r.ok) throw Error();
      const rows = await r.json();
      if (
        !Array.isArray(rows) ||
        !rows.length ||
        !rows.every((f) =>
          ['module', 'question', 'answer'].every(
            (k) => typeof f[k] === 'string' && f[k].trim()
          )
        )
      )
        throw Error();
      faq = rows;
      loadError = false;
    } catch {
      loadError = true;
    }
    const previous = topics.value || 'campus';
    topics.replaceChildren(
      option('campus', 'Student life'),
      option('all', 'All FAQ topics')
    );
    for (const title of new Set(faq.map((f) => f.module)))
      topics.append(option(title, title));
    topics.value = previous;
    showSuggestions();
  })();
  try {
    await loading;
  } finally {
    loading = null;
  }
}
function setSidebar(isOpen, restore = true) {
  sidebar.classList.toggle('active', isOpen);
  sidebar.inert = !isOpen;
  toggle.setAttribute('aria-expanded', String(isOpen));
  if (isOpen) document.querySelector('#close').focus();
  else if (restore) toggle.focus();
}
toggle.onclick = () => setSidebar(sidebar.inert);
document.querySelector('#close').onclick = () => setSidebar(false);
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !sidebar.inert) setSidebar(false);
});
topics.onchange = showSuggestions;
let busy = false;
async function ask(question) {
  if (!question.trim() || busy) return;
  busy = true;
  try {
    message('user', question);
    if (loading) await loading;
    const exact = faq.find(
      (f) => normalize(f.question) === normalize(question)
    );
    if (exact) return message('bot', answerNodes(exact.answer));
    const answer = respond(question);
    if (answer)
      return message(
        'bot',
        answer.text,
        answer.links.map(([text, route]) => link(text, campusURL(route)))
      );
    if (loadError)
      return message('bot', 'The FAQ file could not be loaded.', [
        button('Retry FAQ', async () => {
          await loadFAQ();
          await ask(question);
        })
      ]);
    const words = tokens(question);
    const hits = faq
      .map((f) => {
        const text = tokens(f.question);
        return { f, score: [...words].filter((w) => text.has(w)).length };
      })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);
    if (hits.length)
      return message(
        'bot',
        'Which question did you mean?',
        hits.map(({ f }) => button(f.question, () => ask(f.question)))
      );
    message('bot', 'Try a campus task or choose a question from the FAQ.', [
      button('Get Some Advice', () => setSidebar(true))
    ]);
  } finally {
    busy = false;
  }
}
document.querySelector('#ask').onsubmit = (e) => {
  e.preventDefault();
  const q = input.value.trim();
  if (q && !busy) {
    input.value = '';
    input.focus();
    ask(q);
  }
};
input.onkeydown = (e) => {
  if (e.key === 'Enter' && (e.isComposing || e.keyCode === 229))
    e.preventDefault();
};
const profile = state().profile;
message(
  'bot',
  'Hi ' +
    profile.preferred +
    '. Ask about your classes, deadlines or campus life. This is your demo account.' +
    (storageNotice ? ' ' + storageNotice : ''),
  [link('View upcoming dates', campusURL('agenda'))]
);
// Keep the form inert until the module has attached its submit handler.
input.disabled = false;
document.querySelector('.send-btn').disabled = false;
toggle.disabled = false;
loadFAQ();
