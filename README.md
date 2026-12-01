# Meu Portfólio

Site profissional de **David Anderson**, desenvolvedor Fullstack & QA em Fortaleza.

🔗 **Online:** [devadoban.github.io/Portfolio](https://devadoban.github.io/Portfolio/)

## Tecnologias

| Parte | Tecnologia |
|---|---|
| Framework | [Astro](https://astro.build): gera HTML estático e só envia JavaScript onde há interação |
| Linguagem | **TypeScript** em modo estrito |
| Estilo | **Tailwind CSS v4** |
| Fundo interativo do hero | **Rust** compilado para **WebAssembly**, com versão equivalente em TypeScript de reserva |
| Dados do GitHub | Script **Python** que roda no build e todo dia via GitHub Actions |
| Testes | **Playwright** (desktop e celular) e testes unitários em Rust |
| CI/CD | **GitHub Actions** → GitHub Pages |

Recursos: paleta de comandos (`Ctrl` + `K`), filtros de stack e de repositórios, contadores, card 3D,
cursor personalizado, SEO com dados estruturados (JSON-LD) e respeito a "reduzir movimento".

## Estrutura

```
src/
  components/   seções do site (.astro)
  data/site.ts  todo o conteúdo: experiência, stack, projetos
  data/github.json  gerado pelo script Python
  scripts/      interações em TypeScript
  styles/       Tailwind e tema
wasm/           crate Rust do fundo interativo
scripts/        fetch_github.py
tests/          testes Playwright
public/         imagens e currículo
```

## Rodar localmente

```bash
npm install
npm run dev          # http://localhost:4321/Portfolio/
npm run data         # atualiza src/data/github.json (Python)
npm test             # build + testes Playwright
npm run wasm         # opcional: precisa de Rust + wasm-bindgen-cli
```

Sem Rust instalado, o site usa automaticamente a versão em TypeScript do fundo interativo.

## Publicação

Todo push na `main` roda o workflow `.github/workflows/deploy.yml`: busca os dados, compila o Rust,
checa os tipos, roda os testes e publica. Em **Settings → Pages**, a fonte deve estar como **GitHub Actions**.

---
© [D.Anderson](https://github.com/DevADOBAN)
