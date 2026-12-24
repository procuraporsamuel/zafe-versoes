#!/bin/bash
# Uso: baixar-codigo.sh ALVO PASTA
# ALVO: "main", o número de um pull request ou um commit completo.
# Não usa actions/checkout porque ela mostra o título dos commits nos registros públicos.
set -euo pipefail
: "${ZAFE_CODIGO:?Cadastre o segredo ZAFE_CODIGO}"
alvo=$1 pasta=$2
if [ "$alvo" = main ]; then ref=refs/heads/main
elif [[ "$alvo" =~ ^[0-9]{1,6}$ ]]; then ref=refs/pull/$alvo/merge
elif [[ "$alvo" =~ ^[0-9a-f]{40}$ ]]; then ref=$alvo
else echo 'Informe main, o número do pull request ou o commit completo.'; exit 1; fi
git init -q "$pasta"
if ! git -C "$pasta" fetch -q --depth=1 "https://x-access-token:$ZAFE_CODIGO@github.com/procuraporsamuel/CheckupTI.git" "$ref" 2> /dev/null; then
  echo 'Não foi possível baixar o código. Confira o alvo e a validade do token ZAFE_CODIGO.'; exit 1
fi
git -C "$pasta" -c advice.detachedHead=false checkout -q FETCH_HEAD
rm -f "$pasta/.git/FETCH_HEAD"
echo "Código baixado: $(git -C "$pasta" rev-parse HEAD)"
