# Monitoramento de planejamentos — proposta para validação

O aplicativo complementa o sistema oficial de gestão escolar. Docentes corrigem seus registros no sistema oficial e consultam pendências no portal; supervisores conferem e atualizam o acompanhamento. O protótipo atual ainda é consultivo.

## Modelo lógico proposto

| Aba | Campos principais |
|---|---|
| USUARIOS_MARD | Identidade, login, perfil, ativo, metadados de autenticação |
| COMPONENTES | id, nome, ativo |
| TURMAS | id, ano_letivo, codigo textual, ativo |
| ATRIBUICOES | id, id_docente, id_componente, id_supervisor, ano_letivo, semestre, vigencia |
| ATRIBUICOES_TURMAS | id_atribuicao, id_turma |
| PERIODOS | id, ano_letivo, tipo, mes, vencimento |
| MONITORAMENTO | id, id_atribuicao, id_periodo, situacao, motivo, orientacao, origem, verificado_em, atualizado_por, versao |
| HISTORICO | id_evento, id_monitoramento, data_hora, ator, anterior, novo, justificativa, versao |
| CONFIG | chave, valor não secreto |
| IMPORTACAO_REVISAO | lote, referencia, valor_original, candidato, motivo_revisao, decisao |

IDs independentes de nomes e matrículas. Grupos de turmas preservados quando a obrigação é coletiva. Plano anual não é duplicado por semestre quando a obrigação é a mesma. Atribuições históricas preservadas quando muda a modulação. Administrador distinto do supervisor.

## Situações

REGULAR: conferido sem pendência. PENDENTE: explicitamente em aberto. AJUSTE: lançamento requer correção (duplicidade, arquivo inacessível, organização, conteúdo, outro). NAO_VERIFICADO: ausência de evidência ou ambiguidade. NAO_APLICAVEL: exclusão justificada. A_VENCER: condição calculada a partir de prazo para obrigação não verificada. Opcional, sujeito a validação: AGUARDANDO_CONFERENCIA após comunicação do docente, sem equivaler à regularização.

Preservar a situação original e observações. Não transformar lacunas automaticamente em pendências. Prazos futuros não entram no denominador exigível.

## Fluxo

Docente: painel com pendências e ajustes prioritários, orientações, filtros, data da conferência e matriz anual/mensal. Sem edição do status oficial. Supervisor: apenas atribuições autorizadas; filtros, matriz editável e lista de pendências, atualização individual ou em lote com confirmação após conferir o sistema oficial. Reabertura justificada. Servidor valida sessão, papel, vínculo e versão; LockService serializa operações; registrar ator e histórico e prever recuperação de falhas parciais do Sheets. Administrador gerencia vínculos, contas, períodos e auditoria.

## Migração

Extrair dados pela posição visual das células, não só pela sequência textual. Conferir cabeçalhos e meses, grupos de turmas, mudanças semestrais, códigos atípicos ou repetidos, observações coletivas e lacunas. Importar primeiro para área privada de revisão; validar com responsáveis antes da publicação. Usar lote e chave de origem para evitar duplicações e não sobrescrever conferências posteriores. Matrículas exigem fonte autorizada separada.

## Identidade e segurança

Nome da instituição, logotipo, cor primária e cor de destaque são configurações da implantação, com fallback neutro. Usar CSS custom properties, contraste acessível e estados com texto, sem depender apenas de cor. Logotipo privado servido de forma controlada sem compartilhar o Drive. Não incluir nomes reais, matrículas, segredos, hashes, imagens institucionais, IDs de arquivos, URLs privadas ou registros no repositório público. Somente exemplos sintéticos. Planilha restrita a administradores confiáveis; docentes acessam apenas o portal. Testar isolamento horizontal e vertical, sessões, concorrência e recuperação de falhas antes da implantação real.
