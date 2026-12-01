/** Prefixa caminhos de /public com o `base` do Astro (/Portfolio/ no GitHub Pages). */
export function withBase(path: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');
  return encodeURI(base + path.replace(/^\//, ''));
}
