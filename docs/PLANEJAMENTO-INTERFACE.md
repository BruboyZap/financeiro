# Lume 1.0 — planejamento de interface

Planejamento das funções aprovadas segundo [D01 a D24](DECISOES-V1.md). A implementação é incremental. A [matriz](MATRIZ-FUNCIONALIDADES.md) define o escopo e as [regras](REGRAS-DE-NEGOCIO-V1.md) orientam os cálculos.

## Navegação e contexto

Entrega 1 aprovada. 08.1 inclui o SVG com a marca Lume — Controle Financeiro e Studio Heloisa Gama, Georgia e fonte nativa, ícones locais e tema claro/escuro salvo nas preferências. Paleta em public/lume.css com café #34251E, creme #F7EFE4, areia #E8DCCB, marfim #FFFCF8, taupe #8B7868, dourado #B59A72, receitas #52765B, despesas #A45B54 e pendências #AC8546.

08.2 inclui Início e Lançamentos. No celular usar Início, Lançar, Consultas e Mais (histórico, Clientes, Materiais e Configurações). No notebook as seis áreas ficam na lateral.

Entrega 2 aprovada e concluída. Em Clientes (08.3), a ficha reúne pagamentos, avisos e pacotes. Usar uma sessão não gera nova receita. Em Materiais (08.4), uma compra reúne várias linhas em uma única despesa ou nenhuma se gratuita. A previsão exige dois intervalos comparáveis. Para verificar com dados fictícios em Chromium, execute `python3 tests/interface/entrega2.py`.

Entrega 3 (08.5–08.6) em avaliação local. Na tela Consultas, aplicar filtros antes de exportar. O caixa considera o movimento inteiro uma única vez, inclusive quando o filtro encontra um componente de um pacote ou compra. O relatório de produção considera o valor atribuído a cada atendimento. Para PDF, escolher Salvar como PDF na impressão. O XLSX usa Open XML local e o CSV usa UTF-8. Nenhum desses arquivos restaura o sistema.

Em Configurações, o logotipo personalizado é um PNG opcional nas preferências, sem nova coleção. Cópias antigas sem esse campo continuam legíveis. Evitar abrir cópia com logo em versões antigas. Exportar o backup e selecionar o arquivo salvo em Conferir cópia. Para restaurar, revisar dados e códigos, salvar uma cópia preventiva protegida e selecioná-la novamente antes de confirmar.

O PIN de 6 a 12 dígitos protege a interface, sem cifrar o IndexedDB. O perfil local guarda verificador PBKDF2-SHA-256 com sal aleatório, 600 mil iterações e espera progressiva persistente. A ativação exige uma cópia protegida atual. A recuperação requer exatamente o arquivo vinculado (identificado pelo SHA-256), sua senha e confirmação. Conferir nova cópia protegida com PIN ativo troca essa referência mediante confirmação. Guarde arquivo e senha separadamente. A restauração preserva o perfil do dispositivo. Depois de restaurar, confira nova cópia protegida.

Teste isolado em Chromium com `python3 tests/interface/entrega3.py`. As seções abaixo descrevem o planejamento, inclusive itens parciais e futuros indicados na matriz.

Catálogos vazios recebem as opções originais na primeira gravação financeira. Sem tarifas cadastradas, informar o preço. O primeiro cartão exige apelido, corte, vencimento e regra. As próximas contas são projetadas pelo motor até o fim do mês atual ou do período consultado, o que for posterior. Confirmar grava a ocorrência e a quitação juntas. Edição e duplicação diretas para lançamentos simples, preservando vínculos complexos.

Na raiz, usar `python3 -m http.server 8000 --bind 127.0.0.1 --directory public` e abrir http://127.0.0.1:8000/. Para o ensaio isolado, `python3 tests/interface/verificar.py` aceita como argumento opcional uma pasta existente para as capturas. Resoluções simuladas em Chromium, sem validação física.

