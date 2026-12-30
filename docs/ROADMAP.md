# Lume — plano de desenvolvimento

**Progresso oficial — 12 de 12 fases concluídas (100%).** 37 funcionalidades aprovadas, 24 decisões oficiais e 19 coleções implementadas.

**Fase 05 — Oficialmente concluída.**

**Fase 06 — Oficialmente concluída.**

**Fase 07 — Oficialmente concluída.**

**Fase 08 — Concluída com as três entregas aprovadas (100%). Pendências mantidas.**

Objetivo de custo adicional zero, com código no GitHub e dados financeiros exclusivamente nos dispositivos na versão PWA. Cada etapa depende da validação da anterior. A referência funcional está em [Regras da versão original](REFERENCIA-PRE-PWA.md).

| Fase | Etapa | Resultado esperado | Situação |
| --- | --- | --- | --- |
| 01 | Diagnóstico técnico | Identificar arquitetura, recursos, riscos e limitações | Concluída |
| 02 | Preservação da versão atual | Testes isolados, tag, branch, cópia SQLite verificada e documentação | Concluída com a branch `pwa-local` e a tag `v0.1-pre-pwa` verificadas no GitHub |
| 03 | Definição de novas funcionalidades | Exclusivamente levantar, planejar e definir as novas funcionalidades do Lume antes de projetar o banco de dados | 37 funcionalidades e [D01–D10](DECISOES-V1.md) aprovadas. Concluída após verificações documentais e confirmação do envio de `b6c40b2` à branch `pwa-local` no GitHub |
| 04 | Definição da estrutura dos dados | Especificar identificadores, datas, centavos, versões e formato JSON | Concluída em 29/12/2026 após aprovação, verificações documentais e confirmação dos 11 documentos no commit `23764ea` da branch `pwa-local` no GitHub |
| 05 | Migração e ampliação das regras financeiras | Incorporar regras aprovadas e comparar cálculos em JavaScript nativo com a versão Python | Oficialmente concluída |
| 06 | Implementação do IndexedDB | Gravar, consultar e atualizar dados locais com segurança | Oficialmente concluída |
| 07 | Backup, restauração e transferência entre dispositivos | Converter o SQLite, validar JSON completo e testar recuperação sem perda ou duplicação | Oficialmente concluída |
| 08 | Migração e melhorias da interface | Preservar telas, formulários e filtros em HTML, CSS e JavaScript | Concluída com pendências registradas |
| 09 | Transformação em PWA | Instalar, operar offline após o primeiro acesso e atualizar sem apagar dados | Concluída |
| 10 | Hospedagem gratuita | Validar Cloudflare Pages com HTTPS e somente arquivos públicos do aplicativo | Concluída |
| 11 | Testes completos | Conferir dispositivos, navegadores, períodos, preços, cartão, backups, falhas e atualizações | Concluída com ressalvas |
| 12 | Lançamento oficial | Conferir a migração final, preservar a recuperação e publicar com autorização | Concluída — Lume 1.0 |

Antes de depender da nova versão, confira uma restauração em ambiente separado e compare registros e saldos. A transferência manual de JSON exige cuidado com dados diferentes em dois aparelhos. Não pressupõe sincronização automática.

## Distribuição proposta dos 37 requisitos da versão 1.0

Os números remetem à [matriz](MATRIZ-FUNCIONALIDADES.md). Cada RF tem uma fase principal, complementada por entregas transversais.

