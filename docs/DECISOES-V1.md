# Lume 1.0 — decisões oficiais das Fases 03 a 05

O proprietário aprovou as 37 funcionalidades e as vinte e quatro decisões abaixo. Cada decisão complementa os [requisitos](REQUISITOS-V1.md). Os números RF apontam para a [matriz](MATRIZ-FUNCIONALIDADES.md) e os cenários complementam os critérios CA de mesmo número. A aprovação é de escopo. Os testes do produto ainda serão realizados. Todos os exemplos são fictícios.

## D01 — Dois indicadores de valor

**Aprovada pelo proprietário** · Registro em 29/12/2026 · RF01, RF05, RF10, RF11, RF12, RF16, RF17

- **Alternativas consideradas** — Uma média única ou duas médias por evento.
- **Escolha aprovada** — Ticket médio financeiro divide a soma dos recebimentos comerciais pela quantidade desses recebimentos na data de pagamento. Valor médio por atendimento divide os valores atribuídos aos procedimentos pelas visitas realizadas na data do serviço.
- **Justificativa** — O dinheiro pode entrar meses antes do trabalho.
- **Regras complementares** — Excluir receitas alheias aos serviços de ambas as médias. Não dividir por zero. Distinguir cancelamento, devolução confirmada e correção, preservando a origem conforme RN08.
- **Aceitação** — Receber R$ 160 por quatro sessões em janeiro e usar duas em fevereiro gera um recebimento de R$ 160 e duas visitas de R$ 40 de desempenho cada. Nenhuma nova entrada em fevereiro.

## D02 — Cotas por serviço e rateio

**Aprovada pelo proprietário** · Registro em 29/12/2026 · RF02, RF12, RF16, RF17, RF18

- **Alternativas consideradas** — Saldo livre ou cotas individuais. Divisão igual ou proporcional.
- **Escolha aprovada** — Controlar contratadas, utilizadas e restantes por serviço. Congelar preços de referência e distribuir o total proporcionalmente aos preços e quantidades contratados.
- **Justificativa** — Cada direito e cada centavo precisam ser explicáveis.
- **Regras complementares** — Substituição só com confirmação e validação. Calcular em centavos inteiros, reconciliar resíduos e preservar contratos mesmo após reajustes.
- **Aceitação** — Com quatro manicures e duas pedicures, usar duas pedicures impede uma terceira sem consumir manicures. O rateio fecha exatamente mesmo com desconto e centavo residual.

## D03 — Cancelamento, devolução e validade

**Aprovada pelo proprietário** · Registro em 29/12/2026 · RF01, RF05, RF14, RF16, RF17, RF18, RF32, RF33, RF37

- **Alternativas consideradas** — Devolução automática ou confirmada. Prazo rígido ou prorrogável.
- **Escolha aprovada** — Permitir cancelar e sugerir devolução pela soma atribuída aos serviços não usados. Exigir confirmação de estorno ou devolução. Validade opcional com bloqueio após expiração e prorrogação manual registrada.
- **Justificativa** — Proteger direitos pendentes e permitir conferir a sequência de eventos.
- **Regras complementares** — Manter pagamento e visitas originais. Bloquear arquivamento com pacote ativo até resolver direitos. Respeitar legislação e direitos da cliente, sem multas, retenções ou perdas automáticas.
- **Aceitação** — Após um uso de quatro sessões iguais de R$ 40, sugerir R$ 120. Cancelar sem confirmar o reembolso não move dinheiro. Confirmar uma vez gera uma única reversão vinculada.

## D04 — Efeito por cartão

**Aprovada pelo proprietário** · Registro em 29/12/2026 · RF01, RF04, RF05, RF06, RF07, RF09, RF10, RF11, RF21, RF33, RF36

- **Alternativas consideradas** — Compra, fechamento ou vencimento.
- **Escolha aprovada** — Permitir as três opções por cartão, com identificador único, apelido, dias de corte e vencimento, regra e estado ativo ou inativo.
- **Justificativa** — O salão pode acompanhar compromissos e efeito no caixa em momentos distintos.
- **Regras complementares** — Compra no corte pertence ao ciclo encerrado. Ajustar meses curtos e viradas. Manter datas antigas. Permitir correção manual confirmada com histórico. O banco pode processar em outra data. Não coletar números completos, CVV ou credenciais.
- **Aceitação** — Compra em 09/12, corte 10/12 e vencimento 05/01 afeta somente a data escolhida. Compra em 10/12 ainda pertence ao mesmo ciclo. A quitação da fatura não duplica gasto.

