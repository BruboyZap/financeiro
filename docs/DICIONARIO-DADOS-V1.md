# Lume 1.0 · Dicionário aprovado

Modelo aprovado na Fase 04 com ajustes D19–23 autorizados na Fase 05. Cada seção X corresponde a uma coleção independente do IndexedDB, chamada object store. Os exemplos JSON são fictícios e individuais. Não formam um arquivo importável. O item exemplifica uma despesa externa ao exemplo. IDs ilustrativos seguem um padrão legível apenas aqui.

## Convenções

Nomes em português sem acentos, campos em camelCase. Sufixos Id para referências, Cent para BRL em centavos e Em para instantes. Os oito campos comuns contam uma vez no primeiro nível de cada registro. Objetos e listas contam como um campo cada. Só referenciar IDs da mesma base. Chave primária id em todas as coleções, sem autoincremento. Ver índices e cardinalidades X01–X19 na [arquitetura](ARQUITETURA-DADOS-V1.md). Sem unicidade adicional salvo indicação expressa nas regras e índices.

| Tipo | Domínio e validação |
| --- | --- |
| U | UUID v4 textual canônico minúsculo. Rejeitar colisão |
| S | Texto Unicode aparado, sem controles perigosos, não vazio quando informado. Preservar acentos e texto legado literal sob tratamento seguro. Descrição e nota dos lançamentos atuais até 120 caracteres |
| B | Booleano verdadeiro ou falso |
| N, I | Inteiro seguro não negativo ou estritamente positivo, respectivamente |
| M, Z, V, A | Centavos positivos, não negativos, assinados não nulos ou assinados inclusive zero, respectivamente |
| Q | Decimal positivo em texto canônico com ponto opcional, sem expoente ou zeros fracionários finais. Escala máxima proposta de seis casas a validar. Comparar como razão exata |
| E | Texto dentre opções separadas por barra ou lista específica |
| [Tipo] | Lista ordenada de elementos daquele tipo, sem lacunas |
| D | Data civil válida AAAA-MM-DD, anos 0001–9999, calendário de São Paulo |
| T | Instante UTC em ISO 8601 com milissegundos e Z |

O símbolo ? indica opcional com padrão null. Os demais campos são obrigatórios. O sinal = indica padrão na criação. Sem padrão, exigir valor informado ou produzido pela operação. Serializar ausências como null. Condições da linha tornam obrigatórios alguns opcionais. Permitir ausência excepcional apenas conforme a [migração](ESTRATEGIA-MIGRACAO-V1.md). Rejeitar chaves desconhecidas na versão 1.

| Campo comum | Tipo e padrão | Finalidade |
| --- | --- | --- |
| id | U gerado | Identidade permanente |
| versao | I=1 | Formato do registro |
| rev | I=1 | Revisão, incrementar em alteração |
| criadoEm | T agora | Criação técnica local, inclusive na conversão |
| alteradoEm | T igual à criação | Última alteração, nunca anterior à criação |
| excluidoEm | T? | Instante de exclusão lógica |
| loteId | U? | Agrupa exclusão, preenchido se e somente se excluidoEm presente |
| origem | Origem? | Proveniência imutável de conversão |

## Objetos incorporados

Cada propriedade segue o mesmo padrão de obrigatoriedade. Só existem dentro do proprietário e acompanham sua revisão, proteção, retenção, exclusão e backup. Sem coleção ou índice independente. Verificar referências e unicidades na gravação e restauração.

| Tipo | Propriedades | Validação e dono |
| --- | --- | --- |
| Origem | fonteId U, tabela E caixa/servicos/cartao/sqlite_sequence, chave S, papel S | Fonte, chave antiga decimal e papel do destino, por exemplo visita ou receita. Única por coleção e combinação |
| Tarifa | meioId U, precoCent M | Um meio existente por tarifa, sem repetição no serviço |
| Classe | categoriaId U, nome S, subcategoriaId U?, subnome S? | Raiz e rótulo congelado. Se houver filho, conferir pai e nome histórico juntos. Usada por despesas, materiais, séries e ocorrências |
| Componente | servicoId U, quantidade I | Uma linha por serviço existente no modelo |
| Cota | servicoId U, nome S, precoCent Z, cortesia B=false, quantidade I, sessoes [Sessao] | Uma por serviço no contrato. Preço positivo salvo cortesia expressa de peso zero. Preço e nome congelados. Uma sessão por unidade contratada |
| Sessao | id U gerado, valorCent Z, canceladaEm T? | Direito individual com valor distribuído. ID único inclusive entre contratos. Só cancelar direito livre |
| Ciclo | nome S, regra E compra/fechamento/vencimento, diaCorte I?, diaVencimento I?, fechamento D?, vencimento D?, corrigido B=false | Regra e datas históricas. Dias 1–31 e datas obrigatórios em novas compras no crédito. Nulos apenas para legado desconhecido |
| Alvo | loja E nome de coleção, id U | Alvo de evento, sem segredos. Após descarte autorizado só referência técnica mínima se permitida |
| Mudanca | alvo Alvo, campo S, antes S?, depois S? | Campo permitido e representação canônica em texto de data, centavos, quantidade, estado, ID ou composição comercial minimizada. Nulo para valor inexistente. Proibir contato, nota, nome pessoal e segurança |

