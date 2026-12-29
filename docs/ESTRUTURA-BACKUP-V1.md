# Lume · Backup 1

D10 recomenda cópia criptografada por padrão. Oferecer JSON simples com aviso explícito de que qualquer pessoa com o arquivo poderá ler dados financeiros e pessoais, inclusive excluídos. Uma cópia é um retrato integral portátil de uma base. Não mesclar arquivos nem sincronizar dispositivos.

## Conteúdo lógico

JSON UTF-8 com chaves únicas, raiz objeto e campos obrigatórios abaixo. Tipos conforme [dicionário](DICIONARIO-DADOS-V1.md). A versão do programa é informativa para diagnóstico, compatibilidade depende do [leitor declarado](ESTRATEGIA-MIGRACAO-V1.md).

| Campo | Tipo e regra |
| --- | --- |
| aplicativo | texto fixo Lume |
| formato | inteiro 1 |
| appVersao | versão semântica do exportador |
| bancoVersao | inteiro 1 na primeira estrutura |
| arquivoId | U exclusivo da exportação |
| exportadoEm | T do instantâneo |
| baseId | U igual à única base.id |
| revisao, marca | N e U iguais ao instantâneo de base |
| contagens | objeto com uma chave por coleção portátil e quantidade N inclusive excluídos |
| dados | objeto com as mesmas chaves, listas de registros completos com id, versao, rev, origem e campos comuns |
| integridade | objeto com metodo e resumo em texto para conferir os demais campos do conteúdo lógico |

Verificação do conteúdo lógico por resumo SHA-256 em hexadecimal minúsculo de JSON canônico UTF-8 segundo RFC 8785 sem o campo integridade. Ordenar listas de registros por id e preservar ordem interna das cotas. Conferir leitura idêntica de inteiros seguros. Resumo simples detecta corrupção acidental. Qualquer pessoa que altere o arquivo pode recalculá-lo.

**As 18 chaves**, mesmo vazias, são base, preferencias, servicos, categorias, meios, cartoes, unidades, clientes, modelos, contratos, atendimentos, movimentos, series, ocorrencias, materiais, itens, avisos e historico. Incluir lixeira com lotes e datas originais, inativos, contadores, sequência, composição, tarifas, ajustes e eventos permitidos. Conferir e reconstruir nomeBusca. Preservar preferências de tema, avisos, frequência de backup e inatividade. Excluir estados de avisos próprios do aparelho para backup, armazenamento e atualização, recalculados no destino. Contar apenas registros exportados. Não incluir caches, índices físicos, SQLite, outros arquivos, a coleção local, verificador do PIN, tentativas, bloqueios, segredos, chaves privadas ou senhas.

## Dois envelopes

- Simples contém modo igual a simples e conteudo igual ao objeto lógico. Conferir estritamente modo e estrutura.
- Protegido contém modo igual a protegido, aplicativo Lume, envelope inteiro 1, perfil de proteção versionado, parâmetros públicos de derivação, sal aleatório, nonce único conforme o perfil e conteúdo cifrado autenticado com etiqueta. Campos binários em Base64. Proteger integralmente o JSON interno, incluindo identidade da base, contagens e datas. Autenticar também o cabeçalho público. Sem senha no arquivo ou nos logs. Nunca aceitar rebaixamento automático para simples.
- Perfil 1 fixo em Web Crypto com senha UTF-8, PBKDF2-SHA-256 (600.000 iterações), sal aleatório de 16 bytes, AES-256-GCM, nonce aleatório de 12 bytes e etiqueta de 128 bits anexada ao cifrado. Cabeçalho canônico autenticado. Nunca guardar a senha. Rejeitar parâmetros desconhecidos ou excessivos antes de processar. Em senha incorreta ou falha de autenticação interromper sem expor conteúdo. A senha perdida pode tornar a cópia irrecuperável.

## Exportação e transferência

Obter todas as coleções na mesma leitura consistente. Validar em memória, produzir arquivo e solicitar verificação de abertura. Não marcar sucesso por simples tentativa de download. Após confirmação registrar localmente ultimaCopia, marcaExportada e baseExportada referentes ao instantâneo. Comparar marca atual para mostrar alterações posteriores. Lembrar por padrão após sete dias, ajustável. Manter cópia protegida fora do aparelho e senha em local seguro separado.

Parar edições no aparelho A, exportar e conferir, transferir arquivo manualmente ao B por meio privado. No B verificar origem, marcas, data, contagens, sequência e diferenças antes de substituir. Data e número de revisão não provam qual ramo está correto. Se ambos foram editados, preservar os dois arquivos, interromper substituição e reconciliar manualmente com o proprietário conforme P04. Após conferir B, escolher um único editor e repetir o processo na volta.

## Validação e consulta

1. Limitar tamanho, profundidade, contagens, uso de memória e parâmetros antes de alocar. P03/P04 definir limites medidos. Recusar arquivo truncado, chaves repetidas, campos inesperados, tipos incorretos, formatos desconhecidos ou incompatíveis. Tratar textos como dados, sem executar marcação ou interpretar fórmulas.
2. Autenticar quando protegido e verificar integridade, versões e manifesto. Conversão conhecida de formato anterior apenas em cópia isolada, preservando arquivo. Revalidar após converter.
3. Conferir UUIDs, códigos, contadores, enumerações, datas, sinais, limites, índices únicos, origens, referências, lotes, recebimentos, direitos, rateios, reversões, itens e competências conforme [integridade](INTEGRIDADE-DADOS-V1.md). Recalcular totais por período, mostrar origem, versão, data, ativos, excluídos e pendências antes da confirmação.
4. Consulta no computador usa somente instantâneo validado em memória, com filtros, indicadores e relatórios isolados e identificação permanente de modo leitura. Sem restaurar, gravar em IndexedDB, disparar avisos, alterar última cópia ou atualizar o arquivo. Recusar se não couber com segurança. Descartar referências ao fechar. Exportações de relatórios exigem ação explícita.

