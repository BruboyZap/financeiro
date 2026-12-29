# Lume 1.0 · Integridade aprovada

Este contrato complementa o [dicionário](DICIONARIO-DADOS-V1.md) e as [regras aprovadas](REGRAS-DE-NEGOCIO-V1.md). X indica a coleção na [arquitetura](ARQUITETURA-DADOS-V1.md). Os casos abaixo são verificações de projeto.

## Dinheiro e calendário

- Converter o texto decimal validado em centavos por dígitos. Preservar a entrada original de até dez algarismos inteiros e uma ou duas casas opcionais, vírgula ou ponto. Nunca calcular em reais com ponto flutuante. Exigir inteiros seguros entre −9.007.199.254.740.991 e +9.007.199.254.740.991 inclusive para persistência, contagens e somas. Fazer produtos e divisões intermediários com inteiros exatos de precisão suficiente. Recusar estouro antes da gravação. Arredondar a média positiva uma única vez ao centavo mais próximo, meio para cima. Nunca arredondar independentemente parcelas que devem fechar um total.
- Entrada avulsa, pacote ou outra receita positiva. Despesa negativa. Estorno e devolução têm sinal oposto ao original, referência direta, data própria e confirmação. Impedir cadeia circular, reversão de reversão e soma absoluta superior ao original. Não editar o original de modo a invalidar uma compensação. Não excluir pagamento válido para representar devolução.
- Saldo do período é a soma assinada de movimentos ativos efetivos por efeito. Mostrar recebimentos, gastos em módulo e reversões separados. Participação de categoria sobre gastos com denominador protegido. Excluir previsto, lixeira e crédito ainda pendente. Reproduzir exceções de legado conforme [migração](ESTRATEGIA-MIGRACAO-V1.md). D11 exige confirmação manual única do recebimento, mesmo após a data prevista.
- D01 usa pagamentos comerciais válidos brutos divididos por quantidade de pagamentos em pagamento. Usar o dia legado como referência operacional da entrada antiga. A média entregue soma atribuidoCent e divide pelo número de atendimentos realizados em dataAtendimento. Incluir anônimos, excluir outras receitas. Na ficha filtrar a titular, mostrar recebido bruto e líquido. Zero eventos resulta em zero com indicação de ausência. Ajustes afetam saldo na data da reversão. D17 mostra bruto, devoluções e líquido por período. Não incluir devolução em gasto operacional.
- Dia civil em America/Sao_Paulo, exibição DD/MM/AAAA, comparação por componentes sem converter meia-noite UTC. Instantes UTC só para auditoria, bloqueio e exclusão. Atualizar hoje na abertura, retomada e virada local. Períodos inclusivos dia, segunda a domingo, mês inicial, ano ou intervalo válido. Separar compra, atendimento, pagamento, fechamento, vencimento e efeito. Nunca inferir quitação da fatura pelo corte.
- Preço sugerido por meio ativo, depois padrão, depois preenchimento manual. Gravar preço efetivo e rótulos históricos. Nome de catálogo único conforme dicionário, comparar serviços pelo NOCASE original, demais nomes únicos por texto aparado e caixa uniforme dentro do escopo. Conferir também inativos. Mudança de significado de meio ou unidade exige novo ID.

## Direitos e entregas

D02 e D03 exigem uma receita antecipada pelo total e composição congelada, mesmo quando há modelo. Cada cota tem quantidade positiva igual ao tamanho da lista de direitos. Peso total é a soma de preço de referência vezes quantidade. Para cada sessão calcular total contratado vezes preço sobre peso total. Guardar quocientes inteiros e repartir o resíduo até fechar exatamente. D15 ordena restos inteiros do produto dividido pelo peso total em ordem decrescente, desempata pela ordem original de serviço e sessão e soma um centavo por posição até esgotar a diferença. D14 exige referência positiva para serviços pagos. D19–20 admitem cortesia explícita com peso zero e direito contado. Bloquear divisão igual automática na ausência de preço. Nunca recalcular com preços atuais.

