# MARDSIGE

Monitoramento e acompanhamento dos registros docentes no sistema oficial de gestão escolar, em Google Apps Script e Google Sheets.

## Baseline 0.2.2

Esta baseline reconcilia o código genérico com o contrato operacional recuperado: autenticação, perfis DOCENTE/SUPERVISAO/ADMIN, monitoramento anual/mensal, importação com revisão, histórico, versões e solicitações de conferência. Não inclui requisitos 0.3.0.

0.2.2 é a versão semântica do pacote. Não equivale ao versionNumber da API Apps Script: a referência recuperada é a versão numerada 1. A ferramenta histórica existente no editor permanece somente no armazenamento privado, fora do conjunto público. A preparação local não cria commit, tag, implantação nem atualização de dados.

## Desenvolvimento local

Use a branch main em disco local no C: para dependências, testes e builds. Preserve fontes/documentação no diretório permanente escolhido, mas não sincronize node_modules, dist, tokens OAuth, configurações de máquina ou temporários entre computadores.

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm test
npm run build
```

npm test executa o build antes dos testes. O lockfile fixa bcryptjs 3.0.3 e sua integridade. O build recria dist/ e gera somente Code.gs, Admin.gs, Index.html, appsscript.json e Bcrypt.gs. Não guarde arquivos manuais em dist/.

O bundle preserva a licença e contém uma guarda de timer local: inicializa sem setTimeout, permite operações síncronas e rejeita assincronia. Senhas usam pré-hash HMAC-SHA256, bcrypt custo 12 e salts individuais. Não há biblioteca remota em tempo de execução.

## Contrato preservado

- DOCENTE consulta seus registros e solicita conferência sem mudar a situação.
- SUPERVISAO consulta registros próprios e atribuídos à sua supervisão; edita somente os atribuídos à sua supervisão.
- ADMIN consulta e atualiza todos os registros. Funções administrativas terminam em sublinhado e não são RPCs da interface.
- O servidor valida sessão, conta ativa, versão da conta, perfil/vínculo e versão do registro. Sessões duram até 30 minutos; logout, troca de senha e mudança de versão da conta as revogam.
- Atualizações usam LockService, validam todo o lote e registram eventos PREPARADO/APLICADO. Sheets não oferece transação entre abas; falhas parciais exigem conferência administrativa.
- Importação inicial só em base vazia. Publicação lê decisões APROVAR, valida vínculos e evita duplicidades. Não reimporte uma base em uso.
- Instituição/logomarca vêm de CONFIG, com fallback neutro e sem dados embutidos no repositório.

Veja o [esquema operacional](docs/MONITORAMENTO.md) e a [reconciliação](docs/BASELINE_0.2.2.md).

## Configuração privada e homologação

Propriedades privadas: MARD_SHEET_ID e MARD_SECRET. Preserve os valores da base existente: alterar o segredo afeta a compatibilidade das credenciais. Não publique contas, hashes reais, matrículas, nomes, cargas ou IDs privados.

Homologue em projeto e planilha isolados, com dados sintéticos. O manifesto recuperado inclui escopos de planilha, interface e leitura do Drive, distintos dos escopos readonly da auditoria. O webapp executa como proprietário e admite acesso anônimo à página de login; a autorização de dados é aplicada pelo servidor. Revise audiência e permissões em homologação.

.clasp.example.json tem ID vazio. Configurações reais do Clasp ficam somente na máquina, fora da sincronização. .claspignore nega tudo e libera apenas os cinco arquivos operacionais de dist. Não execute push/deploy como parte dos testes. Tokens OAuth pertencem ao armazenamento local da máquina, fora do Google Drive.

## Migração histórica

A ferramenta histórica integral fica somente no armazenamento privado, com hash e proveniência. Ela foi retirada do checkout e do conjunto destinado ao GitHub. Não participa dos testes, build, Clasp ou inicialização. Não executar migrações para estabelecer ou homologar esta baseline.

Veja também o [procedimento de homologação isolada](docs/HOMOLOGACAO.md).

## Limites

Testes usam mocks Google, dados sintéticos, bcrypt real e VM sem timers. Não substituem testes no runtime Apps Script, permissões reais, cotas, expulsão de cache, acesso móvel ou recuperação de falhas parciais. Não altere a base em uso para validar a baseline. A presença de .gitignore não remove informações já publicadas no histórico.
