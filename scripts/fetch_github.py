"""Busca perfil e repositórios públicos no GitHub e grava src/data/github.json.

Roda no build (GitHub Actions) e uma vez por dia pelo agendamento do workflow,
assim o site mostra números atualizados sem chamar a API no navegador do visitante.

Uso:  python scripts/fetch_github.py [usuario]
Se a API falhar, o arquivo existente é mantido e o build continua.
"""

from __future__ import annotations

import json
import os
import sys
import urllib.error
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

USER = sys.argv[1] if len(sys.argv) > 1 else "DevADOBAN"
OUT = Path(__file__).resolve().parent.parent / "src" / "data" / "github.json"
API = "https://api.github.com"

# Repositórios que não fazem sentido na lista pública do portfólio
IGNORAR = {"teste", USER.lower(), "portfolio"}


def get(path: str) -> object:
    req = urllib.request.Request(
        f"{API}{path}",
        headers={"Accept": "application/vnd.github+json", "User-Agent": "portfolio-build"},
    )
    token = os.environ.get("GITHUB_TOKEN")
    if token:
        req.add_header("Authorization", f"Bearer {token}")
    with urllib.request.urlopen(req, timeout=20) as resp:
        return json.load(resp)


def main() -> int:
    try:
        perfil = get(f"/users/{USER}")
        repos = get(f"/users/{USER}/repos?per_page=100&sort=updated")
    except (urllib.error.URLError, TimeoutError, json.JSONDecodeError) as erro:
        print(f"[fetch_github] aviso: GitHub indisponível ({erro}); mantendo {OUT.name}")
        return 0

    lista = [
        {
            "name": r["name"],
            "description": r.get("description") or "",
            "language": r.get("language"),
            "stars": r.get("stargazers_count", 0),
            "url": r["html_url"],
            "homepage": r.get("homepage") or None,
            "updated": r.get("pushed_at") or r.get("updated_at"),
        }
        for r in repos
        if not r.get("fork") and r["name"].lower() not in IGNORAR
    ]
    lista.sort(key=lambda r: r["updated"] or "", reverse=True)

    dados = {
        "generatedAt": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "profile": {
            "publicRepos": perfil.get("public_repos", 0),
            "followers": perfil.get("followers", 0),
        },
        "repos": lista,
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(dados, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"[fetch_github] {len(lista)} repositórios gravados em {OUT.relative_to(OUT.parents[2])}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