## Substituição integral O12

Verificar quota estimada quando disponível e espaço para domínio existente, nova cópia, índices e sobrecarga transacional. Estimativa não garante gravação. Se insuficiente, cancelar sem liberar espaço removendo dados. Exigir backup preventivo verificado quando houver base, autorização expressa e confirmação de conflitos. Para recuperação de bloqueio exigir cópia protegida válida, definir proteção local por fluxo específico P03, sem revelar ou exportar base bloqueada. Se não for possível protegê-la preventivamente, usar perfil separado e conservar original.

Preparar todos os registros antes da escrita. Suspender outras edições e conferir novamente a marca de destino. Se instantâneo idêntico, evitar substituição desnecessária. Em transação única sobre X01–19 substituir conteúdo portátil, preservar IDs, manter contadores seguros da mesma linhagem, renovar geracao local e invalidar recibos desatualizados. Preservar segurança local do destino em restauração comum. Registrar evento de restauração e nova marca ligada à importada. Conferir contagens, vínculos e somas dentro da transação, descontando explicitamente o evento novo. Só confirmar após complete. Falha, quota ou interrupção antes da confirmação aborta o conjunto. Ao reabrir verificar marca e evento, repetir conferência antes de liberar edição. Em divergência posterior conservar arquivos e recuperar pela cópia preventiva com autorização.

## Limites de proteção

PIN opcional e bloqueio após cinco minutos de inatividade por padrão protegem o acesso pela interface. Não criptografam IndexedDB nem impedem leitura por quem controla o perfil. Dados locais podem desaparecer por limpeza, perda do aparelho, navegação privada ou pressão de armazenamento. Evitar telemetria pessoal, recursos remotos e conteúdo de clientes no cache da PWA. P01 abrange também cópias externas que o aplicativo não consegue apagar. PIN e bloqueio permanecem fora da Fase 07.

## Verificações preventivas adicionais

Comparar baseId, marca, anterior, revisao, contadores e registros ativos, arquivados e excluídos com metadados locais confiáveis. Alertar explicitamente se a substituição puder apagar registros mais recentes. Comparar a hora da última cópia com a frequência e sinalizar edição posterior. Na dúvida sobre sequência usar a [recuperação de numeração](ARQUITETURA-DADOS-V1.md). Preservar datas e estados independentes D11, ciclos D12, competências D13, referências, ordem e rateios D14–D16, vínculos e limites D17 e intervalos D18. Não recalcular preços históricos com dados atuais.

Confirmar a responsabilidade pela edição no destino após conferir a restauração. Não lançar no aparelho anterior até nova transferência. Sem servidor, avisos locais não impedem dois aparelhos independentes de editar ao mesmo tempo. PIN protege contra acessos casuais. Manter apenas verificador protegido no dispositivo, nunca PIN em texto puro. Validar a recuperação com cópia protegida sem apagar silenciosamente o destino.

## Uso na Fase 07

API em `public/js/dados/backup.mjs`, sem telas. Em contexto seguro, usar `exportar(db,{senha})` e `baixar(arquivo)`. Guardar fora do aparelho, reabrir o arquivo escolhido e chamar `confirmarCopia(db,arquivo,senha)`. **Senha esquecida não tem recuperação.** Somente após aviso de exposição usar `{simples:true,aceitoExposicao:true}` sem senha. O download não comprova gravação. `lembrete(db)` sinaliza prazo e alterações separadamente. O intervalo padrão de sete dias é ajustável em preferencias.backupDias.

Para consultar no notebook usar `consultarBackup(arquivo,senha)` em memória. Para editar depois que houver telas:

1. Pausar lançamentos no iPhone principal.
2. Exportar, verificar e transferir por meio privado.
3. No notebook conferir a prévia, preservar o destino, restaurar com autorização e editar somente nele.
4. Exportar a versão atualizada e verificar a abertura.
5. No iPhone comparar revisões, saldos em centavos, contagens, sequências e avisos. Guardar e verificar uma cópia preventiva do destino.
6. Restaurar, conferir os registros e voltar a editar apenas no iPhone. Sem bloqueio remoto.

`prepararRestauracao(db,arquivo,senha)` devolve a prévia. Salvar o File de `gerarSeguranca({senha})` e selecionar a cópia salva. Chamar `restaurar({confirmar:true,aceitarAvisos:true,sequenciaConferida:true,seguranca,senhaSeguranca,sequencias})` somente após as confirmações. Se houver divergência, parar e conferir os dois arquivos. Em sequencias informar proximaCliente e proximoPacote confiáveis quando superiores. A revisão avança e um novo evento técnico registra a restauração. A comparação integral ocorre dentro da transação. Na reabertura conferir a marca retornada e os saldos.

Limites iniciais de 16 MiB por arquivo, 25 mil registros e 32 níveis. Ajustar após ensaio físico. Chromium com dados fictícios via `python3 tests/transferencia/executar.py`, suíte geral via `node --test`. Pendente validar memória, desempenho da derivação, salvamento e reabertura no Chrome do iPhone 13 e Opera GX do Windows. P01 permanece aberta.