Tipos de aviso permitidos em avisos e silenciados conforme aplicabilidade incluem aniversario, pacote, validade, termino, material, conta, atraso, credito, backup, armazenamento e atualizacao. Alvos respectivos são cliente, contrato, material, ocorrência, movimento ou base conforme o evento. Ciclo identifica ano, limite por serviço, contrato, competência, revisão ou versão. Não silenciar erro que bloqueie gravação. Ações permitidas no histórico são criar, editar, excluir, recuperar, expurgar, anonimizar, restaurar, configurar, usar, corrigir, cancelar, devolver, renovar, prorrogar, confirmar e migrar.

## Proteção e ciclo de vida

Cada campo herda a classificação da coleção, com prevalência cumulativa das exceções. Preços, valores e datas financeiras são F. Nome da cliente, nascimento, contato, notas, descrições livres, nome normalizado e vínculos identificáveis são P. IDs, revisões e instantes são T e também P quando identificáveis. Segurança é S. Evitar texto pessoal desnecessário.

| Classe | Retenção e destino |
| --- | --- |
| T · técnica | Manter controles da base enquanto necessários e eventos pelo prazo específico P01 a definir. Minimizar referências após anonimização |
| O · operacional e C · configuração | Manter durante uso e enquanto houver vínculos necessários. Inativar catálogos referenciados |
| F · financeira | Preservar evidências pelo prazo financeiro aplicável a definir em P01 |
| P · pessoal | Somente enquanto houver finalidade e fundamento. Corrigir, exportar por titular, anonimizar ou eliminar quando permitido, inclusive dados derivados |
| S · segurança | Apenas no dispositivo enquanto necessários. Invalidar com segurança após troca de proteção |

Exportar as coleções portáteis, inclusive lixeira, ressalvadas exclusões expressas no [contrato de backup](ESTRUTURA-BACKUP-V1.md). Nenhum prazo fiscal é inferido da janela de 30 dias. Coleções sem lixeira mantêm excluidoEm e loteId nulos. Arquivamento e inativação são reversíveis sem retirar o histórico financeiro. Regras de remoção e restauração em [integridade](INTEGRIDADE-DADOS-V1.md).

## X01 · base · Identidade e versões · 16 campos

Controlar linhagem, revisões e numeração em uma única raiz. Classe T. Fixar o ID da base. Avançar contadores sob transação. Sem exclusão isolada, recuperar em conjunto. Portátil conforme contrato.

| Campo específico | Tipo e padrão | Uso e restrições |
| --- | --- | --- |
| bancoVersao | I=1 | número físico |
| revisao | N=0 | avanço por operação de domínio |
| marca | U | identidade da revisão |
| anterior | U? | marca precedente |
| proximaCliente | I=1 | próximo número livre |
| proximoPacote | I=1 | próximo número livre |
| sequenciaCaixa | S? | inteiro decimal legado |
| fonteId | U? | linhagem de conversão |

```json
{
  "id": "00000000-0000-4000-8000-000000000001",
  "versao": 1,
  "rev": 1,
  "criadoEm": "2026-03-01T15:00:00.000Z",
  "alteradoEm": "2026-03-01T15:00:00.000Z",
  "excluidoEm": null,
  "loteId": null,
  "origem": null,
  "bancoVersao": 1,
  "revisao": 12,
  "marca": "00000000-0000-4000-8000-000000000040",
  "anterior": "00000000-0000-4000-8000-000000000039",
  "proximaCliente": 3,
  "proximoPacote": 2,
  "sequenciaCaixa": null,
  "fonteId": null
}
```