## D05 — Recorrências

**Aprovada pelo proprietário** · Registro em 29/12/2026 · RF01, RF03, RF04, RF05, RF07, RF08, RF10, RF32, RF33, RF36

- **Alternativas consideradas** — Desconto automático ou confirmação. Ajuste permanente ou temporário da data.
- **Escolha aprovada** — Frequências semanal, mensal e anual. Início e fim opcional, ativação, desativação, edição individual e confirmação. Preservar o modelo de referência e o passado.
- **Justificativa** — Uma previsão vencida não comprova pagamento.
- **Regras complementares** — Ao abrir ou retornar, listar próximas e vencidas sem duplicar ocorrências. Usar o último dia disponível em mês curto preservando o dia de referência.
- **Aceitação** — Dia 31 gera 31/01, 28 ou 29/02, 31/03, 30/04 e 31/05. Reabrir não duplica e editar o modelo não muda pagamentos anteriores.

## D06 — Compra com vários materiais

**Aprovada pelo proprietário** · Registro em 29/12/2026 · RF01, RF03, RF05, RF08, RF10, RF11, RF20, RF21, RF22, RF23, RF24, RF25, RF32, RF36

- **Alternativas consideradas** — Uma despesa por item ou uma despesa com vários itens.
- **Escolha aprovada** — Vincular várias linhas a uma despesa. Quantidade, unidade, valor e tipo por item. Distribuir ajustes até conciliar o total.
- **Justificativa** — Conciliar caixa e custos sem multiplicar saídas.
- **Regras complementares** — Distinguir compra inicial, por término ou proximidade e antecipada. Exigir dois intervalos válidos para estimativa histórica, comparar quantidades e unidades compatíveis e separar duração manual de previsão.
- **Aceitação** — R$ 30, R$ 45 e R$ 15 geram uma saída de R$ 90 e três registros. Editar, excluir e restaurar afeta todas as linhas sem duplicar a saída.

## D07 — Clientes e retenção

**Aprovada pelo proprietário** · Registro em 29/12/2026 · RF01, RF05, RF09, RF14, RF15, RF16, RF17, RF19, RF28, RF32, RF33, RF37

- **Alternativas consideradas** — Cadastro sempre obrigatório ou apenas para pacotes. Prazo único ou prazos distintos.
- **Escolha aprovada** — Avulso admite atendimento anônimo. Pacote exige cadastro. Apenas nome obrigatório, código automático e ID interno único. Lixeira recuperável por padrão por 30 dias, sujeita à retenção aplicável.
- **Justificativa** — Evitar coleta excessiva e preservar direitos e histórico.
- **Regras complementares** — Nascimento, contato e notas opcionais. Busca automática e homônimas distintas inclusive na migração. Anonimizar quando aplicável. Separar retenção financeira, pessoal e de alterações da janela da lixeira.
- **Aceitação** — Avulso sem cadastro conta na receita e nas visitas. Recusar contrato sem titular. Duas homônimas conservam históricos separados. O fim da janela não autoriza apagar obrigação legal.

## D08 — Avisos configuráveis

**Aprovada pelo proprietário** · Registro em 29/12/2026 · RF01, RF07, RF16, RF17, RF18, RF19, RF24, RF30, RF36

- **Alternativas consideradas** — Prazos fixos ou ajustáveis. Para 29/02, lembrar em 28/02 ou 01/03 em ano comum.
- **Escolha aprovada** — Padrões de sete dias para aniversário e validade de pacote, 28/02 em ano comum para 29/02 e uma sessão restante para limite de pacote.
- **Justificativa** — Permitir ação antecipada sem confundir sessão de um serviço com saldo total.
- **Regras complementares** — Configurar preferências, desligar quando aplicável, atualizar e marcar vistos. Agrupar por evento e exibir saldo total e por serviço. Priorizar central interna sem mensagens automáticas ou garantia em segundo plano.
- **Aceitação** — Com uma manicure e duas pedicures restantes, mostrar três no total e discriminar 1 e 2. Reabrir não duplica avisos. Confirmar a data de 29/02 em ano bissexto.

## D09 — Avaliação de bibliotecas

**Aprovada pelo proprietário** · Registro em 29/12/2026 · RF11, RF12, RF13, RF26, RF27, RF29, RF35, RF37