Para cada serviço contar direitos, ocupações ativas distintas e cancelamentos de direitos livres. Disponível = contratadas menos usadas menos canceladas. Exigir mesma cliente, serviço, contrato e direito, data desde contratação até validade inclusive e contrato aberto. Uma sessão ativa em no máximo uma visita, sem movimento adicional. Copiar o valor da sessão, conferir igualdade. Corrigir liberando antes de reatribuir na mesma operação. Substituição exige confirmação, composição anterior registrada, direitos usados intactos e novo rateio reconciliado apenas do saldo livre. Não transferir automaticamente cotas.

Permitir cancelar direitos livres identificados. Encerramento integral preenche canceladoEm e cancela todos os restantes. Preservar pagamento e visitas. Sugerir soma dos direitos cancelados sem uso, descontadas devoluções e estornos anteriores. Conferir cumulativamente contra esse limite e o recebido. Sem multa ou saída automática. Expiração bloqueia uso sem extinguir direitos. Prorrogar com histórico das datas. Renovar em outro contrato da mesma titular com anteriorId sem ciclos e pagamento próprio. Bloquear arquivamento com pacote ativo ou direitos por resolver.

## Compras e agenda

**D04.** Para nova despesa com meio de crédito exigir cartão ativo com ambos os dias. Congelar ciclo. Até o corte inclusive fechar no próprio mês, depois no próximo. Limitar ao último dia existente a cada mês. Vencimento posterior no mês se aplicável, senão no seguinte. D12 determina mês seguinte para dias configurados iguais, limitando então ao último dia válido. D24 aplica o mesmo avanço ao empate por ajuste. Usar compra, fechamento ou vencimento segundo regra. Confirmado significa lançamento reconhecido. Enquanto efeito for futuro a compra permanece pendente na lista global, inclusive depois do fechamento. Na data incluir uma única vez. Correção manual confirmada marca corrigido e preserva diferenças. Crédito recebido da cliente não usa cartão do salão.

**D05.** Expandir de inicio até o menor entre fim e horizonte do aviso, incluindo atrasos desde o primeiro período elegível. Trabalhar em lotes limitados e repetíveis. Semanal soma sete dias civis por passo, competência S-AAAA-MM-DD da data original. Mensal M-AAAA-MM e anual A-AAAA derivam do início, sempre retomando o dia original após mês curto. D13 mantém 29/02 como referência, com 28/02 nos anos comuns. Não usar a preferência de aniversário para essa decisão. Nunca gerar fora da vigência ou após desativação. Alterar vencimento individual mantém competência. Troca de frequência exige encerrar série e evitar sobreposição com nova série. Pagamento existe só pelo movimento ativo vinculado, mesmo quando efeito está pendente. Sem ele a previsão fica próxima ou vencida segundo a data. Lixeira mantém reserva da chave.

**D06.** D21 cada item guarda compra e recebimentoId. O07 produz uma despesa apenas se houver valor pago. Sem pagamento, movimentoId nulo e custo zero. Ajuste líquido igual a acréscimo menos desconto. Para compra detalhada exigir data e pelo menos uma linha. Líquido da linha = brutoCent + ajusteCent, não negativo. Soma de ajustes igual a ajusteCent da despesa e soma dos líquidos igual ao módulo do débito. Desconto negativo, acréscimo positivo. D16 aplica D15 ao módulo do desconto com pesos brutos e ordem original das linhas, depois atribui sinal negativo. D22–23 rateiam acréscimos no líquido, depois bruto se todo líquido zerar, depois manual confirmado sem base. Preço individual é a razão líquido sobre quantidade decimal exata, arredondada só ao mostrar. Comparar preço por unidade da mesma natureza em ordem de compra. Sem conversão aprovada separar unidades e quantidades distintas.

Inicial marca começo, termino inclui proximidade do fim, antecipada não prova esgotamento. Validar compra até início de uso e fim posterior ao início quando informado. A estimativa D18 usa fim menos início real ou marcos consecutivos de reposição comparáveis, sem contar o mesmo ciclo duas vezes. Desconsiderar antecipações, sobreposições incertas e diferenças não positivas. Com dois ou mais intervalos válidos usar média de dias civis, arredondar frações para cima e somar ao último início confiável. Sem base exibir histórico insuficiente. Separar duracaoDias manual e aplicar antecedência individual ou geral. Não inferir estoque.

## Protocolo comum a cada operação O