## X02 · local · Proteção do aparelho · 17 campos

Isolar segredos e recibos de exportação do conteúdo portátil. Classe S. Um registro fixo por instalação. Atualizar após autenticação ou exportação. Sem lixeira, conservar no destino e reconfigurar por fluxo protegido. Fora do backup.

| Campo específico | Tipo e padrão | Uso e restrições |
| --- | --- | --- |
| perfil | S=dispositivo | constante única |
| verificador | S? | representação protegida versionada, nunca PIN |
| falhas | N=0 | tentativas |
| bloqueioAte | T? | limite |
| ultimaAtividade | T? | interação |
| ultimaCopia | T? | geração local concluída |
| marcaExportada | U? | revisão exportada |
| baseExportada | U? | base exportada |
| geracao | U | identificador da instalação lógica renovado ao restaurar |

```json
{
  "id": "00000000-0000-4000-8000-000000000002",
  "versao": 1,
  "rev": 1,
  "criadoEm": "2026-03-01T15:00:00.000Z",
  "alteradoEm": "2026-03-01T15:00:00.000Z",
  "excluidoEm": null,
  "loteId": null,
  "origem": null,
  "perfil": "dispositivo",
  "verificador": null,
  "falhas": 0,
  "bloqueioAte": null,
  "ultimaAtividade": null,
  "ultimaCopia": null,
  "marcaExportada": null,
  "baseExportada": null,
  "geracao": "00000000-0000-4000-8000-000000000041"
}
```

## X03 · preferencias · Salão e preferências · 20 campos

Concentrar escolhas de uma base. Classe C. Um registro por base. Editar só opções válidas. Repor padrões mediante confirmação, sem excluir. Portátil conforme contrato.

| Campo específico | Tipo e padrão | Uso e restrições |
| --- | --- | --- |
| baseId | U | referência base única |
| salao | S? | nome público para relatórios |
| tema | E=auto | claro/escuro/auto |
| inatividadeMin | I=5 | bloqueio |
| backupDias | I=7 | intervalo |
| aniversarioDias | N=7 | antecedência |
| diaBissexto | E=28-02 | 28-02/01-03 em ano comum |
| validadeDias | N=7 | antecedência |
| limiteSessoes | N=1 | saldo de aviso |
| contasDias | N? | antecedência de recorrência |
| materiaisDias | N? | antecedência geral |
| silenciados | [E]=[] | tipos opcionais sem repetição |

```json
{
  "id": "00000000-0000-4000-8000-000000000003",
  "versao": 1,
  "rev": 1,
  "criadoEm": "2026-03-01T15:00:00.000Z",
  "alteradoEm": "2026-03-01T15:00:00.000Z",
  "excluidoEm": null,
  "loteId": null,
  "origem": null,
  "baseId": "00000000-0000-4000-8000-000000000001",
  "salao": "Salão Exemplo",
  "tema": "auto",
  "inatividadeMin": 5,
  "backupDias": 7,
  "aniversarioDias": 7,
  "diaBissexto": "28-02",
  "validadeDias": 7,
  "limiteSessoes": 1,
  "contasDias": null,
  "materiaisDias": null,
  "silenciados": []
}
```

## X04 · servicos · Serviços e tarifas · 12 campos

Sugerir preço vigente. Classe O. Nome único segundo NOCASE legado. Editar tarifas futuras, desativar e reativar sem reescrever vendas. Portátil conforme contrato.

| Campo específico | Tipo e padrão | Uso e restrições |
| --- | --- | --- |
| nome | S | até 60 |
| ativo | B=true | disponível |
| baseCent | M? | preço padrão |
| tarifas | [Tarifa]=[] | uma por meio |

```json
{
  "id": "00000000-0000-4000-8000-000000000004",
  "versao": 1,
  "rev": 1,
  "criadoEm": "2026-03-01T15:00:00.000Z",
  "alteradoEm": "2026-03-01T15:00:00.000Z",
  "excluidoEm": null,
  "loteId": null,
  "origem": null,
  "nome": "Manicure",
  "ativo": true,
  "baseCent": 3000,
  "tarifas": [
    {
      "meioId": "00000000-0000-4000-8000-000000000006",
      "precoCent": 3000
    }
  ]
}
```