### Planejamento para a interface completa

Mostrar sempre área, período, contexto de edição ou consulta e estado de disponibilidade offline. Voltar recupera seleção e posição na lista. Ao sair com mudanças, oferecer continuar ou descartar. Ao retomar, verificar bloqueio antes de exibir dados. Exibir atualização disponível e adiar recarga enquanto houver formulário em andamento.

## 1. Início · RF01, RF11, RF30, RF36

Primeira faixa com período e saldo. Manter Dia, Semana e Mês com calendário e intervalo explícito. Mostrar entradas, despesas, quantidade de atendimentos, “Ticket médio financeiro” (por recebimento comercial) e “Valor médio por atendimento” (por visita realizada). Destacar Novo atendimento e Novo gasto. Mostrar evolução, comparação de entradas e despesas, distribuição por categoria, movimentações recentes e crédito pendente em blocos independentes. Link para a análise detalhada com o período selecionado.

Exibir situação e data da última cópia, mudanças desde a exportação e atalho de backup. Reservar resumo para pacotes, aniversários, materiais e contas. Sem dados, informar “Nenhum lançamento neste período” e oferecer registrar ou alterar período.

### Central de avisos

Acessível pelo Início com quantidade não lida. Separar “Exige ação” e “Informativo”. Cada aviso apresenta motivo, referência, data, situação e ação contextual. Mostrar novos, vistos e resolvidos. Marcar como visto não executa a ação.

| Origem | Exibição e destino |
| --- | --- |
| Pacote no limite, finalizado ou próximo da validade | Cliente, sessões, prazo e acesso a revisar ou renovar |
| Aniversário próximo ou hoje | Nome e código na área desbloqueada, abrir ficha sem enviar mensagem |
| Reposição estimada | Material, estimativa, base e acesso a registrar compra ou ajustar aviso |
| Recorrência próxima ou vencida | Data, previsto e ação de conferir pagamento |
| Cartão | Compras pendentes, fechamento, vencimento e detalhe do ciclo |
| Backup | Última exportação, mudanças e ação de criar cópia |
| Armazenamento | Espaço ou persistência insuficiente e orientação de proteção |
| Atualização | Versão disponível e opção de atualizar quando seguro |

Recalcular conforme RN12. Antecedência e limites em Configurações. Não mostrar informações pessoais na tela bloqueada. Não depender de notificações externas.

## 2. Lançamentos · RF02–08, RF15, RF17, RF21, RF32–33

Lista por data, filtro rápido, descrição, tipo, método, valor e estado. Separar previsto, pendente e realizado. No detalhe mostrar datas, origem, vínculos, histórico, editar, duplicar e mover para lixeira.

- **Atendimento.** Digitar nome, conferir código e selecionar, confirmar cadastro rápido ou seguir sem identificação no avulso. Escolher serviço ativo, data, observação e pagamento. Sugerir tarifa ajustável. Com pacote compatível, mostrar contrato, validade e sessões antes e depois. Escolher explicitamente usar sessão ou cobrar avulso. Exibir “Já pago no pacote” antes de confirmar uso.
- **Pacote e outras receitas.** A venda abre o mesmo contrato da ficha da cliente. Separar data da contratação e recebimento. Outra receita pede descrição, valor, método, data e observação sem criar atendimento.
- **Gasto.** Informar descrição, categoria, subcategoria, valor, data, forma e observações. No crédito mostrar cartão, compra, corte, vencimento, data de desconto e impacto antes de salvar. Abrir pendências por cartão e ciclo. Exibir alerta de possível diferença bancária e permitir corrigir datas com confirmação e histórico. Se houver reposição, expandir o formulário da área 5.
- **Recorrência.** Informar nome, categoria, subcategoria, valor previsto, meio, frequência semanal, mensal ou anual, dia de referência preservado, início, fim opcional e situação. Mostrar próxima ocorrência e atrasadas. Abrir uma delas para ajustar e confirmar pagamento. Diferenciar edição individual e alteração da série.
- **Correções.** Mostrar valores anteriores e novos, vínculos e consequências. Duplicar abre rascunho. Excluir mostra registros relacionados e exige confirmação. Se o vínculo impedir a ação, indicar como resolver. Em erro de gravação manter dados digitados e oferecer nova tentativa.

