# Lume 1.0 — regras de negócio

[RF e cenários](MATRIZ-FUNCIONALIDADES.md) · [Decisões D01–D24](DECISOES-V1.md) · [Referência pré-PWA](REFERENCIA-PRE-PWA.md)

As decisões D01 a D24 foram aprovadas pelo proprietário. Métodos técnicos sugeridos e pendências P01 a P04 no registro de decisões permanecem sujeitos a validação. Exemplos fictícios.

## RN01 · Datas e caixa · RF01, RF05–08, RF10

**Aprovado.** BRL em centavos inteiros. Receitas positivas e saídas negativas na referência. Na apresentação, despesas são magnitudes positivas. Saldo do período = entradas realizadas menos despesas realizadas, com reversões assinadas contabilizadas uma vez e sem saldo anterior. Somar uma única vez cada efeito financeiro válido. Desconsiderar lixeira, previsões recorrentes não pagas e compras programadas antes do débito. Pagamentos de pacotes e outras receitas entram no caixa, utilizações pré-pagas não. Uma edição substitui o efeito anterior.

Usar calendário de São Paulo, datas exibidas em DD/MM/AAAA e limites inclusivos. Dia, segunda a domingo, mês, ano ou intervalo escolhido. Conservar seleção mensal inicial e datas de referência originais. Validar fevereiro, mudança de mês, ano e ordenação por data de efeito e identificador. Evitar converter uma data sem horário em instante que possa mudar de dia em outro fuso.

**D11 aprovada.** Separar previsão, realização e pagamento. Exigir confirmação manual única mesmo depois da data. Antecipação entra no dia recebido e não comprova serviço. Contar visitas só após realização. Permitir correção e cancelamento rastreáveis sem apagar pagamentos. Preservar legado identificado e revisar datas futuras ambíguas na conversão. Sem agenda. Manter RN03 e RN04.

## RN02 · Cadastros e valores · RF02–04, RF14, RF20

**Aprovado.** Manter os limites de entrada da referência nas operações equivalentes, inclusive valor digitado positivo, até dez dígitos inteiros, vírgula ou ponto e até duas casas. O preço do meio selecionado tem precedência sobre o padrão. Na ausência de ambos, exigir preenchimento manual. Aceitar ajuste manual. A sessão pré-paga é um evento de utilização sem nova cobrança. Não fabricar uma receita de valor zero.

Serviços, categorias, subcategorias e meios passam a ser personalizáveis. A subcategoria precisa corresponder à categoria. Desativar retira das novas escolhas mantendo vínculos, rótulos, preços pagos e filtros históricos. Preservar os catálogos originais e o acesso para reativar serviços. Um meio renomeado mantém seu comportamento financeiro.

## RN03 · Cartões · RF04, RF06, RF10, RF21

**Aprovado.** Para cada cartão registrar ID exclusivo, apelido, corte, vencimento, situação ativa ou inativa e regra individual de efeito, sem número completo, CVV ou credenciais. Selecionar o cartão na despesa correspondente e permitir consulta por cartão, ciclo e pendência. Recebimento no crédito de uma cliente segue como receita do atendimento avulso.

| Data | Uso |
| --- | --- |
| Compra | Quando a despesa foi contratada e o material foi adquirido |
| Fechamento | Último dia incluído no ciclo. Compra posterior vai ao próximo ciclo |
| Vencimento | Prazo de pagamento da fatura ao emissor |
| Efeito financeiro | Dia usado no saldo. Escolher por cartão entre compra, fechamento ou vencimento |

Corte 10 e vencimento 17, em modo de fechamento. Compra em 10/12 afeta 10/12. Compra em 11/12 afeta 10/01. A segunda fica pendente até 10/01, mesmo sem abrir o sistema nesse dia. Na próxima abertura, consultar a data calculada sem criar nova saída. Pagamento da fatura não gera outro débito. Ajustar corte inexistente ao último dia do mês. Alterar configurações não recalcula compras antigas. A lista geral de pendentes cobre os próximos ciclos independentemente do filtro rápido do caixa.