## X05 · categorias · Categorias e subcategorias · 11 campos

Agrupar saídas em dois níveis. Classe O. Nome único por pai. Não aninhar além de dois níveis. Inativar impede novos usos inclusive dos filhos. Reativar pai antes do filho. Portátil conforme contrato.

| Campo específico | Tipo e padrão | Uso e restrições |
| --- | --- | --- |
| nome | S | rótulo |
| paiId | U? | categoria raiz ou ausente na raiz |
| ativa | B=true | disponível |

```json
{
  "id": "00000000-0000-4000-8000-000000000005",
  "versao": 1,
  "rev": 1,
  "criadoEm": "2026-03-01T15:00:00.000Z",
  "alteradoEm": "2026-03-01T15:00:00.000Z",
  "excluidoEm": null,
  "loteId": null,
  "origem": null,
  "nome": "Materiais",
  "paiId": null,
  "ativa": true
}
```

## X06 · meios · Formas de pagamento · 11 campos

Preservar comportamento ao renomear. Classe O. Nome único. Desativar e reativar sem alterar eventos nem tarifas antigas. Portátil conforme contrato.

| Campo específico | Tipo e padrão | Uso e restrições |
| --- | --- | --- |
| nome | S | rótulo |
| tipo | E | comum/credito |
| ativo | B=true | disponível |

```json
{
  "id": "00000000-0000-4000-8000-000000000006",
  "versao": 1,
  "rev": 1,
  "criadoEm": "2026-03-01T15:00:00.000Z",
  "alteradoEm": "2026-03-01T15:00:00.000Z",
  "excluidoEm": null,
  "loteId": null,
  "origem": null,
  "nome": "Pix",
  "tipo": "comum",
  "ativo": true
}
```

## X07 · cartoes · Cartões · 13 campos

Definir datas de novas compras. Classe F. Editar para o futuro, desativar e reativar. Só reativar com dias conhecidos. Nunca pedir dados bancários. Portátil conforme contrato.

| Campo específico | Tipo e padrão | Uso e restrições |
| --- | --- | --- |
| nome | S | apelido |
| diaCorte | I? | 1 a 31 |
| diaVencimento | I? | 1 a 31 |
| regra | E | compra/fechamento/vencimento |
| ativo | B=true | disponível |

```json
{
  "id": "00000000-0000-4000-8000-000000000007",
  "versao": 1,
  "rev": 1,
  "criadoEm": "2026-03-01T15:00:00.000Z",
  "alteradoEm": "2026-03-01T15:00:00.000Z",
  "excluidoEm": null,
  "loteId": null,
  "origem": null,
  "nome": "Cartão A",
  "diaCorte": 10,
  "diaVencimento": 17,
  "regra": "fechamento",
  "ativo": true
}
```

## X08 · unidades · Unidades de medida · 11 campos

Manter quantidades comparáveis. Classe O. Sigla única. Alteração de significado exige nova unidade. Inativar e reativar preservando a anterior. Portátil conforme contrato.

| Campo específico | Tipo e padrão | Uso e restrições |
| --- | --- | --- |
| sigla | S | símbolo |
| nome | S | descrição |
| ativa | B=true | disponível |

```json
{
  "id": "00000000-0000-4000-8000-000000000008",
  "versao": 1,
  "rev": 1,
  "criadoEm": "2026-03-01T15:00:00.000Z",
  "alteradoEm": "2026-03-01T15:00:00.000Z",
  "excluidoEm": null,
  "loteId": null,
  "origem": null,
  "sigla": "un",
  "nome": "Unidade",
  "ativa": true
}
```

## X09 · clientes · Clientes · 15 campos

Distinguir titulares inclusive homônimas. Classe P. Código único imutável. Corrigir dados, arquivar sem direitos pendentes e reativar. Anonimização legal não é reversível. Portátil conforme contrato.

| Campo específico | Tipo e padrão | Uso e restrições |
| --- | --- | --- |
| codigo | S | CLI- seguido de seis ou mais dígitos |
| nome | S | obrigatório salvo anonimização |
| nomeBusca | S | derivado normalizado |
| nascimento | D? | aniversário |
| contato | S? | telefone ou WhatsApp |
| nota | S? | observação |
| estado | E=ativa | ativa/arquivada/anonimizada |

