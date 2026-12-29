# Lume 1.0 — decisões oficiais da Fase 03

O proprietário aprovou as 37 funcionalidades e as dez decisões abaixo. Cada decisão complementa os [requisitos](REQUISITOS-V1.md). Os números RF apontam para a [matriz](MATRIZ-FUNCIONALIDADES.md) e os cenários complementam os critérios CA de mesmo número. A aprovação é de escopo. Os testes do produto ainda serão realizados. Todos os exemplos são fictícios.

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

## Pendências separadas das decisões aprovadas

- **P01 · Antes do lançamento.** Definir com orientação adequada os fundamentos e prazos de guarda financeira, de dados pessoais e do histórico de alterações, inclusive cópias externas, além do procedimento após a janela da lixeira. Não presumir conformidade integral com a LGPD.
- **P02 · Antes da implementação financeira.** Validar apresentação de devoluções nas médias entre períodos, regra para lançamentos avulsos futuros, vencimento coincidente com corte, recorrência anual em 29/02, rateio sem preços de referência válidos, distribuição de ajustes e desempate de centavos. Os exemplos de método nas [regras](REGRAS-DE-NEGOCIO-V1.md) não fixam essas escolhas.
- **P03 · Validação técnica posterior.** Especificar e testar proteção e recuperação de PIN, parâmetros criptográficos, compatibilidade de versões e limites locais. Avaliar bibliotecas conforme D09 sem autorização implícita de instalação. Verificar termos gratuitos de hospedagem antes de publicar.
- **P04 · Operação.** Validar horários de avisos, tratamento de alertas simultâneos por serviço, espaço necessário para cópias e procedimento de conciliação manual em caso de divergência entre dispositivos. Nenhuma sincronização automática foi aprovada.