Pré-validar formulário e obter confirmação fora do banco. Cada escrita abre uma única transação IndexedDB readwrite com X01, X02, todas as coleções lidas ou alteradas e X19 nas mutações de domínio. Incluir catálogos referenciados, inversos e X18 afetados. Reler geracao, marca e revisões esperadas sob o mesmo bloqueio. Duas abas concorrem pela raiz. Recusar edição desatualizada e pedir recarga. Notificação entre abas é auxiliar. Revalidar todas as referências e unicidades, inclusive as condicionais que índices únicos globais impediriam recuperar. Reservar UUID de comando antes do envio. Repetição já em X19 retorna resultado anterior se ação e alvos corresponderem. Conflito ou comando antigo após restauração exige revisão. Deduplicar também por vínculo de negócio e bloquear duplo toque. Não fundir duas vendas legítimas parecidas.

Gravar conjunto, revisões, nova marca, anterior e evento mínimo juntos. Só anunciar sucesso após complete. Sem espera externa no meio. Se falhar qualquer condição, faltar espaço, fechar a aba antes de confirmar ou ocorrer erro de índice, abortar tudo. Se incerto ao reabrir, procurar comando e conferir conjunto antes de repetir. Solicitar durabilidade estrita quando suportada. Falha física continua exigindo cópia externa. Operações locais usam geracao e rev local sem gravar segredos no histórico. Leituras usam um instantâneo readonly. Atualização física segue transação própria.

| Op. e escopo adicional | Pré-condição e causa de recusa | Gravação indivisível e resultado verificável |
| --- | --- | --- |
| O01 avulso X04/06/09/12/13 | serviço e meio ativos, cliente opcional válida, preço positivo | vincular X12 e X13 pelo mesmo valor, mesmo quando previstos. Confirmar no mesmo ID, sem realizar a visita automaticamente |
| O02 venda X04/06/09–13 | titular ativa, composição, datas e rateio válidos | reservar código, contrato, cotas e uma receita integral. Renovação valida antecessor |
| O03 uso X09/11–13 | direito livre compatível, prazo válido | uma visita vinculada, reduzir disponibilidade calculada, zero entradas |
| O04 correção X11–13 | validar ocupação antiga, destino e direitos preservados | corrigir visita ou composição confirmada, recalcular usos sem exceder cotas |
| O05 cancelamento X11–13 | direitos livres ainda vigentes como direitos, sem duplicar cancelamento | marcar direitos e eventual encerramento, guardar proposta apenas como cálculo |
| O06 devolução X11–13 | confirmação própria, origem e limite disponíveis | inserir uma reversão vinculada, validar acumulado |
| O07 compra X05–08/13/16/17 | cartão se necessário, classes e totais conciliados | todas as linhas, uma saída se houver pagamento e nenhuma se gratuito |
| O08 editar X04–17 pertinentes | prévia confirmada, vínculos e reversões compatíveis | corrigir lançamento, ciclo, visita ou conjunto de itens juntos. Rever períodos, avisos e previsões |
| O09 excluir grafo dependente | confirmar conjunto, impedir perda de direito ou evidência | marcar lote completo e liberar ocupação ou quitação quando cabível |
| O10 recuperar mesmo grafo | prazo, referências, direitos e chaves disponíveis | remover marcas do lote inteiro e recomputar indicadores |
| O11 quitar X05–07/13–15 | previsão ativa sem quitação, valor real confirmado | ligar uma despesa à ocorrência, aplicar ciclo uma vez |
| O12 restaurar X01–19 | validar cópia, espaço, prevenção e marca atual | substituir domínio completo, renovar geração e conferir manifesto conforme [contrato](ESTRUTURA-BACKUP-V1.md) |
| O13 gerar X14/15 | série ativa e competência válida | inserir somente ausentes por chave composta, preservar edição e exclusão |
| O14 cadastros X03–11/14/16 e dependentes | validar unicidade, referências e estado | reservar códigos, configurar, editar, inativar ou prorrogar sem reprecificar fatos |
| O15 avisos X03/09/11–18 | conferir condição e ciclo vigente | atualizar estado único, marcar visto ou resolver. Repetição sem mudança não grava |
| O16 ler e relatar coleções filtradas | versão e acesso válidos | nenhuma escrita. Descartar saída incompleta e neutralizar fórmulas de planilha |
| O17 exportar X01–19 | instantâneo íntegro, arquivo confirmado | atualizar só recibo local da marca exportada, sem ocultar alterações posteriores |
| O18 bloqueio X02/03 | verificar geração e política local | atualizar tentativas e bloqueio uma vez por revisão. Em falha manter bloqueado |
| O19 atualizar todas | caminho de versão conhecido, outras conexões fechadas | atualização física integral ou versão anterior |
| O20 privacidade grafo da titular | autorização, retenção e direitos revisados | corrigir ou retirar identificadores também dos derivados, conferir resíduos |
| O21 duplicar ou lançar X04–17 aplicáveis | rever data, preço e referências válidas | novo comando e IDs, sem copiar pagamento vinculado, sessão, origem ou competência. Aplicar O01 ou O07 ou criar receita outra isolada |