**D04 aprovada.** A compra pertence ao ciclo até o corte inclusive. Ajustar dias inexistentes ao último dia do mês, inclusive fevereiro bissexto. Com compra em 09/12, fechamento em 10/12 e vencimento em 05/01, descontar uma única vez em 09/12, 10/12 ou 05/01, conforme a regra. No modo vencimento a despesa continua pendente mesmo após o corte até a data de efeito. Preservar datas antigas, inclusive do cartão legado sem inventar vencimentos desconhecidos. A instituição pode processar em datas diferentes. Permitir corrigir manualmente com prévia, confirmação e histórico, recalculando os períodos afetados. Não armazenar número completo, CVV, senhas ou credenciais bancárias.

**D12 aprovada.** Vencimento configurado igual ao corte passa ao mês seguinte, inclusive na virada do ano. Ajustar o dia ao mês de destino. Preservar a previsão original e registrar correção pela fatura real.

## RN04 · Recorrência · RF07, RF36

**Aprovado.** A série guarda a previsão. Ao abrir ou retomar, localizar ocorrências próximas e atrasadas no intervalo ativo. A mesma série e competência originam uma única ocorrência mesmo em reabertura ou toque repetido. Editar individualmente preserva as demais. Confirmar uma vez vincula o pagamento real ao gasto. Se for crédito programado, aplicar RN03 sem segunda saída. Desativar preserva o histórico e interrompe novas previsões.

**D05 e D13 aprovadas.** Na anual de 29/02 usar 28/02 em ano comum e retomar 29/02 em ano bissexto sem trocar a competência. Frequências semanal, mensal e anual. No dia 31 usar o último dia disponível e retomar o dia original no mês seguinte. Alterar o valor de uma ocorrência não muda o modelo. Preservar ocorrências históricas ao editar a série. Exibir atrasadas ao desativar para decisão explícita. Recuperar uma ocorrência excluída pela lixeira, sem recriação automática.

## RN05 · Edição, cópia, lixeira e histórico · RF05, RF08, RF32–33

**Aprovado.** Validar referências antes de confirmar. Atualizar evento, vínculos, extrato, contagens, avisos e relatórios juntos ou manter o conjunto anterior. Atualizar um pagamento não altera sozinho a quantidade de sessões. A duplicação abre revisão, gera ID novo só na confirmação e não repete automaticamente quitação, uso de pacote ou reposição. Cancelar não grava. Evitar repetição por clique duplo.

A exclusão definitiva direta da versão antiga dá lugar à lixeira. Itens nela ficam fora dos cálculos e preservam vínculos para recuperação. Antes de restaurar, conferir existência dos pais e ausência de conflito ou duplicidade. Exigir confirmação para descarte definitivo e respeitar retenção.

**Integridade obrigatória.** Mostrar efeitos antes de agir. Mover gasto e todas as reposições vinculadas juntos. Corrigir utilização devolve uma sessão uma única vez e retira o atendimento incorreto dos totais. Impedir remoção isolada de pagamento de pacote consumido. Oferecer resolução pelo fluxo de cancelamento. Impedir restauração de uso se exceder a cota. Quando faltar referência, oferecer restaurar o conjunto válido ou cancelar. Nenhuma exclusão em cadeia silenciosa.

Registrar criação, edição, exclusão, recuperação, restauração de backup, configurações relevantes, usos e correções. Restringir a evento, data, identificação interna e efeito necessário. Evitar texto pessoal livre, PIN e senhas. O histórico local pode ser alterado por quem controla o aparelho e não oferece garantia de auditoria inviolável.

## RN06 · Identidade e clientes · RF14–16, RF19, RF37

