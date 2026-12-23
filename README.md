# Assinatura das versões do ZAFE

Este repositório assina e publica as versões do ZAFE. O código do ZAFE continua privado. O repositório é público porque, no plano gratuito, o GitHub só exige aprovação antes de entregar um segredo em repositório público.

## Lançar uma versão

1. Aumente `version` em `rc5/Fonte/main.go` e junte à `main`. O fluxo "ZAFE - Gerar versão" cria o instalador sozinho.
2. Em `zafe-versoes`, abra Actions, "Assinar versão do ZAFE", "Run workflow", informe a versão e aprove.
3. No painel, em Central de atualizações, clique em "Buscar versão assinada" e escolha quem recebe.

O instalador assinado fica público. Ele não contém senha, chave privada nem dados de clientes.

## Preparação, uma única vez

No ambiente `assinatura` do repositório `zafe-versoes`:

- aprovação obrigatória do dono, sem permitir que administradores pulem a regra;
- uso permitido só pela branch `main`;
- segredo `ZAFE_CHAVE_ASSINATURA`: a chave privada de assinatura;
- segredo `ZAFE_LEITURA_CODIGO`: token com acesso só ao repositório CheckupTI, com a permissão "Actions: Read-only".

Os dois segredos ficam no ambiente, nunca no repositório. Se a chave vazar, os computadores precisam ser reinstalados com uma versão que confie em outra chave.