| Fase | Cobertura | Trabalho previsto |
| --- | --- | --- |
| 03 | 01 a 37 | Preservar [requisitos aprovados](REQUISITOS-V1.md), [regras](REGRAS-DE-NEGOCIO-V1.md) e [planejamento da interface](PLANEJAMENTO-INTERFACE.md) |
| 04 | 01 a 37 | Estrutura e salvaguardas aprovadas |
| 05 | 02, 03, 04, 05, 06, 07, 17, 21, 23, 24 | Calcular com exemplos isolados antes da persistência |
| 06 | 14, 20, 32, 33, 37 | Persistir também os eventos da fase 05 e preferências dos demais módulos |
| 07 | 28, 29, 30, 35 | Validar recuperação e leitura isolada. Integrar filtros e relatórios do RF35 na fase 08 |
| 08 | 01, 08, 09, 10, 11, 12, 13, 15, 16, 18, 19, 22, 25, 31, 34, 36 | Integrar as seis áreas e os fluxos das fases 05 a 07 |
| 09 | 26, 27 | Preparar recursos locais e atualização segura |
| 10 | Apoio a 26 e 27 | HTTPS, origem estável e apenas arquivos públicos |
| 11 | CA01 a CA37 e requisitos não funcionais | Conferir paridade, privacidade e falhas |
| 12 | 01 a 37 | Recuperação ensaiada e lançamento autorizado |

Sugestão para a fase 08, sujeita à aprovação. Primeiro integrar caixa e cadastros, depois relatórios e consulta de cópias, por fim avisos e acessibilidade. Permanecem as 12 fases.

## Registro da Fase 04

Consultar [arquitetura e índices](ARQUITETURA-DADOS-V1.md), [campos e exemplos](DICIONARIO-DADOS-V1.md), [integridade e cenários](INTEGRIDADE-DADOS-V1.md), [conversão e versões](ESTRATEGIA-MIGRACAO-V1.md) e [backup](ESTRUTURA-BACKUP-V1.md). A [matriz](MATRIZ-FUNCIONALIDADES.md) liga as 37 funcionalidades à arquitetura aprovada. O proprietário aprovou as 19 coleções, os ajustes preventivos e D11–D18, totalizando 18 decisões. Ver [pendências por fase](DECISOES-V1.md) sobre retenção P01, exceções financeiras P02, proteção e compatibilidade P03 e operação P04. Esta documentação não autoriza a etapa seguinte.

Verificações documentais da Fase 04 conferiram 37 RF e 37 CA, 13 grupos RN, 18 decisões, 19 coleções com exemplos JSON, campos, tipos, índices, referências internas e 12 fases. Permanecem 21 operações críticas. Aos 25 cenários originais foram acrescentados 15, totalizando 40. Os exemplos de cálculo foram revisados sem testes de execução do produto.

## Fase 05 — Oficialmente concluída.

Os cinco blocos internos são 05.1 valores, datas e validações, 05.2 caixa, indicadores e cartões, 05.3 recorrências e rateios, 05.4 pacotes, devoluções e materiais e 05.5 integridade e qualidade. Ver [motor](MOTOR-FINANCEIRO-V1.md), [testes](TESTES-FASE-05.md) e [matriz](MATRIZ-FUNCIONALIDADES.md). D19 a D24 registradas, total de 24 decisões. O primeiro envio foi confirmado no GitHub em `33866c0`. Consulte a [validação final](VALIDACAO-FASE-05.md).

## Fase 06 — Oficialmente concluída

