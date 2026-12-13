# Monitoramento de planejamentos — contrato operacional 0.2.2

MARDSIGE é auxiliar de conferência e orientação. O sistema oficial permanece como fonte dos registros docentes. A baseline preserva o modelo recuperado; não implementa módulos novos, novas cargas ou requisitos 0.3.0.

## Esquema literal

| Aba | Cabeçalhos, na ordem do servidor |
| --- | --- |
| USUARIOS_MARD | id, nome, login, perfil, ativo, senha_hash, ativacao_hash, trocar_senha, versao, falhas, bloqueado_ate, provisoria_ate |
| MONITORAMENTO | id, docente_id, supervisor_id, ano, semestre, componente, turmas, periodo, situacao, orientacao, original, origem, atualizado_em, atualizado_por, versao, solicitado_em |
| IMPORTACAO_REVISAO | id, candidatos, docente_id, supervisor_id, ano, semestre, componente, turmas, periodo, situacao, original, observacao, origem, revisar, decisao, nomes_candidatos, supervisor_nome |
| HISTORICO | id_evento, registro_id, data_hora, ator_id, anterior, novo, orientacao, versao, estado |
| CONFIG | chave, valor |
| PDF_EXTRAIDO | pagina, semestre, celulas_json |

CONFIG contém instituicao e partes logo_0, logo_1 etc. A imagem configurada é base64; não pertence ao código público. Segredos ficam nas propriedades privadas. O desenvolvimento da baseline não cria nem modifica a planilha existente.

Situações: REGULAR, PENDENTE, AJUSTE, NAO_VERIFICADO, NAO_APLICAVEL e A_VENCER. São rótulos armazenados; não há cálculo novo de exigibilidade. Decisões de importação: REVISAO, APROVAR, DESCARTAR e PUBLICADO. PUBLICADO não é situação de planejamento.

IDs são independentes de nomes/matrículas. Não deduplique vínculos reais indiscriminadamente. A chave de publicação anual ignora repetição de semestre; demais períodos consideram o semestre. Importação inicial exige base vazia; publicação evita repetir IDs e chaves lógicas.

## API e autorização

| Operação | Contrato |
| --- | --- |
| login(username, password, activation) | Conta, bloqueios, ativação quando exigida e senha; retorna token/metadados mínimos |
| changePassword(token, newPassword) | Troca obrigatória de senha provisória válida; revoga sessão |
| logout(token) | Remove sessão do cache |
| dashboard(token) | Somente registros autorizados e suas permissões de edição |
| getHistory(token, id) | Somente eventos APLICADO de registro autorizado |
| updateRecords(token, items, status, note) | Até 100 itens com id/version; edição autorizada e versão atual de cada item |
| requestReview(token, id, version) | Próprio docente, PENDENTE/AJUSTE, sem pedido aberto e versão atual |

SUPERVISAO edita somente seu supervisor_id; consulta também seus próprios registros de docência. ADMIN tem acesso global. DOCENTE não altera situações. Funções com sufixo sublinhado são internas/administrativas.

Reabertura de REGULAR exige justificativa. AJUSTE/NAO_APLICAVEL também exigem nota. Atualizações alteram versão, ator/data, limpam solicitação e gravam histórico. Pedido de conferência altera versão/solicitado_em, mantém situação e registra evento.

## Concorrência e histórico

O servidor adquire lock e valida o lote antes das alterações. Versão divergente, ID repetido, item inexistente ou não autorizado rejeita o lote. Cada item gera PREPARADO, atualização, flush e confirmação APLICADO. A leitura comum não apresenta eventos PREPARADO como concluídos.

Não existe transação entre abas. Após erro de gravação/flush, um evento pode permanecer PREPARADO e o registro pode ter sido alterado. Não repetir o pedido cegamente: um administrador deve conferir evento, versão e conteúdo, preservar evidência e reconciliar o resultado em procedimento próprio. Essa limitação preservada exige homologação isolada.

## Segurança

Testes usam contas sintéticas teacher-a/supervisor-a, turma T-A e ano fictício 2099. A interface usa textContent para valores da planilha; gravações protegem prefixos de fórmula. O servidor revalida autorização independentemente da interface.

Planilha e projeto restritos a administradores confiáveis. Não publicar dados pessoais, fontes, imagens, IDs ou credenciais. Preservar o segredo existente. Migração histórica não participa da inicialização ou do build normal.