```json
{
  "id": "00000000-0000-4000-8000-000000000009",
  "versao": 1,
  "rev": 1,
  "criadoEm": "2026-03-01T15:00:00.000Z",
  "alteradoEm": "2026-03-01T15:00:00.000Z",
  "excluidoEm": null,
  "loteId": null,
  "origem": null,
  "codigo": "CLI-000001",
  "nome": "Cliente Exemplo",
  "nomeBusca": "cliente exemplo",
  "nascimento": null,
  "contato": null,
  "nota": null,
  "estado": "ativa"
}
```

## X10 · modelos · Modelos de pacote · 12 campos

Reutilizar composição sem mudar vendas. Classe O. Editar versão corrente, inativar e reativar. Contratos independem de alterações. Portátil conforme contrato.

| Campo específico | Tipo e padrão | Uso e restrições |
| --- | --- | --- |
| nome | S | descrição |
| ativo | B=true | seleção |
| componentes | [Componente] | ao menos um por modelo |
| totalCent | M? | sugestão |

```json
{
  "id": "00000000-0000-4000-8000-000000000010",
  "versao": 1,
  "rev": 1,
  "criadoEm": "2026-03-01T15:00:00.000Z",
  "alteradoEm": "2026-03-01T15:00:00.000Z",
  "excluidoEm": null,
  "loteId": null,
  "origem": null,
  "nome": "Dupla",
  "ativo": true,
  "componentes": [
    {
      "servicoId": "00000000-0000-4000-8000-000000000004",
      "quantidade": 2
    }
  ],
  "totalCent": 6000
}
```

## X11 · contratos · Pacotes contratados · 19 campos

Preservar direitos e histórico de renovação. Classe F. Código único. Validar mudanças e manter versões anteriores. Cancelar sem apagar. Recuperação depende dos usos e devoluções. Portátil conforme contrato.

| Campo específico | Tipo e padrão | Uso e restrições |
| --- | --- | --- |
| codigo | S | PAC- e seis ou mais dígitos |
| clienteId | U | titular |
| modeloId | U? | modelo usado |
| anteriorId | U? | renovação sem ciclos |
| nome | S | nome congelado |
| contratacao | D | assinatura |
| validade | D? | a partir da assinatura |
| totalCent | M | pactuado |
| cotas | [Cota] | pelo menos uma |
| canceladoEm | T? | cancelamento |
| nota | S? | observação |

```json
{
  "id": "00000000-0000-4000-8000-000000000011",
  "versao": 1,
  "rev": 1,
  "criadoEm": "2026-03-01T15:00:00.000Z",
  "alteradoEm": "2026-03-01T15:00:00.000Z",
  "excluidoEm": null,
  "loteId": null,
  "origem": null,
  "codigo": "PAC-000001",
  "clienteId": "00000000-0000-4000-8000-000000000009",
  "modeloId": "00000000-0000-4000-8000-000000000010",
  "anteriorId": null,
  "nome": "Dupla",
  "contratacao": "2026-01-01",
  "validade": null,
  "totalCent": 6000,
  "cotas": [
    {
      "servicoId": "00000000-0000-4000-8000-000000000004",
      "nome": "Manicure",
      "precoCent": 3000,
      "quantidade": 2,
      "cortesia": false,
      "sessoes": [
        {
          "id": "00000000-0000-4000-8000-000000000042",
          "valorCent": 3000,
          "canceladaEm": null
        },
        {
          "id": "00000000-0000-4000-8000-000000000043",
          "valorCent": 3000,
          "canceladaEm": null
        }
      ]
    }
  ],
  "canceladoEm": null,
  "nota": null
}
```

## X12 · atendimentos · Visitas e utilizações · 18 campos

Uma visita por procedimento registrado, com ou sem consumo. Classe P. Corrigir ou mover com o pagamento avulso ou liberar a sessão. Recuperar se a cota estiver livre. Portátil conforme contrato.

| Campo específico | Tipo e padrão | Uso e restrições |
| --- | --- | --- |
| clienteId | U? | obrigatório em pacote |
| servicoId | U? | salvo legado sem correspondência |
| nomeServico | S | rótulo histórico |
| dataPrevista | D? | D11, obrigatória para avulso previsto, conservar após realização |
| situacao | E | previsto/realizado/cancelado/legado. Em pacote exigir realizado |
| dataAtendimento | D? | data efetiva obrigatória em realizado, nula em previsto ou cancelado, referência original em legado |
| contratoId | U? | pacote |
| sessaoId | U? | direito consumido |
| atribuidoCent | Z | valor atribuído, só compõe desempenho após realização |
| nota | S? | observação |