- **Alternativas consideradas** — Recursos nativos ou bibliotecas locais gratuitas.
- **Escolha aprovada** — Autorizar apenas avaliação futura de recursos complementares, inclusive PDF, XLSX e CSV. Instalação depende de autorização específica prévia do proprietário.
- **Justificativa** — Manter operação offline, uso comercial permitido e custo adicional zero.
- **Regras complementares** — Documentar versão e licença, verificar uso comercial, segurança, tamanho, desempenho, navegadores e operação sem rede. Empacotar localmente sem CDN ou serviço pago obrigatório e sem transmitir dados.
- **Aceitação** — Rejeitar candidato sem licença compatível ou dependente de rede. Conferir formatos em modo avião após autorização e futura implementação.

## D10 — Segurança e transferência

**Aprovada pelo proprietário** · Registro em 29/12/2026 · RF14, RF16, RF26, RF27, RF28, RF29, RF30, RF31, RF32, RF33, RF34, RF35, RF36, RF37

- **Alternativas consideradas** — Cópia simples ou protegida. Vários editores ou um por vez.
- **Escolha aprovada** — Recomendar backup criptografado por padrão. JSON simples com aviso. Lembrar a cada sete dias, frequência ajustável. PIN configurável e inatividade inicial de cinco minutos. Recuperação por backup protegido válido. Um editor principal por vez. A cópia inclui preferências como o tema da interface.
- **Justificativa** — Reduzir exposição e conflitos entre dispositivos independentes.
- **Regras complementares** — Informar última cópia e alterações. Validar, criar cópia preventiva e restaurar integralmente com confirmação. Consulta separada somente leitura. Não guardar senha no arquivo nem PIN puro. Avaliar Web Crypto, sem criptografia caseira. Perder a senha pode inviabilizar recuperação.
- **Aceitação** — Senha incorreta, cancelamento ou interrupção preservam destino. Consulta não escreve. Recuperar PIN não apaga dados silenciosamente. Testar bloqueio em cinco minutos e aviso após sete dias.

## D11 — Lançamentos futuros

**Aprovada pelo proprietário** · Registro em 29/12/2026 · RF01, RF05, RF08, RF10, RF12, RF16, RF33

- **Entidades** — X12, X13, X19 no [dicionário](DICIONARIO-DADOS-V1.md).
- **Alternativas consideradas** — Automático na data, imediato ou manual.
- **Escolha aprovada** — B — Exigir confirmação do recebimento.
- **Justificativa** — A data não comprova recebimento nem execução.
- **Aceitação** — Antecipar, confirmar duas vezes e realizar depois resulta em um crédito e uma visita em datas independentes.

**Regras complementares**

- Um atendimento futuro não deverá gerar automaticamente uma receita realizada.
- A chegada da data prevista não deverá confirmar automaticamente o recebimento.
- O recebimento deverá ser confirmado manualmente.
- Valores futuros não confirmados deverão permanecer separados do saldo realizado.
- Pagamentos antecipados poderão ser registrados na data em que efetivamente ocorreram.
- Diferenciar data do atendimento, data prevista e data efetiva do recebimento.
- Impedir a duplicação do recebimento durante confirmações repetidas.
- Permitir correção ou cancelamento de registros futuros.
- Preservar o histórico das alterações relevantes.

A confirmação do pagamento não deverá, por si só, marcar um atendimento futuro como realizado.

Os indicadores operacionais deverão considerar apenas os atendimentos efetivamente realizados.

Esta decisão não autoriza a criação de um módulo de agendamento.

Preservar as regras específicas de efeito financeiro das compras no crédito e das despesas recorrentes.

## D12 — Fechamento e vencimento do cartão no mesmo dia

**Aprovada pelo proprietário** · Registro em 29/12/2026 · RF05, RF06, RF10, RF21, RF33

- **Entidades** — X07, X13, X19 no [dicionário](DICIONARIO-DADOS-V1.md).
- **Alternativas consideradas** — Mesmo mês ou seguinte.
- **Escolha aprovada** — B — Considerar o vencimento no mês seguinte, permitindo correção manual.
- **Justificativa** — Separar ciclos quando os dias coincidem.
- **Aceitação** — Corte 10/12 e vencimento 10 geram 10/01 seguinte. Correção deixa histórico.

**Regras complementares**

