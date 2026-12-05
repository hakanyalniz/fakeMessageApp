type Attrs = Record<string, string> | null;

export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attrs: Attrs = null,
  ...children: (Node | string)[]
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) {
      if (k === 'class') el.className = v;
      else if (k.startsWith('on')) el.addEventListener(k.slice(2).toLowerCase(), v as unknown as EventListener);
      else el.setAttribute(k, v);
    }
  }
  el.append(...children);
  return el;
}

export function icon(markup: string, cls = ''): HTMLElement {
  const el = document.createElement('span');
  el.className = cls ? `icon ${cls}` : 'icon';
  el.innerHTML = markup;
  return el;
}

export function clear(el: Element): void {
  el.replaceChildren();
}

export function toast(msg: string): void {
  const t = h('div', { class: 'toast' }, msg);
  document.body.append(t);
  requestAnimationFrame(() => t.classList.add('show'));
  window.setTimeout(() => {
    t.classList.remove('show');
    window.setTimeout(() => t.remove(), 300);
  }, 2200);
}