## Lixeira, histórico e privacidade

Manter registros originais com excluidoEm e loteId compartilhados para preservar vínculos e unicidade. Retirar das buscas ativas e indicadores. Avulso acompanha pagamento, compra acompanha itens, retirada de uso libera sessão. Excluir só quitação reabre previsão. Recusar remoção isolada de origem com reversões ou contrato com obrigações. Inativar catálogos usados. Restaurar só conjunto consistente, inclusive se houve outro uso ou pagamento no intervalo. Nunca sobrescrever o novo vínculo.

Janela padrão de 30 dias desde a exclusão. Após ela suspender recuperação comum e avaliar expurgo segundo P01, sem apagar automaticamente. Separar prazos financeiros, pessoais, de auditoria e das cópias. X19 registra comando, ação, instante, IDs e diferenças comerciais mínimas permitidas. Correção gera novo evento. Registrar mudança pessoal pelo campo sem conteúdo. Sem PIN, senha, texto livre ou cópia integral. Ao expurgar revisar dependentes, eventos, lixeira e avisos, mantendo apenas referências técnicas permitidas.

D07 permite consultar por ID, corrigir e exportar só dados da titular e vínculos pertinentes. Nome obrigatório no cadastro ativo. Para anonimização permitida retirar contato, nascimento e notas, substituir nome por rótulo neutro, refazer índice, revisar textos livres, códigos e ligações indiretas. Preservar fatos necessários sob acesso restrito. Enquanto reidentificável tratar como dado pessoal pseudonimizado. Revisar backups antigos antes de reativar dados removidos. Não afirmar conformidade LGPD.

D08 agrupa avisos por alvo e ciclo, incluindo ano do aniversário, validade e limite por serviço. Padrões de sete dias para aniversário e validade, 28/02 em ano comum para aniversário bissexto e uma sessão restante. Distinguir serviço esgotado do pacote encerrado. Reavaliar na abertura e retorno, respeitar silenciamento e leitura, sem envio automático ou garantia em segundo plano.

### Aplicação de D11 e proteção contra repetição

O01 cria um único par, inclusive para antecipação. A chegada da data não altera nenhum estado. O08 corrige, cancela previsão ou registra execução expressa. Se já pago, conservar pagamento e exigir O06 para eventual reversão. Conferir separadamente estados, referências e revisão. Para O01–O12 conservar o mesmo comando em tentativas incertas, reler X19 e verificar também o efeito específico (contrato, direito ocupado, original e limite, lote, conjunto de itens ou ocorrência). Se o resultado não for verificável, suspender nova emissão até revisão. Bloqueio visual sozinho é insuficiente.

## 25 cenários fictícios de validação conceitual