Quando o dia de fechamento e o dia de vencimento configurados forem iguais, considerar o vencimento no mês seguinte ao fechamento.

- Fechamento: 10 de janeiro.
- Vencimento: 10 de fevereiro.

- Tratar corretamente mudanças de mês e ano.
- Tratar meses com 28, 29, 30 e 31 dias.
- Preservar a configuração original utilizada no cálculo.
- Permitir correção manual conforme a fatura real.
- Registrar correções relevantes no histórico.
- Não modificar retroativamente compras antigas quando as configurações do cartão forem alteradas.
- Manter as três opções de efeito financeiro aprovadas na decisão D04. A previsão pode divergir da instituição financeira.

## D13 — Recorrência anual em 29 de fevereiro

**Aprovada pelo proprietário** · Registro em 29/12/2026 · RF07, RF36

- **Entidades** — X14, X15, X18 no [dicionário](DICIONARIO-DADOS-V1.md).
- **Alternativas consideradas** — 28/02 ou 01/03.
- **Escolha aprovada** — A — Utilizar 28 de fevereiro nos anos não bissextos.
- **Justificativa** — Manter a referência de fevereiro.
- **Aceitação** — Gerar de 2028 a 2032 duas vezes mantém cinco ocorrências.

**Regras complementares**

- Recorrências anuais originalmente configuradas para 29 de fevereiro deverão ocorrer em 28 de fevereiro nos anos não bissextos.
- Em anos bissextos, deverão voltar a ocorrer em 29 de fevereiro.
- O ajuste não deverá modificar permanentemente a referência original.
- Impedir a geração duplicada de ocorrências.
- Preservar a competência original e a data efetiva calculada.

| Ano | Data da ocorrência |
|---|---|
| 2028 | 29/02/2028 |
| 2029 | 28/02/2029 |
| 2030 | 28/02/2030 |
| 2031 | 28/02/2031 |
| 2032 | 29/02/2032 |

Preservar as demais regras de recorrência aprovadas na decisão D05.

## D14 — Pacotes com serviços sem preço de referência

**Aprovada pelo proprietário** · Registro em 29/12/2026 · RF02, RF17

- **Entidades** — X04, X10, X11 no [dicionário](DICIONARIO-DADOS-V1.md).
- **Alternativas consideradas** — Solicitar preço, dividir igualmente ou definir parcelas livres.
- **Escolha aprovada** — A — Solicitar o preço de referência antes de concluir a venda.
- **Justificativa** — O peso precisa ser verificável.
- **Aceitação** — Sem referência positiva bloquear venda até fornecimento e congelar os preços.

**Regras complementares**

- Todos os serviços integrantes de um pacote deverão possuir preço de referência válido para o rateio proporcional.
- Caso um serviço não possua preço de referência, solicitar seu preenchimento antes de concluir a contratação.
- Não distribuir automaticamente o valor de maneira igualitária.
- Preservar os preços de referência utilizados no momento da contratação.
- Não alterar retroativamente contratos existentes quando os preços cadastrados forem modificados.
- Impedir a conclusão de um contrato cujo rateio não possa ser calculado de forma consistente.
- Diferenciar preço de referência, preço contratado e valor atribuído a cada sessão.

## D15 — Distribuição proporcional dos centavos restantes

**Aprovada pelo proprietário** · Registro em 29/12/2026 · RF17, RF12, RF16

- **Entidades** — X11, X12, X13 no [dicionário](DICIONARIO-DADOS-V1.md).
- **Alternativas consideradas** — Maiores restos ou regra alternativa de distribuição.
- **Escolha aprovada** — A — Aprovar a distribuição proporcional dos centavos restantes.
- **Justificativa** — Evitar centavos perdidos e resultados variáveis.
- **Aceitação** — Repetir 10000 em três direitos iguais entrega sempre 3334, 3333, 3333.

**Regras complementares**

Utilizar o método das maiores frações, com critério de desempate determinístico baseado na ordem original dos serviços e das sessões.

Um pacote de R$ 100,00 dividido entre três sessões de mesmo valor de referência deverá resultar em:

- Sessão 1: R$ 33,34.
- Sessão 2: R$ 33,33.
- Sessão 3: R$ 33,33.
- Total: R$ 100,00.