## 3. Consultas e relatórios · RF09–13, RF35

Busca por nome, código, descrição, serviço, material, categoria, subcategoria, observação ou identificador. No celular abrir painel de filtros recolhível, com resumo visível dos ativos. No computador usar coluna de filtros e tabela ordenável.

1. Escolher dia, semana, mês, ano ou intervalo e natureza da data, inclusive compra, atendimento, efeito financeiro e vencimento.
2. Combinar tipo, situação, meio, cartão, categoria, subcategoria, cliente, serviço, material e faixa de valor. Incluir cadastros históricos desativados. Ordenar por nome, valor ou data. Oferecer “Limpar tudo”.
3. Mostrar quantidade e totais correspondentes. Alternar lista, gráficos e relatório mantendo o recorte. Separar caixa de produção e apresentar equivalente em tabela. Sem resultados, mostrar filtros aplicados e ação para removê-los.
4. Agrupar gráficos por caixa e evolução, categorias e pagamentos, procedimentos e frequência, clientes e pacotes, materiais e comparação. Cobrir as séries da seção RF09–13 dos requisitos sem carregar todas simultaneamente.
5. Pré-visualizar nome do salão, título, período, filtros, registros, totais e geração. Escolher PDF, Excel ou CSV. Informar que é relatório e não serve para restaurar. Conferir dados pessoais antes de salvar.

Em consulta de backup, manter faixa “Somente leitura” com origem e data. Ocultar ações de edição, impedir gravações mesmo por atalhos e oferecer “Encerrar consulta”. Voltar aos dados locais sem importação.

## 4. Clientes · RF14–19, RF37

Lista com nome, código e situação. Pesquisar incluindo arquivadas. No formulário exigir somente nome, gerar código e data, oferecer nascimento, telefone ou WhatsApp e observações. Conferir possíveis homônimas antes de criar. Oferecer editar, arquivar, recuperar, consultar, exportar dados da titular e revisar remoção ou anonimização.

Ficha com identificação, último atendimento, quantidade, total pago, ticket explicado e histórico de datas, serviços, valores e meios. Separar pagamentos de sessões já quitadas. Exibir contratos ativos, anteriores e renovações.

**Fluxo de pacote.** Escolher modelo ou personalizado, cliente, nome, serviços, cotas, total, meio, contratação, pagamento, validade opcional e observações. Conferir resumo e confirmar. Exibir código, situação, contratadas, utilizadas e restantes. Abrir usos por data e serviço para corrigir com prévia. Renovar preserva contrato anterior. Exigir cliente e exibir cotas por serviço, preços congelados, rateio e total. Bloquear uso vencido e oferecer prorrogação registrada. Cancelar mostra a devolução sugerida sem efetuá-la. Confirmar estorno separadamente. Bloquear arquivamento com pacote ativo.

## 5. Materiais · RF20–25

Lista de ativos e inativos com unidade, última reposição e próxima previsão. Cadastro com nome, categoria, subcategoria, unidade, observações, duração esperada opcional, estado e aviso individual. Identificação automática.

No detalhe, abrir “Registrar reposição” no mesmo formulário de gasto, com material, quantidade, unidade, total, compra, meio, cartão quando necessário, observações e tipo inicial, antecipado ou término. Permitir adicionar vários itens com classificação individual. Exibir soma, ajustes distribuídos e total único. Bloquear se os valores divergirem. Mostrar todas as linhas afetadas na edição, lixeira e recuperação. Oferecer início de uso e término real opcionais. Confirmar uma vez e permitir navegar entre compra e despesa.

