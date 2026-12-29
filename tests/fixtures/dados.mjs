import test from 'node:test'
import assert from 'node:assert/strict'
export const u=n=>'00000000-0000-4000-8000-'+String(n).padStart(12,'0')
export const dia='2027-01-10', meioId=u(90), classe={categoriaId:u(91),nome:'Materiais'}
export const cartao={id:u(92),nome:'Exemplo',ativo:true,diaCorte:10,diaVencimento:17,regra:'fechamento'}
export const fevereiro='2027-02-01',instante=fevereiro+'T14:00:00.000Z'
export const filtro={inicio:'2027-01-01',fim:'2027-02-28',hoje:'2027-02-28'}
export const contratoBase={id:u(10),clienteId:u(11),totalCent:16000,contratacao:dia,validade:'2027-02-20',cotas:[
  {servicoId:u(12),nome:'Manicure',precoCent:5000,quantidade:4},
  {servicoId:u(13),nome:'Arte',cortesia:true,precoCent:0,quantidade:1}
]}
export const pagamento={id:u(14),meioId,pagamento:dia}, ids=[15,16,17,18,19].map(u)
export const uso={id:u(20),clienteId:u(11),servicoId:u(12),dataAtendimento:fevereiro}
export const retorno={id:u(21),originalId:u(14),pagamento:fevereiro,valorCent:5000,confirmado:true}
export const gasto={id:u(22),meioId,classe,descricao:'Teste',compra:dia,valorCent:1000}
export const material={id:u(24),unidadeId:u(25),ativo:true,nome:'Gel',duracaoDias:17}
export const linha=(brutoCent,i=0)=>({id:u(30+i),materialId:material.id,unidadeId:material.unidadeId,quantidade:'2',tipo:'termino',brutoCent})
export const lote={recebimentoId:u(26),compra:dia,linhas:[5000,3000,2000].map(linha),totalCent:10000}
export const serie={id:u(40),meioId,classe,previstoCent:1000,nome:'Aluguel',frequencia:'mensal',inicio:dia,ativa:true}