Implementação confirmada no GitHub em `c981acc`. Ver [acesso local e testes](ARQUITETURA-DADOS-V1.md#persistência-local-na-fase-06).

### Metodologia simplificada
Aplicativo local de uso individual. Adotar implementação simples, testes essenciais, documentação mínima e relatórios curtos.

Uma proprietária, um salão, 37 funcionalidades e 12 fases. Priorizar registros no iPhone 13 com Chrome e consultas e manutenção no notebook Windows com Opera GX. Avaliar Safari para instalação futura. Preservar confiabilidade financeira e proteção contra perda, com custo adicional zero. Preferir soluções simples, rápidas de manter, uso econômico de tokens, documentação curta e testes essenciais com dados fictícios. Sem meta percentual de cobertura, auditorias repetidas ou preparação para grandes volumes e múltiplos usuários. Executar a suíte existente uma vez no final e repetir os testes afetados por correções.

## Fase 07 — Oficialmente concluída

[Backup, consulta e restauração](ESTRUTURA-BACKUP-V1.md) e [conversor](ESTRATEGIA-MIGRACAO-V1.md) ensaiados com dados fictícios. Implementação confirmada no GitHub em `e3dd5e9`.

Pendências para uso real incluem validar a migração, definir a retenção de dados pessoais e testar o desempenho da criptografia e os limites iniciais de 16 MiB por backup e 25 mil registros no iPhone 13 com Chrome e no notebook Windows com Opera GX. A integração visual dos backups foi aprovada na Entrega 3.

## Fase 08 — Três entregas

1. 08.1 identidade e navegação, 08.2 Início e Lançamentos. Blocos concluídos e Entrega 1 aprovada.
2. 08.3 Clientes e pacotes e 08.4 Materiais concluídos. Entrega 2 aprovada e concluída.
3. Entrega 3 (08.5 Consultas e relatórios, 08.6 Configurações e segurança) aprovada e concluída com pendências registradas na [matriz](MATRIZ-FUNCIONALIDADES.md).

[Identidade Lume e Studio Heloisa Gama, paleta e navegação](PLANEJAMENTO-INTERFACE.md) com menu inferior no celular e lateral no notebook. Progresso ao encerrar a Fase 08 de 66,7% (8 de 12 fases).

## Fase 09 — PWA concluída

RF26, RF27 e aviso de atualização de RF36 implementados em `e518fe8`. Progresso ao encerrar a Fase 09 de 75% (9/12). Permanecem as demais pendências e a validação física no iPhone e Windows.

Consulte Configurações → Instalação e uso offline. Abra com internet até aparecer “Pronto para uso offline”. Ao receber aviso de atualização, salve o trabalho, feche todas as janelas do Lume e reabra. Mantenha backup separado.

Após mudanças nos recursos públicos, execute `python3 ferramentas/cache_pwa.py` para renovar o inventário de integridade. Ensaio isolado em Chromium com `python3 tests/pwa/verificar.py`.

## Fase 10 — Hospedagem gratuita concluída

Cloudflare Pages Free → conectar GitHub apenas a `BruboyZap/financeiro`. Produção automática em `pwa-local`, prévias de outras branches desativadas, framework None, comando de build vazio, saída `public` a partir da raiz. Sem dados privados no site. O IndexedDB é separado por origem e navegador. Antes de mudar de endereço, guardar uma cópia protegida.

Redirecionamento de /index.html para / validado em simulação local. O painel confirma produção em https://lume-financeiro.pages.dev/ com `pwa-local` no commit `19c62a1` e publicações automáticas ativas. A captura do usuário confirma carregamento e service worker ativo nesse navegador. O usuário confirmou a reabertura e a navegação sem internet no computador e no celular. A captura do Cloudflare Pages confirma prévias desativadas (`Preview branch: None`). Progresso ao encerrar a Fase 10 de 83,3% (10/12).

## Fase 11 — Testes completos encerrados com ressalvas

O usuário aprovou os 24 testes manuais (24/24). Progresso ao encerrar a Fase 11 de 91,7% (11/12 fases concluídas).

Permanecem as ressalvas sobre a geração de PDF no celular, a identificação dos arquivos de backup, as funcionalidades parciais registradas na [matriz](MATRIZ-FUNCIONALIDADES.md) e a definição da política de retenção de dados pessoais. Continua vedada a exclusão definitiva automática enquanto a política estiver pendente.

## Fase 12 — Lançamento oficial do Lume 1.0

O usuário confirmou a conclusão dos 18 requisitos de lançamento (18/18) e autorizou o lançamento oficial do [Lume 1.0](https://lume-financeiro.pages.dev/). O ciclo de desenvolvimento da versão 1.0 está encerrado com 12 de 12 fases concluídas (100%).

O iPhone é o dispositivo principal. A rotina diária consiste em exportar manualmente um backup criptografado, conferir o arquivo salvo e manter uma cópia fora do aparelho, com a senha guardada separadamente.

Permanecem registradas todas as ressalvas, limitações e melhorias futuras das fases anteriores e da [matriz de funcionalidades](MATRIZ-FUNCIONALIDADES.md).
