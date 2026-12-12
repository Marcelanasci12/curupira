#!/usr/bin/env bash
# Cria no GitHub as labels, os milestones (fases) e as issues a partir do ROADMAP.md.
#
# Requisitos: GitHub CLI (gh) instalado e logado (gh auth login),
#             e o repositório já criado no GitHub e clonado.
#
# Uso (na raiz do repositório):
#   bash scripts/criar-issues.sh            # cria de verdade
#   DRY_RUN=1 bash scripts/criar-issues.sh  # só mostra o que faria
#
# Pode rodar mais de uma vez: não duplica milestones nem issues com o mesmo título.

set -euo pipefail
cd "$(dirname "$0")/.."

DRY_RUN="${DRY_RUN:-0}"
ROADMAP="ROADMAP.md"

run() {
  if [[ "$DRY_RUN" == "1" ]]; then
    echo "[dry-run] $*"
  else
    "$@"
  fi
}

if [[ "$DRY_RUN" == "1" ]]; then
  REPO="(seu-usuario)/curupira"
  MILESTONES_EXISTENTES=""
  ISSUES_EXISTENTES=""
else
  REPO="$(gh repo view --json nameWithOwner -q .nameWithOwner)"
  MILESTONES_EXISTENTES="$(gh api "repos/$REPO/milestones?state=all&per_page=100" --jq '.[].title')"
  ISSUES_EXISTENTES="$(gh issue list --repo "$REPO" --state all --limit 1000 --json title --jq '.[].title')"
fi

echo "Repositório: $REPO"

# ---------- Labels ----------
run gh label create "fase-0" --repo "$REPO" --color "8e44ad" --description "Planejamento" --force
run gh label create "fase-1" --repo "$REPO" --color "2ecc71" --description "MVP" --force
run gh label create "fase-2" --repo "$REPO" --color "3498db" --description "ONGs e adoção" --force
run gh label create "fase-3" --repo "$REPO" --color "e67e22" --description "Crescimento" --force

# ---------- Milestones e issues ----------
milestone=""
label=""
criadas=0

while IFS= read -r linha || [[ -n "$linha" ]]; do
  if [[ "$linha" =~ ^##\ .*Fase\ ([0-9]) ]]; then
    label="fase-${BASH_REMATCH[1]}"
    milestone="$(echo "$linha" | sed -E 's/^## [^ ]+ //')"

    if grep -Fxq "$milestone" <<< "$MILESTONES_EXISTENTES"; then
      echo "Milestone já existe: $milestone"
    else
      echo "Criando milestone: $milestone"
      run gh api "repos/$REPO/milestones" -f title="$milestone" --silent
    fi

  elif [[ "$linha" =~ ^-\ \[\ \]\ (.*)$ && -n "$milestone" ]]; then
    item="${BASH_REMATCH[1]}"
    titulo="${item%% — *}"
    requisitos=""
    if [[ "$item" == *" — "* ]]; then
      requisitos="${item#* — }"
    fi

    if grep -Fxq "$titulo" <<< "$ISSUES_EXISTENTES"; then
      echo "Issue já existe: $titulo"
      continue
    fi

    corpo="**Fase:** $milestone"
    if [[ -n "$requisitos" ]]; then
      corpo+=$'\n\n'"**Requisitos:** $requisitos (ver [docs/requisitos.md](https://github.com/$REPO/blob/main/docs/requisitos.md))"
    fi
    corpo+=$'\n\n'"## Critérios de aceite"$'\n\n'"- [ ] "$'\n'"- [ ] "

    echo "Criando issue: $titulo"
    run gh issue create --repo "$REPO" --title "$titulo" --body "$corpo" \
      --milestone "$milestone" --label "$label" > /dev/null
    criadas=$((criadas + 1))
  fi
done < "$ROADMAP"

echo "Pronto! Issues criadas: $criadas"
