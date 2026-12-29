# Lume — plano de desenvolvimento

Objetivo de custo adicional zero, com código no GitHub e dados financeiros exclusivamente nos dispositivos na versão PWA. Cada etapa depende da validação da anterior. A referência funcional está em [Regras da versão original](REFERENCIA-PRE-PWA.md).

| Fase | Etapa | Resultado esperado | Situação |
| --- | --- | --- | --- |
| 01 | Diagnóstico técnico | Identificar arquitetura, recursos, riscos e limitações | Concluída |
| 02 | Preservação da versão atual | Testes isolados, tag, branch, cópia SQLite verificada e documentação | Concluída com a branch `pwa-local` e a tag `v0.1-pre-pwa` verificadas no GitHub |
| 03 | Definição de novas funcionalidades | Exclusivamente levantar, planejar e definir as novas funcionalidades do Lume antes de projetar o banco de dados | Aguardando aprovação |
| 04 | Definição da estrutura dos dados | Especificar identificadores, datas, centavos, versões e formato JSON | Planejada |
| 05 | Migração e ampliação das regras financeiras | Incorporar regras aprovadas e comparar cálculos em JavaScript nativo com a versão Python | Planejada |
| 06 | Implementação do IndexedDB | Gravar, consultar e atualizar dados locais com segurança | Planejada |
| 07 | Backup, restauração e transferência entre dispositivos | Converter o SQLite, validar JSON completo e testar recuperação sem perda ou duplicação | Planejada |
| 08 | Migração e melhorias da interface | Preservar telas, formulários e filtros em HTML, CSS e JavaScript | Planejada |
| 09 | Transformação em PWA | Instalar, operar offline após o primeiro acesso e atualizar sem apagar dados | Planejada |
| 10 | Hospedagem gratuita | Validar Cloudflare Pages com HTTPS e somente arquivos públicos do aplicativo | Planejada |
| 11 | Testes completos | Conferir dispositivos, navegadores, períodos, preços, cartão, backups, falhas e atualizações | Planejada |
| 12 | Lançamento oficial | Conferir a migração final, preservar a recuperação e publicar com autorização | Planejada |

Antes de depender da nova versão, confira uma restauração em ambiente separado e compare registros e saldos. A transferência manual de JSON exige cuidado com dados diferentes em dois aparelhos. Não pressupõe sincronização automática.
