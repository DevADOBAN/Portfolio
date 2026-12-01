/** Paleta de comandos (Ctrl/⌘ + K), no estilo de sites como Vercel e Linear. */

interface Command {
  label: string;
  hint: string;
  keywords: string;
  run: () => void;
}

interface Deps {
  toast: (msg: string) => void;
  copyText: (text: string, msg?: string) => Promise<void>;
}

export function initPalette({ copyText }: Deps) {
  const dialog = document.querySelector<HTMLDialogElement>('#palette');
  const input = document.querySelector<HTMLInputElement>('#paletteInput');
  const list = document.querySelector<HTMLUListElement>('#paletteList');
  if (!dialog || !input || !list) return;

  const go = (id: string) => () => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  const open = (url: string) => () => window.open(url, '_blank', 'noopener');
  const cvLink = document.querySelector<HTMLAnchorElement>('a[download]');
  const email = document.querySelector<HTMLElement>('[data-copy]')?.dataset.copy ?? '';

  const commands: Command[] = [
    { label: 'Início', hint: 'Seção', keywords: 'home topo inicio', run: go('home') },
    { label: 'Sobre mim', hint: 'Seção', keywords: 'sobre about', run: go('sobre') },
    { label: 'Experiência e formação', hint: 'Seção', keywords: 'experiencia trabalho formacao estudo', run: go('experiencia') },
    { label: 'Stack', hint: 'Seção', keywords: 'stack tecnologias linguagens skills', run: go('stack') },
    { label: 'Projetos', hint: 'Seção', keywords: 'projetos portfolio repos', run: go('projetos') },
    { label: 'Contato', hint: 'Seção', keywords: 'contato email falar', run: go('contato') },
    { label: 'Copiar e-mail', hint: 'Ação', keywords: 'email copiar contato', run: () => copyText(email, 'E-mail copiado') },
    { label: 'Baixar currículo (PDF)', hint: 'Ação', keywords: 'cv curriculo pdf download', run: () => cvLink?.click() },
    { label: 'Abrir GitHub', hint: 'Link', keywords: 'github codigo', run: open('https://github.com/DevADOBAN') },
    { label: 'Abrir LinkedIn', hint: 'Link', keywords: 'linkedin', run: open('https://www.linkedin.com/in/david-anderson-418ab1170') },
    { label: 'Abrir X / Twitter', hint: 'Link', keywords: 'twitter x', run: open('https://twitter.com/AD0Ban') },
  ];

  const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  let shown: Command[] = commands;
  let active = 0;

  const render = () => {
    const q = norm(input.value.trim());
    shown = q ? commands.filter((c) => norm(`${c.label} ${c.keywords}`).includes(q)) : commands;
    active = Math.min(active, Math.max(shown.length - 1, 0));
    list.innerHTML = '';
    if (!shown.length) {
      const li = document.createElement('li');
      li.className = 'px-3 py-6 text-center text-sm text-dim';
      li.textContent = 'Nenhum comando encontrado. Tente "projetos" ou "e-mail".';
      list.append(li);
      return;
    }
    shown.forEach((c, i) => {
      const li = document.createElement('li');
      li.id = `cmd-${i}`;
      li.role = 'option';
      li.className = 'palette-item';
      li.setAttribute('aria-selected', String(i === active));
      li.innerHTML = `<span class="flex-1"></span><span class="hint font-mono text-xs text-dim"></span>`;
      li.firstElementChild!.textContent = c.label;
      li.lastElementChild!.textContent = c.hint;
      li.addEventListener('click', () => execute(i));
      li.addEventListener('pointermove', () => { if (active !== i) { active = i; highlight(); } });
      list.append(li);
    });
    input.setAttribute('aria-activedescendant', `cmd-${active}`);
  };

  const highlight = () => {
    [...list.children].forEach((li, i) => li.setAttribute('aria-selected', String(i === active)));
    list.children[active]?.scrollIntoView({ block: 'nearest' });
    input.setAttribute('aria-activedescendant', `cmd-${active}`);
  };

  const execute = (i: number) => {
    const cmd = shown[i];
    if (!cmd) return;
    dialog.close();
    cmd.run();
  };

  const show = () => {
    if (dialog.open) return;
    input.value = '';
    active = 0;
    render();
    dialog.showModal();
    input.focus();
  };

  document.querySelectorAll('[data-open-palette]').forEach((b) => b.addEventListener('click', show));
  addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); dialog.open ? dialog.close() : show(); }
  });
  input.addEventListener('input', () => { active = 0; render(); });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); active = (active + 1) % Math.max(shown.length, 1); highlight(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); active = (active - 1 + shown.length) % Math.max(shown.length, 1); highlight(); }
    else if (e.key === 'Enter') { e.preventDefault(); execute(active); }
  });
  // clicar fora fecha
  dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
}