Ficha com linha do tempo de compras e ciclos, última reposição, dias transcorridos, intervalos, mínimo, média, máximo, frequência, custos, evolução de preço, total por período e estimativa seguinte. Mostrar unidade e amostra. Separar duração informada da estimada. Com menos de dois intervalos válidos, explicar o dado faltante. Não apresentar saldo físico de estoque.

## 6. Configurações · RF02–04, RF06, RF17, RF20, RF26–37

- Salão e aparência com dados básicos, tema claro, escuro ou automático e instruções de instalação conforme dispositivo.
- Serviços e modelos com nome, disponibilidade, tarifas padrão e específicas e composição de pacotes. Categorias e subcategorias, pagamentos, cartões por apelido, ativação, corte, vencimento e seletor de efeito entre compra, fechamento e vencimento, unidades e atalhos para materiais. Exibir impacto da desativação e manter histórico.
- Avisos configuráveis e opção de marcar como visto. Mostrar sessões por serviço e total. Limite inicial de uma sessão. Aniversário e validade com sete dias de antecedência. Ajustar 29/02 para 28/02 em ano comum. Backup a cada sete dias inicialmente.
- Segurança com ativação e troca de PIN, intervalo de bloqueio, padrão de cinco minutos de inatividade, recuperação com backup protegido válido e confirmação antes de qualquer substituição, privacidade e controle de dados pessoais. Explicar as limitações locais antes de ativar.
- Lixeira com janela padrão de 30 dias, orientação sobre retenção, pesquisa, vínculos, restaurar e descarte definitivo confirmado. Histórico com data, ação e referência mínima.
- Dados com estado de persistência, espaço quando disponível, última geração e alterações. Separar “Exportar backup”, “Consultar sem importar” e “Restaurar”. Na exportação recomendar criptografia por padrão, avisar sobre JSON simples, confirmar senha e explicar perda. Na restauração conferir arquivo, senha, versão, data, contagens, divergências e cópia preventiva. Exigir confirmação explícita. Em falha informar que a base anterior permanece. Para transferência seguir RN11 com um único editor por vez. A avaliação de bibliotecas segue D09.

## Aceitação de experiência

- Propor alvos de toque de 44 × 44 pixels CSS, foco visível, rótulos persistentes, ordem lógica de teclado, retorno de foco e cancelamento de diálogos. Usar teclado decimal para dinheiro e respeitar áreas seguras e teclado virtual.
- Propor contraste mínimo de 4,5 para 1 no texto comum e 3 para 1 no texto grande. Usar texto e ícones além de cor. Verificar ambos os temas, ampliação de 200%, telas estreitas e leitor de tela.
- Anunciar erros junto ao campo e sucesso após gravação. Enquanto salva, bloquear novo envio. Mostrar estados vazio, carregando, indisponível e recuperação. Validar em celular e computador com exemplos fictícios, inclusive offline.

## Complementos da Fase 04 nas áreas existentes

- D11 distinguir previsto, recebido e realizado, com datas próprias, confirmação manual, correção e cancelamento. Desabilitar reenvio enquanto salva e verificar o resultado antes de repetir. Sem agenda.
- D12–D13 mostrar corte, vencimento estimado, correção pela fatura e referência original da recorrência anual ao lado da data ajustada.
- D14–D17 pedir referência ausente, mostrar preço, total contratado, rateio por sessão, bruto e desconto por item, líquido e devolução vinculada com confirmação separada.
- D18 distinguir duração manual de média histórica, informar insuficiência de dados e identificar previsão em dias inteiros.
- Mostrar hora da última cópia, mudanças posteriores, origem, versão e resumo comparativo. Alertar para substituição de dados recentes, exigir cópia preventiva e confirmação do aparelho editor. Identificar consulta somente leitura. Explicar limites do PIN e impedir recuperação silenciosa.
