// Comportamentos dentro de um artigo: copiar código, abas, diagramas e sumário.

document.addEventListener('click', async (event) => {
  const button = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-copy]');
  if (!button) return;
  const code = button.closest('.code')!.querySelector('code')!.textContent ?? '';
  try {
    await navigator.clipboard.writeText(code);
    button.textContent = 'Copiado';
  } catch {
    button.textContent = 'Não copiou';
  }
  setTimeout(() => (button.textContent = 'Copiar'), 1600);
});

/* ---------- abas ---------- */

const groups = [...document.querySelectorAll<HTMLElement>('[data-tabs]')];
const tabsOf = (group: HTMLElement) =>
  [...group.querySelector('.tab-list')!.children] as HTMLButtonElement[];

function selectTab(group: HTMLElement, tab: HTMLButtonElement) {
  for (const item of tabsOf(group)) {
    const active = item === tab;
    item.setAttribute('aria-selected', String(active));
    item.tabIndex = active ? 0 : -1;
    document.getElementById(item.getAttribute('aria-controls')!)!.classList.toggle('is-active', active);
  }
}

function chooseTab(group: HTMLElement, tab: HTMLButtonElement) {
  selectTab(group, tab);
  const id = group.dataset.group;
  if (!id) return;
  localStorage.setItem(`tabs.${id}`, tab.dataset.value!);
  // Abas do mesmo groupId andam juntas, sem mover a página sob o cursor.
  const top = tab.getBoundingClientRect().top;
  for (const other of groups) {
    const twin = other !== group && other.dataset.group === id && tabsOf(other).find((item) => item.dataset.value === tab.dataset.value);
    if (twin) selectTab(other, twin);
  }
  window.scrollBy(0, tab.getBoundingClientRect().top - top);
}

for (const group of groups) {
  const tabs = tabsOf(group);
  const saved = group.dataset.group && localStorage.getItem(`tabs.${group.dataset.group}`);
  selectTab(group, tabs.find((tab) => tab.dataset.value === saved) ?? tabs[Number(group.dataset.selected)]);
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => chooseTab(group, tab));
    tab.addEventListener('keydown', (event) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
      if (!step) return;
      const next = tabs[(i + step + tabs.length) % tabs.length];
      next.focus();
      chooseTab(group, next);
    });
  });
}

/* ---------- diagramas mermaid ---------- */

const diagrams = [...document.querySelectorAll<HTMLElement>('pre:has(> code.language-mermaid)')].map((pre) => {
  const holder = document.createElement('div');
  holder.className = 'mermaid';
  const source = pre.textContent!;
  pre.replaceWith(holder);
  holder.textContent = 'Desenhando diagrama…';
  return { holder, source };
});

async function drawDiagrams() {
  const { default: mermaid } = await import('mermaid');
  const color = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(`--${name}`).trim();
  mermaid.initialize({
    startOnLoad: false,
    theme: 'base',
    themeVariables: {
      darkMode: document.documentElement.dataset.theme === 'dark',
      fontFamily: getComputedStyle(document.documentElement).fontFamily,
      background: color('raised'),
      primaryColor: color('wash'),
      primaryTextColor: color('ink'),
      primaryBorderColor: color('muted'),
      secondaryColor: color('accent-soft'),
      tertiaryColor: color('paper'),
      lineColor: color('muted'),
      textColor: color('ink'),
    },
  });
  for (const [i, { holder, source }] of diagrams.entries()) {
    try {
      const { svg } = await mermaid.render(`diagram-${i}`, source);
      holder.innerHTML = svg;
    } catch {
      holder.textContent = source; // melhor mostrar o texto do que nada
    }
  }
}

if (diagrams.length) {
  let drawn = document.documentElement.dataset.theme;
  drawDiagrams();
  document.addEventListener('themechange', () => {
    if (drawn === document.documentElement.dataset.theme) return;
    drawn = document.documentElement.dataset.theme;
    drawDiagrams();
  });
}

/* ---------- sumário ---------- */

const links = new Map(
  [...document.querySelectorAll<HTMLAnchorElement>('.toc a')].map((link) => [decodeURIComponent(link.hash.slice(1)), link]),
);
const headings = [...links.keys()].map((id) => document.getElementById(id)).filter((heading) => heading !== null);

if (headings.length) {
  let active: HTMLAnchorElement | undefined;
  const update = () => {
    const limit = window.innerHeight * 0.3;
    const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    const heading = atEnd ? headings.at(-1) : headings.findLast((item) => item.getBoundingClientRect().top < limit);
    const next = heading && links.get(heading.id);
    if (next === active) return;
    active?.removeAttribute('aria-current');
    next?.setAttribute('aria-current', 'true');
    active = next;
  };
  let queued = false;
  addEventListener('scroll', () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      update();
    });
  }, { passive: true });
  update();
}