```json
{
  "id": "00000000-0000-4000-8000-000000000012",
  "versao": 1,
  "rev": 1,
  "criadoEm": "2026-03-01T15:00:00.000Z",
  "alteradoEm": "2026-03-01T15:00:00.000Z",
  "excluidoEm": null,
  "loteId": null,
  "origem": null,
  "clienteId": "00000000-0000-4000-8000-000000000009",
  "servicoId": "00000000-0000-4000-8000-000000000004",
  "nomeServico": "Manicure",
  "dataPrevista": null,
  "situacao": "realizado",
  "dataAtendimento": "2026-02-01",
  "contratoId": "00000000-0000-4000-8000-000000000011",
  "sessaoId": "00000000-0000-4000-8000-000000000042",
  "atribuidoCent": 3000,
  "nota": null
}
```

## X13 · movimentos · Caixa · 27 campos

Única fonte de entradas, saídas, compras e reversões. Classe F. Corrigir com vínculos e registrar diferenças. Lixeira por conjunto. Restaurar sem repetir venda, quitação ou reversão. Portátil conforme contrato.

| Campo específico | Tipo e padrão | Uso e restrições |
| --- | --- | --- |
| tipo | E | avulso/pacote/outra/despesa/estorno/devolucao |
| valorCent | V | assinado |
| estado | E | confirmado/previsto/cancelado/legado |
| recebimentoPrevisto | D? | previsão financeira do avulso, se informada. Preservar na confirmação |
| efeito | D? | obrigatório em confirmado ou legado, ausente em previsão ou cancelamento sem receita |
| pagamento | D? | obrigatório para novo recebimento confirmado, nulo para previsão |
| compra | D? | aquisição |
| meioId | U | forma |
| nomeMeio | S | rótulo original |
| descricao | S? | exigida em gasto |
| nota | S? | observação |
| classe | Classe? | exigida para despesa |
| cartaoId | U? | crédito do salão |
| ciclo | Ciclo? | se cartão |
| atendimentoId | U? | só avulso |
| contratoId | U? | só receita de pacote |
| ocorrenciaId | U? | só quitação |
| originalId | U? | obrigatório em reversão |
| ajusteCent | A=0 | ajuste total de compra |

```json
{
  "id": "00000000-0000-4000-8000-000000000013",
  "versao": 1,
  "rev": 1,
  "criadoEm": "2026-03-01T15:00:00.000Z",
  "alteradoEm": "2026-03-01T15:00:00.000Z",
  "excluidoEm": null,
  "loteId": null,
  "origem": null,
  "tipo": "pacote",
  "valorCent": 6000,
  "estado": "confirmado",
  "recebimentoPrevisto": null,
  "efeito": "2026-01-01",
  "pagamento": "2026-01-01",
  "compra": null,
  "meioId": "00000000-0000-4000-8000-000000000006",
  "nomeMeio": "Pix",
  "descricao": null,
  "nota": null,
  "classe": null,
  "cartaoId": null,
  "ciclo": null,
  "atendimentoId": null,
  "contratoId": "00000000-0000-4000-8000-000000000011",
  "ocorrenciaId": null,
  "originalId": null,
  "ajusteCent": 0
}
```

## X14 · series · Modelos de despesas recorrentes · 17 campos

Programar previsões. Classe F. Editar só projeções ainda não geradas. Desativar e reativar mantendo histórico e competência original. Portátil conforme contrato.

| Campo específico | Tipo e padrão | Uso e restrições |
| --- | --- | --- |
| nome | S | descrição |
| classe | Classe | classificação |
| previstoCent | M | custo |
| meioId | U | previsto |
| cartaoId | U? | se crédito |
| frequencia | E | semanal/mensal/anual |
| inicio | D | âncora original |
| fim | D? | inclusivo a partir do início |
| ativa | B=true | geração |

```json
{
  "id": "00000000-0000-4000-8000-000000000014",
  "versao": 1,
  "rev": 1,
  "criadoEm": "2026-03-01T15:00:00.000Z",
  "alteradoEm": "2026-03-01T15:00:00.000Z",
  "excluidoEm": null,
  "loteId": null,
  "origem": null,
  "nome": "Kit mensal",
  "classe": {
    "categoriaId": "00000000-0000-4000-8000-000000000005",
    "nome": "Materiais",
    "subcategoriaId": null,
    "subnome": null
  },
  "previstoCent": 5000,
  "meioId": "00000000-0000-4000-8000-000000000006",
  "cartaoId": null,
  "frequencia": "mensal",
  "inicio": "2026-01-31",
  "fim": null,
  "ativa": true
}
```

