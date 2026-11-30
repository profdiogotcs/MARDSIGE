# MARDSIGE

Monitoramento e acompanhamento dos registros docentes no SIGE — protótipo de aplicação web em Google Apps Script para instituições escolares.

## Estado

MVP para homologação com **dados fictícios**. Não é integração automática com o SIGE nem com uma planilha preexistente. Não publicar para servidores reais antes dos testes de segurança e da autorização institucional.

- Docente consulta registros vinculados ao seu ID interno; supervisão consulta todos os registros válidos.
- Login normalizado a partir do nome; homônimos recebem logins distintos definidos pela administração.
- Senha provisória aleatória (preferencial). Docentes podem usar matrícula, desde que acompanhada de código de ativação aleatório e privado. Supervisão recebe senha provisória aleatória.
- Primeiro acesso obriga troca de senha; credenciais provisórias expiram em sete dias.
- Senha protegida com bcrypt (custo 12), salt individual e pré-hash HMAC-SHA256 com segredo externo. Sessões de 30 minutos, revogação na redefinição/inativação, limite de cinco falhas por conta e limite global de 40 tentativas por minuto.
- Consulta somente leitura na interface web. Administração e atualização de registros pela planilha privada.

## Preparar arquivos

No computador, instale Node.js LTS e execute:

    git clone https://github.com/profdiogotcs/MARDSIGE.git
    cd MARDSIGE
    git switch main
    npm install
    npm test
    npm run build

O build copia os arquivos de src/ para dist/ e gera Bcrypt.gs a partir de bcryptjs 3.0.3 (licença preservada no código da dependência). Não copie somente src/: Bcrypt.gs é obrigatório. Não há dependências remotas em tempo de execução.

## Instalar na planilha de teste

1. Crie uma planilha nova **privada** e acesse Extensões > Apps Script. Não use a planilha real nesta etapa.
2. Copie o conteúdo de dist/Code.gs e dist/Admin.gs para arquivos de script e dist/Bcrypt.gs para outro script chamado Bcrypt. Crie um arquivo HTML chamado Index com o conteúdo de dist/Index.html. Em Configurações do projeto, habilite a exibição do manifesto e substitua appsscript.json pelo arquivo de dist/.
3. Gere localmente um segredo aleatório de 32 bytes em hexadecimal, por exemplo com Node.js: `node -p "require('node:crypto').randomBytes(32).toString('hex')"`. Em Configurações do projeto > Propriedades do script, crie MARD_SECRET com o valor obtido. Nunca envie esse valor ao GitHub. Não altere o segredo depois de cadastrar usuários sem um plano de redefinição.
4. Salve, recarregue a planilha e use MARDSIGE > Configurar base. Autorize o script quando solicitado. O menu cria apenas duas abas novas e verifica os cabeçalhos se já existirem.
5. Use MARDSIGE > Cadastrar servidor. Entregue as credenciais exibidas uma única vez exclusivamente ao titular. A matrícula nunca é escrita no cadastro; o ID gerado é independente da matrícula. Redefinições geram senha aleatória nova.
6. Preencha REGISTROS_MARD com dados fictícios e IDs copiados de USUARIOS_MARD.
7. Implantar > Nova implantação > Aplicativo da Web. Executar como proprietário. Restrinja a audiência ao ambiente de teste quando possível. A opção de acesso disponível depende da política do Workspace. Não compartilhar a planilha com os docentes.
8. Teste os perfis com a URL /exec, em navegadores separados, antes de disponibilizar qualquer acesso real.

## Esquema da base

USUARIOS_MARD: cadastro e metadados de autenticação. Não editar manualmente IDs, hashes, versão, falhas ou validade. Use o menu para cadastrar, redefinir e inativar. Não compartilhar esta aba, nem a planilha, com docentes.

REGISTROS_MARD:

| id_docente | periodo | turma | componente | tipo_registro | situacao | atualizado_em |
|---|---|---|---|---|---|---|
| ID interno do cadastro | IV bimestre/2026 | 12.01 | Língua Portuguesa | Frequência | REGULAR | 30/11/2026 |
| ID interno do cadastro | IV bimestre/2026 | 12.02 | Língua Portuguesa | Conteúdo | PENDENTE | 30/11/2026 |

Exemplo fictício. A aplicação aceita outros rótulos de situação e os conta separadamente. IDs ausentes/desconhecidos são excluídos da consulta. Preserve o ID e não relacione por nome. A base é normalizada, uma linha por registro monitorado. O adaptador da planilha existente deve ser definido após conhecer suas abas, cabeçalhos e periodicidade.

## Homologação obrigatória

- Dois docentes (inclusive homônimos) e um supervisor; cada docente vê apenas seus próprios dados, inclusive chamadas diretas a getDashboard.
- Sessão ausente, alterada, vencida, revogada, usuário inativo e senha provisória: nenhum registro retornado.
- Cinco erros de login, desbloqueio por tempo e por redefinição; código de ativação incorreto; senha nova diferente; senha anterior rejeitada; matrícula com zeros iniciais.
- As funções administrativas com sufixo _ não podem ser invocadas por google.script.run; confira no navegador.
- Valores com HTML na planilha são exibidos como texto; nenhuma credencial ou matrícula no navegador, logs ou GitHub.
- Conferir tempo de execução do bcrypt no runtime V8, funcionamento do menu e do bundle, concorrência, cotas e comportamento de CacheService (pode expulsar sessões antes do prazo).
- Conferir as permissões do Google Drive e do aplicativo web. Somente administradores confiáveis podem editar planilha/projeto; editores do projeto podem acessar o segredo.
- A limitação global protege parcialmente contra abuso, mas pode causar indisponibilidade; a solução não tem MFA permanente, detecção avançada de abuso, auditoria persistente nem recuperação autônoma. Revisar a necessidade de provedor de identidade institucional antes de produção.
- Nenhum dado real de docente deve ser publicado neste repositório. Definir governança, retenção, registro de acessos, autorização e adequação à LGPD com a instituição.

## Próximas etapas

Mapear a planilha original, definir indicadores e periodicidade, implementar importação segura e cadastro em lote, revisar permissão de supervisores por segmento (nesta versão, todos os registros), acrescentar auditoria e executar homologação real no Apps Script.

Referências: [Apps Script Web Apps](https://developers.google.com/apps-script/guides/web), [funções privadas no HTML Service](https://developers.google.com/apps-script/guides/html/communication#private_functions), [OWASP Password Storage](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html), [bcryptjs](https://www.npmjs.com/package/bcryptjs).

## Evolução proposta

Consulte [a especificação do monitoramento](docs/MONITORAMENTO.md). A edição por supervisores e a migração ainda não foram implementadas.
