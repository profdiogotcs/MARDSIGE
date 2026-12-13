# Baseline reconciliada 0.2.2

Reconciliação da main 0.1.0 com o contrato operacional recuperado. A versão semântica 0.2.2 não equivale à versão numerada 1 do Apps Script. Preparar fontes locais não publica nem reimplanta o aplicativo.

## Comparação

| Arquivo | Relação com o operacional |
| --- | --- |
| src/Code.gs | Conteúdo do Código.gs recuperado, com nome genérico; lógica preservada |
| src/Index.html | Interface recuperada, sem dados institucionais embutidos |
| src/appsscript.json | Manifesto recuperado, sem IDs |
| src/Admin.gs | Administração recuperada, acrescida de validação estrutural prévia da carga e consistência básica dos usuários antes de gravar propriedades/dados |
| dist/Bcrypt.gs | Gerado de bcryptjs 3.0.3; equivalente ao recuperado, admitindo newline final normalizado |

Os cinco arquivos comuns do editor/implantação eram idênticos. O editor acrescentava uma ferramenta histórica, agora mantida integralmente somente no armazenamento privado. Snapshots, metadados, IDs de implantação e manifestos privados ficam fora do repositório.

## Empacotamento e testes

- Pacote/lockfile declaram 0.2.2 e fixam bcryptjs 3.0.3 por integridade.
- Build reproduz a guarda de timer operacional, recria a saída e seleciona os cinco arquivos operacionais.
- A ferramenta histórica foi retirada do checkout e do conjunto destinado ao GitHub; cópias integrais e proveniência permanecem somente em privado. Não é carregada ou executada.
- .gitignore protege configurações, credenciais, exportações, imagens, snapshots, dependências e temporários. .claspignore nega tudo e libera somente o operacional.
- .gitattributes normaliza texto para LF.
- Testes do MVP foram substituídos pelo contrato operacional, com bcrypt real, serviços simulados e dados sintéticos.

## Privacidade

As fontes recuperadas foram lidas integralmente, verificadas contra manifestos e examinadas antes da incorporação. O bundle de terceiro foi conferido integralmente por equivalência com a dependência fixada e sua guarda local; créditos/licenças foram preservados.

A auditoria de todos os blobs únicos alcançáveis nas referências públicas clonadas encontrou identificação institucional antiga em README e interface de revisões anteriores. A árvore atual é genérica. Não foram detectados tokens, chaves privadas ou credenciais nos padrões examinados; isso não é prova absoluta de ausência de segredos. O histórico não foi reescrito. Não foi identificada credencial cuja rotação fosse exigida por esta auditoria.

A validação da carga inicial é estrutural: não comprova semântica completa de hashes, logins normalizados, vínculos e decisões de revisão. A carga exige conferência administrativa prévia em ambiente isolado. Ampliar essa validação semântica fica para trabalho próprio; esta baseline preserva o contrato e melhora a rejeição de formatos inválidos.

## Homologação

Revisar a candidata e homologar em projeto/planilha isolados: runtime V8, permissões, cotas, cache, comportamento móvel e falhas parciais entre registro/histórico. Não executar a migração nem reimportar base populada.

Commit, tag e push dependem da revisão dos resultados. Implantação e alterações de dados são etapas próprias. Requisitos 0.3.0 ficam fora da baseline.