## X15 · ocorrencias · Contas previstas · 18 campos

Congelar cada competência antes de confirmar. Classe F. Par série e competência único. Editar previsão individual, excluir e recuperar com eventual gasto. Portátil conforme contrato.

| Campo específico | Tipo e padrão | Uso e restrições |
| --- | --- | --- |
| serieId | U | origem |
| competencia | S | identidade temporal original |
| vencimento | D | dia ajustável |
| nome | S | cópia |
| classe | Classe | cópia |
| previstoCent | M | previsão |
| meioId | U | previsto |
| nomeMeio | S | cópia |
| cartaoId | U? | referência |
| nomeCartao | S? | cópia |

```json
{
  "id": "00000000-0000-4000-8000-000000000015",
  "versao": 1,
  "rev": 1,
  "criadoEm": "2026-03-01T15:00:00.000Z",
  "alteradoEm": "2026-03-01T15:00:00.000Z",
  "excluidoEm": null,
  "loteId": null,
  "origem": null,
  "serieId": "00000000-0000-4000-8000-000000000014",
  "competencia": "M-2026-02",
  "vencimento": "2026-02-28",
  "nome": "Kit mensal",
  "classe": {
    "categoriaId": "00000000-0000-4000-8000-000000000005",
    "nome": "Materiais",
    "subcategoriaId": null,
    "subnome": null
  },
  "previstoCent": 5000,
  "meioId": "00000000-0000-4000-8000-000000000006",
  "nomeMeio": "Pix",
  "cartaoId": null,
  "nomeCartao": null
}
```

## X16 · materiais · Materiais · 16 campos

Gerir insumos e preferências individuais. Classe O. Inativar e reativar preservando itens. Editar unidade sem converter histórico. Portátil conforme contrato.

| Campo específico | Tipo e padrão | Uso e restrições |
| --- | --- | --- |
| nome | S | descrição |
| classe | Classe | classificação |
| unidadeId | U | padrão |
| ativo | B=true | seleção |
| duracaoDias | I? | informação manual |
| avisoDias | N? | antecedência individual |
| avisar | B=true | habilitado |
| nota | S? | descrição adicional |

```json
{
  "id": "00000000-0000-4000-8000-000000000016",
  "versao": 1,
  "rev": 1,
  "criadoEm": "2026-03-01T15:00:00.000Z",
  "alteradoEm": "2026-03-01T15:00:00.000Z",
  "excluidoEm": null,
  "loteId": null,
  "origem": null,
  "nome": "Luvas",
  "classe": {
    "categoriaId": "00000000-0000-4000-8000-000000000005",
    "nome": "Materiais",
    "subcategoriaId": null,
    "subnome": null
  },
  "unidadeId": "00000000-0000-4000-8000-000000000008",
  "ativo": true,
  "duracaoDias": null,
  "avisoDias": null,
  "avisar": true,
  "nota": null
}
```

## X17 · itens · Itens de compra e reposições · 26 campos

Detalhar uma despesa sem outro débito. Classe F. Editar, excluir e recuperar conciliando todas as linhas do movimento. Portátil conforme contrato.

| Campo específico | Tipo e padrão | Uso e restrições |
| --- | --- | --- |
| ordem | I | posição original única na compra, conservar nos ajustes D16 |
| movimentoId | U? | gasto obrigatório se houve pagamento e ausente caso contrário |
| recebimentoId | U | agrupa a aquisição inclusive gratuita |
| compra | D | data da aquisição |
| gratuito | B | linha recebida gratuitamente ou integralmente descontada antes do frete |
| descontoCent | Z=0 | desconto da linha |
| acrescimoCent | Z=0 | custo adicional da linha |
| materialId | U | insumo |
| nomeMaterial | S | cópia |
| unidadeId | U | medida |
| sigla | S | cópia |
| quantidade | Q | comprada |
| brutoCent | Z | zero só para brinde expresso |
| ajusteCent | A=0 | parcela assinada |
| tipo | E | inicial/termino/antecipada |
| inicioUso | D? | início real |
| fimUso | D? | fim real |
| nota | S? | observação |