- Utilizar centavos inteiros nos valores armazenados.
- Garantir que a soma dos valores atribuídos corresponda exatamente ao valor contratado.
- Evitar erros de precisão decorrentes de operações com ponto flutuante.
- Utilizar critérios determinísticos.
- Preservar os valores atribuídos às sessões após a contratação.
- Utilizar os valores históricos nas devoluções e cancelamentos.
- Garantir que a mesma entrada produza o mesmo resultado.
- Considerar limites numéricos seguros também nas operações intermediárias.

## D16 — Descontos em compras de materiais

**Aprovada pelo proprietário** · Registro em 29/12/2026 · RF05, RF21, RF22, RF25

- **Entidades** — X13, X17 no [dicionário](DICIONARIO-DADOS-V1.md).
- **Alternativas consideradas** — Proporcional, igual ou manual.
- **Escolha aprovada** — A — Distribuir proporcionalmente ao valor dos produtos.
- **Justificativa** — Preservar a relação entre custos e total pago.
- **Aceitação** — 5000, 3000 e 2000 menos 2000 geram 4000, 2400 e 1600 em uma saída de 8000.

**Regras complementares**

Compra original:

- Luvas: R$ 50,00.
- Esmaltes: R$ 30,00.
- Algodão: R$ 20,00.
- Total: R$ 100,00.

Com desconto geral de R$ 20,00:

- Luvas: R$ 40,00.
- Esmaltes: R$ 24,00.
- Algodão: R$ 16,00.
- Total financeiro: R$ 80,00.

- Distribuir descontos gerais proporcionalmente ao valor original de cada item.
- Preservar o valor original, o desconto atribuído e o valor efetivamente pago.
- Utilizar o critério determinístico de arredondamento aprovado na decisão D15.
- Garantir que a soma dos itens corresponda exatamente ao total financeiro.
- Impedir valores líquidos inválidos.
- Registrar apenas uma despesa financeira para a compra.
- Atualizar os indicadores de custo dos materiais utilizando os valores efetivamente pagos.
- Preservar a rastreabilidade dos descontos.

## D17 — Devoluções em períodos diferentes

**Aprovada pelo proprietário** · Registro em 29/12/2026 · RF01, RF05, RF11, RF12, RF16, RF17, RF33

- **Entidades** — X11, X12, X13, X19 no [dicionário](DICIONARIO-DADOS-V1.md).
- **Alternativas consideradas** — Separar valores por período ou rever apresentação.
- **Escolha aprovada** — A — Preservar valores brutos e apresentar devoluções e valores líquidos separadamente.
- **Justificativa** — Preservar o recebimento e a data real da devolução.
- **Aceitação** — 200 em janeiro e devolução de 50 em fevereiro mantêm ticket de janeiro de 200 e líquido acumulado de 150 para uma venda.

**Regras complementares**

- Janeiro: venda de pacote por R$ 200,00.
- Fevereiro: devolução parcial de R$ 50,00.
- Resultado líquido acumulado: R$ 150,00.

- Preservar o recebimento original no período em que ocorreu.
- Registrar a devolução no período correspondente à sua efetivação.
- Não modificar retroativamente o recebimento bruto original.
- Preservar o ticket médio financeiro bruto do período original.
- Apresentar separadamente recebimentos brutos, devoluções e recebimentos líquidos.
- Vincular devoluções à movimentação financeira original.
- Impedir devoluções duplicadas.
- Impedir que o total devolvido ultrapasse o valor elegível para devolução.
- Preservar o histórico de atendimentos já realizados.
- Exigir confirmação antes de efetivar uma devolução.
- Diferenciar devoluções comerciais de despesas operacionais comuns.
- Garantir que os indicadores financeiros não contabilizem a mesma devolução duas vezes.

Preservar integralmente as decisões D01, D02 e D03.

Não realizar estornos automáticos.

## D18 — Estimativa de duração dos materiais

**Aprovada pelo proprietário** · Registro em 29/12/2026 · RF20, RF21, RF22, RF23, RF24, RF36

- **Entidades** — X08, X16, X17, X18 no [dicionário](DICIONARIO-DADOS-V1.md).
- **Alternativas consideradas** — Média com teto, outro arredondamento ou outro método.
- **Escolha aprovada** — A — Utilizar a média dos intervalos válidos, arredondando para cima.
- **Justificativa** — Evitar antecipar o dia por truncamento.
- **Aceitação** — Dois intervalos de 20 e 23 dias projetam 22. Um intervalo é insuficiente.

**Regras complementares**

