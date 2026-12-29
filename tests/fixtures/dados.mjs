import test from 'node:test'
import assert from 'node:assert/strict'
export const u=n=>'00000000-0000-4000-8000-'+String(n).padStart(12,'0')
export const dia='2027-01-10', meioId=u(90), classe={categoriaId:u(91),nome:'Materiais'}
export const cartao={id:u(92),nome:'Exemplo',ativo:true,diaCorte:10,diaVencimento:17,regra:'fechamento'}