```json
{
  "id": "00000000-0000-4000-8000-000000000017",
  "versao": 1,
  "rev": 1,
  "criadoEm": "2026-03-01T15:00:00.000Z",
  "alteradoEm": "2026-03-01T15:00:00.000Z",
  "excluidoEm": null,
  "loteId": null,
  "origem": null,
  "ordem": 1,
  "recebimentoId": "00000000-0000-4000-8000-000000000045",
  "compra": "2026-01-10",
  "gratuito": false,
  "descontoCent": 0,
  "acrescimoCent": 0,
  "movimentoId": "00000000-0000-4000-8000-000000000044",
  "materialId": "00000000-0000-4000-8000-000000000016",
  "nomeMaterial": "Luvas",
  "unidadeId": "00000000-0000-4000-8000-000000000008",
  "sigla": "un",
  "quantidade": "2",
  "brutoCent": 3000,
  "ajusteCent": 0,
  "tipo": "inicial",
  "inicioUso": "2026-01-10",
  "fimUso": null,
  "nota": null
}
```

## X18 · avisos · Estados de avisos · 13 campos

Persistir leitura sem duplicar texto pessoal. Classe O. Um por evento e ciclo. Atualizar ao rever, resolver ao perder condição e recomputar na recuperação. Portátil conforme contrato.

| Campo específico | Tipo e padrão | Uso e restrições |
| --- | --- | --- |
| tipo | E | tipo de aviso |
| alvoId | U | referência contextual |
| ciclo | S | competência estável |
| vistoEm | T? | leitura |
| resolvidoEm | T? | resolução |

```json
{
  "id": "00000000-0000-4000-8000-000000000018",
  "versao": 1,
  "rev": 1,
  "criadoEm": "2026-03-01T15:00:00.000Z",
  "alteradoEm": "2026-03-01T15:00:00.000Z",
  "excluidoEm": null,
  "loteId": null,
  "origem": null,
  "tipo": "pacote",
  "alvoId": "00000000-0000-4000-8000-000000000011",
  "ciclo": "limite-1",
  "vistoEm": null,
  "resolvidoEm": null
}
```

## X19 · historico · Histórico mínimo · 12 campos

Registrar ações e deduplicar comandos. Classe T. Um por operação, id igual ao UUID do comando. Acrescentar compensações, sem edição comum ou lixeira. Recuperar por cópia. Portátil conforme contrato.

| Campo específico | Tipo e padrão | Uso e restrições |
| --- | --- | --- |
| acao | E | ação registrada |
| alvos | [Alvo] | referências afetadas |
| mudancas | [Mudanca]=[] | valores permitidos |
| marca | U | revisão resultante |

```json
{
  "id": "00000000-0000-4000-8000-000000000019",
  "versao": 1,
  "rev": 1,
  "criadoEm": "2026-03-01T15:00:00.000Z",
  "alteradoEm": "2026-03-01T15:00:00.000Z",
  "excluidoEm": null,
  "loteId": null,
  "origem": null,
  "acao": "usar",
  "alvos": [
    {
      "loja": "atendimentos",
      "id": "00000000-0000-4000-8000-000000000012"
    }
  ],
  "mudancas": [],
  "marca": "00000000-0000-4000-8000-000000000040"
}
```

## Condições adicionais D11–D18

X12 e X13 têm estados independentes. Uma única linha financeira por avulso passa de prevista para confirmada ou cancelada. Previsão representa valor esperado positivo sem efeito. Confirmar registra pagamento e efeito reais iguais, sem alterar execução. Cancelar visita paga conserva receita e exige tratamento separado de eventual devolução. Preservar datas previstas, alterações em X19 e situação histórica do legado.

X07 e X13 conservam ambos os dias do ciclo. X14.inicio ancora o dia original e X15.vencimento guarda a data calculada ou corrigida com histórico. X11.cotas mantém ordem original, referências positivas dos serviços pagos, cortesias explícitas, quantidades e valores atribuídos imutáveis no reajuste. X13.originalId liga a devolução ao pagamento. X17.brutoCent e ajusteCent preservam custo líquido por soma. Usar a ordem original das linhas registrada em X17.ordem, inclusive na edição, sem depender da ordem de consulta. X16.duracaoDias é manual. Recalcular a estimativa de X17 sem armazená-la.