**Aprovado.** Somente nome obrigatório para cadastrar. Código automático amigável como CLI-000001 e identidade interna independente. Homônimas têm códigos diferentes. Busca ignora acentos e caixa. Cadastro rápido requer confirmação. Não fundir por nome, telefone ou observação do legado. Na transferência, detectar conflitos de identidade e códigos antes da gravação. Consultar cadastro arquivado, restaurá-lo e conservar o histórico. Ficha deriva de visitas, recebimentos e contratos vinculados.

**D07 e D08 aprovadas.** Cadastro opcional para avulso, contabilizado normalmente mesmo sem cliente. Nenhuma entrada simples exige cadastro. Pacote exige cliente. Revisar duplicidades sem fundir por nome. Avisar sete dias antes do aniversário e no dia, sem mensagens automáticas. Para 29/02 usar 28/02 nos anos comuns e a data real nos bissextos. Preferências ajustáveis.

A janela padrão de recuperação na lixeira é de 30 dias, sujeita à retenção aplicável. Seu fim não autoriza expurgo de dados protegidos por obrigação legal. Prazos de retenção financeira, pessoal e do histórico de alterações são distintos e devem ser definidos antes do lançamento (P01).

## RN07 · Contratos e usos · RF17–18

**Aprovado.** Um modelo pode originar contratos personalizados. Cada contrato tem código próprio e preserva os termos contratados. Distinguir contratação, pagamento e atendimento. O recebimento antecipado gera uma única entrada na data do pagamento. Antes de consumir, validar titular, estado, validade, serviço compatível e cota. Registrar atendimento e uso juntos. Restantes = contratadas menos utilizações válidas. Não aceitar saldo negativo, inclusive em duas janelas simultâneas. Corrigir preserva a trilha da utilização.

Avisos de limite configurável, término e validade próxima podem ser marcados como visualizados. Renovação cria novo contrato preservando o anterior. Registrar nova receita apenas quando houver novo recebimento.

**D02 e D08 aprovadas.** Controlar cotas por serviço. Uma substituição exige alteração validada e confirmada. Avisar com uma sessão restante e sete dias antes do vencimento, com preferências configuráveis. Mostrar no mesmo cartão o saldo geral e contratadas, usadas e restantes por serviço. Se restar uma manicure e duas pedicures, exibir três no total, sinalizar a manicure no limite e manter as pedicures disponíveis. Quando um serviço acabar, distingui-lo do término do pacote inteiro. Atualizar o aviso existente ao corrigir usos e permitir marcar como visto.

**D03 aprovada.** Cancelar impede novos usos, preservando visitas e pagamento original. Sugerir devolução pela soma dos valores atribuídos às sessões não utilizadas, considerando devoluções anteriores para evitar excesso. Exigir confirmação separada para estorno ou devolução parcial ou total. Registrar o efeito financeiro uma vez, ligado ao pagamento e à data de devolução. Não impor multa, retenção, devolução automática ou perda de direitos. Respeitar a legislação. A validade é opcional. Após vencimento, bloquear uso até prorrogação manual registrada no histórico. Impedir arquivamento com pacote ativo até resolver os direitos pendentes.

## RN08 · Indicadores e pacotes entre meses · RF01, RF11–12, RF16–17

**Aprovado.** Contar atendimentos efetivamente realizados na data do serviço, incluindo utilizações, sem contar venda isolada como visita. Na ficha, restringir ao identificador da titular. Separar dinheiro recebido de valor associado ao trabalho. Na referência, cada entrada era um atendimento, com ticket igual a receita dividida pelas visitas e arredondamento de meio centavo para cima. A equivalência deixa de valer quando existem pacotes e outras receitas.

