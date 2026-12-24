#!/bin/bash
# Uso: quieto.sh "Nome da etapa" comando [argumentos]
# Os registros deste repositório são públicos e o código do ZAFE é privado: a saída
# dos comandos nunca aparece. Em caso de falha, mostra só o nome das funções de teste
# e o arquivo com a linha, para repetir o teste no computador de quem desenvolve.
set -u
nome=$1; shift
registro=$(mktemp)
if env -u GITHUB_STEP_SUMMARY -u GITHUB_OUTPUT -u GITHUB_ENV -u GITHUB_PATH "$@" > "$registro" 2>&1; then
  resultado=0; echo "$nome: aprovado"
else
  resultado=1; echo "$nome: falhou"
  grep -oE -- '--- FAIL: Test[A-Za-z0-9_]+|[A-Za-z0-9_.-]+\.(go|cjs|mjs|js|sh|sql):[0-9]+|^not ok [0-9]+' "$registro" | sort -u | head -40
fi
rm -f "$registro"
exit $resultado