| Nº | Situação | Resultado exigido |
| --- | --- | --- |
| 01 | Avulso anônimo de R$ 35 | clienteId nulo, uma visita e +3500 |
| 02 | Avulso de cliente CLI-000001 | ficha pelo ID inclui visita e recebimento |
| 03 | Duas clientes chamadas Lua | códigos 1 e 2 formatados, históricos independentes |
| 04 | Tarifa muda de 3500 para 4000 | visita anterior conserva 3500 |
| 05 | Pré-pago de R$ 160 em janeiro | um pagamento, quatro direitos iguais de 4000 |
| 06 | Quatro manicures de 3000 e duas pedicures de 4500 por 18900 | 4 × 2700 + 2 × 4050. Terceira pedicure bloqueada |
| 07 | Duas sessões do caso 05 em fevereiro | média entregue 4000, nenhuma nova receita |
| 08 | Um uso no contrato de quatro, cancelar os três restantes | sugestão 12000, caixa intacto até confirmação |
| 09 | Uso marcado no direito errado | liberar antigo e ocupar livre compatível juntos |
| 10 | Itens 3000, 4500, 1500 e desconto 900 | exemplo conciliado 2700, 4050, 1350 e débito único de 8100 |
| 11 | Comprar reserva antes do fim | antecipada sem encurtar a duração |
| 12 | Ciclos comparáveis de 20 e 24 dias | média 22, com apenas um não estimar |
| 13 | Compra 09/12, corte 10 e vencimento 05 | conforme cartão usar exclusivamente 09/12, 10/12 ou 05/01 |
| 14 | Mensal em 31/01/2027 | 28/02 e depois 31/03 |
| 15 | Confirmar conta prevista de 5000 por 5100 | uma saída de 5100, preservar previsão |
| 16 | Corrigir compra de 9000 para 8100 | exigir linhas conciliadas ou manter tudo anterior |
| 17 | Excluir avulso e recuperar no dia seguinte | visita e caixa saem e voltam juntos |
| 18 | Outro uso ocupou sessão na lixeira | bloquear restauração até resolver conflito |
| 19 | Exportar com tema e excluídos | incluir ambos e omitir verificador local |
| 20 | Restaurar o mesmo arquivo duas vezes | mesmas identidades e totais, sem acumular vendas |
| 21 | Abrir cópia no computador | pesquisar sem alterar base ou marcar avisos |
| 22 | Linha antiga −2500 com compra e efeito futuro | preservar datas, pendência e chave original |
| 23 | Atualizar estrutura 1 para hipotética 2 com erro | abortar e conservar versão 1 |
| 24 | Duas abas geram M-2027-03 da mesma série | uma ocorrência após recarregar |
| 25 | Interrupção entre compra e último item antes do commit | nenhuma compra parcial, verificar comando ao retornar |

## 15 cenários complementares · Fase 04

| Nº | Situação fictícia | Resultado exigido |
| --- | --- | --- |
| 26 | D11 avulso futuro chega à data | sem crédito ou visita automáticos. Antecipação confirmada duas vezes gera um crédito na data real e nenhuma visita até execução |
| 27 | D12 corte e vencimento configurados em 31/01 | vencer no último dia de fevereiro, 28 ou 29. Alterar cartão preserva ciclo. Ajuste manual rastreado |
| 28 | D13 série anual de 29/02/2028 reaberta até 2032 | cinco competências, três em 28/02, última em 29/02 |
| 29 | D14 serviço sem preço | impedir venda até fornecer referência positiva, preservar preço após reajuste |
| 30 | D15 dividir 10000 em três sessões iguais | 3334 + 3333 + 3333 sempre na mesma ordem |
| 31 | D16 desconto de 2000 sobre 5000, 3000 e 2000 | custos 4000, 2400 e 1600. Uma saída de 8000 |
| 32 | D17 venda de 200 em janeiro, devolver 50 em fevereiro | ticket original 200, líquido acumulado 150. Repetição não debita de novo |
| 33 | D18 ciclos de 20 e 23 dias | projetar 22. Uma antecipação não cria terceiro ciclo |
| 34 | Restaurar contador antigo diante de códigos arquivados posteriores | preservar maior sequência confiável ou exigir recuperação confirmada |
| 35 | Arquivo exportado hoje com revisão antiga | alertar para substituição, comparar marcas e preservar destino sem autorização |
| 36 | Recuperar PIN sem cópia protegida válida | negar recuperação, nenhuma exclusão |
| 37 | Dois aparelhos editados separadamente | preservar cópias, suspender troca de editor até conciliar |
| 38 | Repetir compra após perda da resposta e uso em outra aba | conferir comando e revisão, sem segundo débito ou excesso de sessões |
| 39 | Descrições antigas iguais na segunda conversão | sem fusão de pessoas ou duplicação de entradas |
| 40 | PWA antiga e falta de espaço na atualização | impedir escrita incompatível, preservar versão anterior e cópia preventiva |
