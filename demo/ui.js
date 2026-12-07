export function el(tag, text, cls) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (cls) node.className = cls;
  return node;
}
export function button(text, run, cls) {
  const b = el('button', text, cls);
  b.type = 'button';
  b.addEventListener('click', run);
  return b;
}
export function link(text, url, cls) {
  const a = el('a', text, cls);
  a.href = url;
  return a;
}
export function option(value, label) {
  const o = el('option', label);
  o.value = value;
  return o;
}
export function row(title, subtitle, ...controls) {
  const r = el('article', undefined, 'record');
  const content = el('div');
  content.append(el('h3', title));
  if (subtitle) content.append(el('p', subtitle));
  const actions = el('div', undefined, 'actions');
  actions.append(...controls);
  r.append(content, actions);
  return r;
}
// A label wraps its control so that generated inputs retain accessible names.
export function field(label, name, value = '', config = {}) {
  const wrapper = el('label', label, 'field');
  let input;
  if (config.options) {
    input = el('select');
    for (const item of config.options) input.append(option(item, item));
  } else if (config.type === 'textarea') input = el('textarea');
  else {
    input = el('input');
    input.type = config.type || 'text';
  }
  input.name = name;
  input.value = value;
  input.required = config.required !== false;
  if (config.maxlength || ['text', 'email', 'textarea'].includes(input.type))
    input.maxLength = config.maxlength || 240;
  for (const key of ['min', 'max', 'step', 'placeholder'])
    if (config[key] !== undefined) input[key] = config[key];
  wrapper.append(input);
  return wrapper;
}
