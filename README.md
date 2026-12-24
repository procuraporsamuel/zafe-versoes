# Testes, assinatura e publicação do ZAFE

O código do ZAFE continua privado. O repositório é público por dois motivos: no plano gratuito, o GitHub só exige aprovação antes de entregar um segredo em repositório público, e só nele as execuções não gastam cota.

## Regra principal

Registros e arquivos daqui são visíveis para qualquer pessoa. Todo comando que lê o código do ZAFE passa por `quieto.sh`, que esconde a saída. O código é baixado por `baixar-codigo.sh`, porque `actions/checkout` mostraria o título dos commits. Nunca adicione `pull_request` aos fluxos nem envie como artefato algo além do instalador.

## Testar uma mudança

Em Actions, "Testar o ZAFE", "Run workflow", informe `main`, o número do pull request ou o commit completo. Se algo falhar, aparecem só o nome da função de teste e o arquivo com a linha.

## Lançar uma versão

1. Aumente `version` em `rc5/Fonte/main.go` e junte à `main`, depois dos testes.
2. Em Actions, "Assinar versão do ZAFE", "Run workflow", informe a versão. O instalador é gerado sozinho, e a assinatura espera a aprovação do dono.
3. No painel, em Central de atualizações, clique em "Procurar versão nova".

O instalador assinado fica público. Ele não contém senha, chave privada nem dados de clientes.

## Publicar o painel

Em Actions, "Publicar o painel do ZAFE". Com o campo vazio, só confere o acesso. Para publicar, informe o commit atual da `main` do código.

## Preparação, uma única vez

Em Settings, Secrets and variables, Actions:

- `ZAFE_CODIGO`: token com acesso só ao repositório CheckupTI, com a permissão "Contents: Read-only";
- `CLOUDFLARE_API_TOKEN`: token do Cloudflare com a permissão "Cloudflare Pages: Edit".

No ambiente `assinatura`:

- aprovação obrigatória do dono, sem permitir que administradores pulem a regra;
- uso permitido só pela branch `main`;
- segredo `ZAFE_CHAVE_ASSINATURA`: a chave privada de assinatura.

Se a chave vazar, os computadores precisam ser reinstalados com uma versão que confie em outra chave.