- Exigir pelo menos dois intervalos válidos e comparáveis.
- Utilizar a média aritmética dos intervalos considerados.
- Arredondar para o próximo dia inteiro quando houver fração.
- Diferenciar compras antecipadas de reposições efetivas.
- Não interpretar automaticamente compras antecipadas como término do material anterior.
- Considerar quantidades e unidades de medida.
- Não misturar unidades incompatíveis.
- Não combinar intervalos de quantidades diferentes sem um critério válido de comparabilidade.
- Desconsiderar intervalos inválidos ou incompletos.
- Recalcular estimativas após alterações relevantes.
- Diferenciar estimativas históricas de durações configuradas manualmente.
- Apresentar previsões como estimativas, nunca como confirmação de estoque disponível.

- Primeiro intervalo: 20 dias.
- Segundo intervalo: 24 dias.
- Terceiro intervalo: 19 dias.
- Média: 21 dias.

Caso a média seja de 21,3 dias, utilizar 22 dias para a previsão.

Na ausência de histórico suficiente, informar que ainda não existem dados para uma estimativa histórica confiável.

## D19 — Cortesias

**Aprovada pelo proprietário** · Fase 05 · RF 12, 16, 17

Identificar expressamente a cortesia. Conta como visita ao usar e respeita a cota sem receita ou valor atribuído. Quatro sessões iguais e uma cortesia por 16000 atribuem 4000 a cada paga e zero à cortesia.

## D20 — Referência zero

**Aprovada pelo proprietário** · Fase 05 · RF 02, 17

Só para cortesia expressa, fora dos pesos. Exigir preços positivos históricos nos serviços pagos. Rejeitar ausência, pacote pago só de cortesias e contrato totalmente gratuito até autorização deste último.

## D21 — Materiais gratuitos

**Aprovada pelo proprietário** · Fase 05 · RF 20–25

Preservar quantidade, unidade, data e histórico de brindes e descontos integrais. Custo zero sem entrada ou saída. Só frete ou outro custo pago gera despesa. Manter ciclos comparáveis.

## D22 — Acréscimos

**Aprovada pelo proprietário** · Fase 05 · RF 05, 21, 25

Distribuir frete e taxas associados proporcionalmente por D15. Preservar bruto, descontos, acréscimos e líquido por linha. Um débito quando houver pagamento.

## D23 — Ajustes simultâneos

**Aprovada pelo proprietário** · Fase 05 · RF 05, 21, 25

Descontar no máximo o subtotal elegível antes de acrescentar custos. Não descontar o frete. Conciliar 10000 − 1000 + 1500 = 10500.

## D24 — Mês curto

**Aprovada pelo proprietário** · Fase 05 · RF 06, 21

Se vencimento ajustado for igual ou anterior ao corte, recalcular no mês seguinte com o dia configurado. Preservar ciclo e correção manual. Corte 30 e vencimento 31 em fevereiro de 2027 produzem 28/02 e 31/03.

## Pendências após a aprovação documental

- **P01 · Antes de fixar o armazenamento na Fase 06**, avaliar campos e retenção que afetem a estrutura. Antes do lançamento na Fase 12, Validar fundamentos, prazos por finalidade, histórico, expurgo, anonimização, lixeira e dados pessoais em cópias antigas. Sem garantia de conformidade integral com a LGPD.
- **P02 · Fase 05.** As seis questões anteriores foram decididas por D19–D24. Respostas adicionais do proprietário na Fase 05 aprovam X17 com recebimentoId, compra, gratuidade, descontos e acréscimos separados e movimentoId nulo apenas no recebimento sem pagamento. Ratear acréscimo pelo líquido após desconto, depois pelo bruto se todo líquido zerar. Sem qualquer peso bruto exigir distribuição manual confirmada. Contratos inteiramente gratuitos ficam fora desta fase até nova aprovação.
- **P03 · Fase 06** para proteção local, limites e PIN, **07** para recuperação, parâmetros criptográficos e versões, **08** para avaliação D09, **09–11** para compatibilidade de navegadores, dispositivos reais e termos gratuitos.
- **P04 · Fase 06** para persistência, **07** para espaço, transferência, divergências, lembrete de backup e consulta isolada, **08** para relatórios somente leitura, horários e agrupamento de avisos, **09 e 11** para comportamento com aplicativo fechado e validação em aparelhos. Sem garantia de avisos em segundo plano ou bloqueio entre aparelhos independentes.