**D01 aprovada.** Ticket médio financeiro = soma de recebimentos comerciais de avulsos e pacotes dividida pela quantidade desses recebimentos, ambos pela data de pagamento. Excluir de ambas as médias receitas alheias a serviços. Um cancelamento sem recebimento não cria evento financeiro. Cancelar contrato pago não apaga a entrada. Apresentar estornos e devoluções confirmados separadamente, reduzindo o saldo na data da reversão sem contar novo recebimento ou desfazer visitas realizadas. Para o ticket bruto considerar os recebimentos originais válidos. D17 separa bruto, devoluções confirmadas e líquido por período. Deduzir cada devolução uma vez, fora das despesas operacionais. Valor médio por atendimento = soma dos valores atribuídos aos atendimentos realizados dividida pela quantidade deles, pela data de atendimento. Usar o mesmo critério na ficha individual. Mostrar zero quando o divisor for zero e indicar ausência de eventos. O total pago pela cliente deve distinguir recebido bruto e líquido de devoluções.

| Evento fictício | Entradas | Visitas | Valor atribuído | Ticket financeiro | Média por visita | Restantes |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Janeiro, compra e pagamento de quatro sessões | R$ 160 | 0 | R$ 0 | R$ 160 | R$ 0 | 4 |
| Fevereiro, três utilizações | R$ 0 | 3 | R$ 120 | R$ 0 | R$ 40 | 1 |
| Março, última utilização | R$ 0 | 1 | R$ 40 | R$ 0 | R$ 40 | 0 |
| Período completo | R$ 160 | 4 | R$ 160 | R$ 160 | R$ 40 | 0 |

**D02 aprovada.** Congelar os preços na contratação. Peso de cada serviço = preço de referência vezes quantidade. Distribuir o total proporcionalmente a esses pesos e às sessões, em centavos inteiros. Não recalcular com tarifas futuras. Exemplo com quatro manicures a R$ 30 e duas pedicures a R$ 40. Os pesos são 120 e 80. Num pacote vendido por R$ 180, atribuir R$ 108 às manicures e R$ 72 às pedicures, ou R$ 27 e R$ 36 por sessão, respectivamente. Os valores de desempenho jamais geram outra receita.

A soma final precisa coincidir exatamente com o contrato. Exemplo de R$ 100 em três sessões iguais admite R$ 33,34, R$ 33,33 e R$ 33,33. D14 e D15 exigem referência positiva dos serviços pagos e maiores restos com desempate pela ordem original de serviços e sessões. Sem referência válida, pedir revisão antes de confirmar.

## RN09 · Materiais · RF20–25

**Aprovado.** A mesma operação liga material, quantidade positiva, unidade, total, compra e meio à despesa. Compra inicial abre a referência. Término ou proximidade gera um marco de reposição. Antecipação registra custo e compra sem inferir término. Datas reais de início e término refinam a estimativa. No crédito, usar a compra para analisar preços e a data de efeito para o saldo. Exibir separadamente custo adquirido e gasto efetivado. Nenhum consumo unitário obrigatório.

**D06 aprovada.** Uma despesa pode conter vários materiais. Cada item tem quantidade, unidade, valor e classificação próprios. Distribuir descontos e acréscimos com reconciliação em centavos. Exemplo de R$ 30, R$ 45 e R$ 15 gera três registros e uma despesa de R$ 90. Com desconto de R$ 9, a distribuição D16 pelo valor bruto com resíduos conforme D15 é R$ 27, R$ 40,50 e R$ 13,50, total R$ 81. Bloquear divergências. Editar, excluir ou restaurar deve atualizar todos os itens, custos, intervalos, previsões e totais em conjunto. Exigir pelo menos dois intervalos válidos para estimativa histórica. Exibir duração manual em separado.

**D18 aprovada.** Usar média aritmética de pelo menos dois intervalos válidos, arredondando fração para cima. Comparar ciclos do mesmo material, quantidade e unidade equivalentes. Preferir fim menos início real, senão intervalo entre marcos válidos consecutivos, em dias de calendário. Não usar intervalos negativos, nulos, antecipações ou sobreposições ambíguas. Separar quantidades diferentes em amostras distintas até aprovar normalização. Comparar unidades convertíveis somente com conversão explícita. Sem dois intervalos válidos exibir “Histórico insuficiente” e, se houver, mostrar duração informada com rótulo separado.

