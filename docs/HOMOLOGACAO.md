# Homologação isolada da baseline 0.2.2

Use recursos novos denominados MARDSIGE_HOMOLOGACAO_0.2.2: planilha, projeto Apps Script vinculado e implantação independentes. Não copiar a produção nem reutilizar usuários, hashes, segredo, IDs ou dados pessoais. Usar somente dados sintéticos e configuração genérica.

## Destino e autorização

Antes de cada gravação, confirmar ID, título, vínculo do projeto à planilha nova e marcador do ambiente. Recusar qualquer ID de produção ou recurso diferente do ambiente registrado. Não colar código em um editor aberto a partir da planilha em uso.

A autorização OAuth de recuperação deve continuar somente de leitura. Escritas exigem conexão/autorização independente ou instalação manual pelo proprietário. Tokens e configuração real ficam fora do checkout e da sincronização. Não incluir IDs do ambiente ou credenciais nos exemplos públicos.

## Instalação e testes

1. Criar planilha vazia, de acesso somente ao proprietário, com o nome do ambiente. Abrir Extensões > Apps Script nessa planilha para criar projeto vinculado novo.
2. Confirmar o vínculo/IDs. Instalar somente os cinco arquivos de dist gerados no C:. Não instalar a ferramenta histórica. O pacote privado de homologação pode acrescentar um executor de testes que termine em sublinhado e valide estritamente o destino.
3. Gerar segredo exclusivo e contas fictícias no próprio ambiente novo. Não usar arquivos de carga da produção. Concluir a autorização do novo projeto separadamente.
4. Executar e preservar resultados dos testes no runtime Google: bcrypt, contas, ativação, senha, login/logout, sessões, isolamento/perfis, atualização/lote, versão concorrente, conferência e histórico.
5. Exercitar CacheService e LockService sem esgotar cotas deliberadamente. Medir tempo; uma execução bem sucedida não prova comportamento próximo de cotas ou sob carga.
6. Exercitar falha parcial e recuperação administrativa somente em registros sintéticos identificados. Preservar evento PREPARADO, comparar registro/versão e registrar decisão administrativa; nunca repetir cegamente uma atualização.
7. Importar carga sintética em base sintética vazia e rejeitar cargas inválidas antes de gravar. Não reimportar o ambiente já preenchido.
8. Criar implantação independente com acesso Somente eu quando disponível. Verificar tentativa de RPC administrativo (sufixo sublinhado), autenticação, edição e isolamento pela interface. Não ampliar acesso da produção.
9. Testar computador, viewport móvel e aparelho físico. Registrar quais foram executados; emulação não equivale a aparelho real.

## Aprovação

Separar resultados locais com mocks dos resultados reais do Google. Não marcar como aprovado um teste apenas preparado. Autorização, implantação ou ensaios manuais pendentes impedem aprovação integral da homologação. Commit/tag/push continuam dependentes da aprovação dos resultados.

A ferramenta histórica integral fica apenas no diretório privado, com hash e proveniência, fora da árvore pública, do build e dos testes. Requisitos 0.3.0 não fazem parte desta etapa.