Com ciclos comparáveis de 20 e 24 dias, média de 22, mínimo 20 e máximo 24. Próxima data sugerida = início do ciclo atual mais a média arredondada para cima em dias. Sem início, usar último marco identificado. Mostrar atraso como previsão a revisar, nunca como certeza de falta. Frequência pode ser exibida como ciclos por período. Preço unitário da compra = custo dividido pela quantidade. Custo unitário médio ponderado = soma dos custos dividida pela soma das quantidades compatíveis. Arredondar apenas a exibição. A projeção não confirma estoque disponível.

## RN10 · Consultas e relatórios · RF09–13, RF35

**Aprovado.** Pesquisar sem distinguir acento ou maiúscula. Combinar filtros, ordenar, limpar e mostrar quantidade e totais. Aplicar a mesma seleção à tabela, gráficos e exportações. Identificar a data usada. Uma compra filtrada pela compra pode estar pendente no caixa. Uma sessão filtrada pelo atendimento não gera recebimento. Diferenciar receita paga e desempenho atribuído por serviço. Evitar multiplicar um pagamento por juntar suas sessões. Apenas o filtro rápido do histórico original altera só a lista, sem ocultar outras áreas.

**Proposta.** Interseção entre campos, união de múltiplas opções do mesmo campo e extremos inclusivos para valor absoluto. Sinalizar data incompatível com o tipo de registro. Comparar períodos explicitamente selecionados com os mesmos critérios. Sem base anterior, mostrar diferença absoluta sem porcentagem indefinida. Relatórios PDF, XLSX e CSV contêm o recorte explicado no RF13, sem função de restauração.

## RN11 · Backup, consulta e transferência · RF26–30, RF35

**Aprovado.** Incluir todo o inventário da seção de backup dos [requisitos](REQUISITOS-V1.md), inclusive inativos, preferências, registros recuperáveis, vínculos, IDs, metadados e versão. Preservar situação das ocorrências, ciclos já calculados e correções. Não exportar credenciais, senha do arquivo ou PIN reutilizável. Recalcular indicadores.

1. Gerar cópia local consistente. Registrar revisão exportada e data de geração. Distinguir arquivo gerado de confirmação de que o usuário o guardou. Avisar se mudou desde então.
2. Para abrir, conferir tamanho, formato, versão e integridade. Quando protegida, pedir senha e autenticar antes de usar o conteúdo. Validar tipos, datas, centavos, limites, unicidade, vínculos, sessões e coerência de totais. Rejeitar arquivo incompatível ou truncado sem escrita. Um JSON simples não comprova autoria.
3. Mostrar resumo com data, origem, contagens, totais e divergências. Na consulta, manter ambiente isolado e somente leitura. Não substituir dados, disparar recorrências, alterar avisos ou gravar no original. Permitir filtros e relatórios. Encerrar descarta a sessão.
4. Para restaurar, sair da consulta e escolher operação separada. Exigir cópia preventiva do destino, comparar revisões e confirmar substituição. Validar espaço e impedir gravação concorrente. Aplicar tudo ou nada. Se falhar, preservar destino. Conferir totais e vínculos antes de concluir e registrar restauração. Repetir uma substituição não soma registros.
5. Para alternar aparelho editor, finalizar lançamentos, exportar a versão atual, transferir por meio privado, verificar no destino e passar a editar só ali. Repetir na volta. Diante de bases divergentes guardar ambas e interromper para conciliação. Relógio e nome do arquivo sozinhos não provam qual é mais recente. Sem sincronização ou mesclagem automática.

**D10 aprovada.** Recomendar arquivo protegido por padrão. Oferecer JSON simples somente com aviso. Lembrar a cada sete dias por padrão e permitir ajuste. Avaliar Web Crypto nas fases técnicas, sem criptografia caseira. Candidatos para avaliação incluem derivação reconhecida como PBKDF2 com sal aleatório e criptografia autenticada AES-GCM com vetor único por operação. Versionar parâmetros, avaliar desempenho e testar integridade. Nunca implementar primitivas próprias ou reduzir proteção silenciosamente. Senha perdida pode inviabilizar recuperação. Alertar que JSON simples é legível e exigir escolha consciente.

## RN12 · Proteção, privacidade e avisos · RF18–19, RF24, RF30–37

**Aprovado.** PIN sem texto puro, bloqueio após inatividade configurável e limitação de tentativas. Bloquear também ao retornar após prazo. PIN protege a interface, não garante cifragem do IndexedDB nem impede acesso privilegiado. Histórico local não é prova inviolável. Alertas são internos, sem garantia de entrega com aplicativo fechado.

**D10 aprovada.** PIN configurável com bloqueio inicial após cinco minutos de inatividade. Recuperação exige backup protegido válido, sem contorno da proteção e sem remoção ou substituição sem confirmação explícita. Especificar e validar o fluxo técnico posteriormente. Sugestão técnica de verificador de PIN com derivação padronizada, sal aleatório e espera progressiva. Esquecimento não libera acesso por atalho. Como alternativa a validar, restaurar cópia protegida conhecida em ambiente separado, conferir e definir novo PIN local. Sem recuperação válida, informar o risco de perda e preservar a base bloqueada. Não oferecer redefinição destrutiva automática.

**Privacidade e D07.** Informar finalidade, local de guarda e riscos antes de coletar. Responsável pelo salão deve definir base legal, prazos e obrigações aplicáveis, verificar identidade de quem solicita acesso, registrar atendimento mínimo e entregar apenas dados da titular por meio privado. Evitar informações sensíveis em observações. Arquivar é reversível. Para remoção efetiva, revisar contatos, notas, histórico, lixeira e vínculos indiretos. Manter apenas fatos financeiros exigidos e retirar identificadores quando permitido. Se houver possibilidade de reidentificação, tratar como dado pessoal. Revisar cópias antigas antes de restaurar, renovar backups após remoções e controlar seu descarte. Bloquear tela e aparelho, limitar acesso a exportações e avaliar incidentes e obrigações de comunicação. Essas medidas não comprovam conformidade integral com a LGPD.

**Avisos.** Reavaliar ao abrir, retomar e corrigir registros. Agrupar por entidade, evento e ciclo. Não repetir em cada acesso. Diferenciar visualização de resolução. Uma leitura não quita dívida nem consome sessão. Preferências por tipo e por material controlam antecedência quando aplicável.


## RN13 · Integridade transversal · RF01–37

- Validar antes da gravação e exigir gravação atômica nas operações vinculadas ou interromper antes de escrever. Se houver falha, conservar ou recuperar o conjunto completo. Nunca apresentar sucesso parcial.
- Conferir cliente, contrato, cotas por serviço, atendimento e eventual pagamento. Remover ou corrigir uso recompõe apenas a cota atingida. Recuperar exige disponibilidade e vínculo válido. Bloquear conflitos e direitos pendentes até resolução explícita.
- Conferir cartões e compras, séries e ocorrências, despesas e itens. Recuperar uma única vez e recalcular após cada alteração, sem dupla contagem. Manter itens na lixeira fora dos indicadores ativos.
- Renomear ou desativar serviço, categoria, subcategoria, meio ou cartão preserva nomes históricos e consulta de registros antigos. Alterar preços e modelos de pacotes ou recorrências não reescreve contratos, ocorrências, datas ou valores anteriores.
- D09 permite apenas avaliação futura de recursos gratuitos para PDF, XLSX, CSV e outros formatos, observadas as condições dos requisitos. Qualquer instalação exige autorização específica.

## Complemento da Fase 05

D19–20 excepcionam RN07–08 para cortesia expressa com referência zero e direito contado sem participação no rateio. D21–23 complementam RN09 para aquisição gratuita sem movimento e para desconto antes de acréscimos proporcionais. D24 estende RN03 ao empate causado por ajuste ao último dia do mês. Conferir [decisões](DECISOES-V1.md).
