import {baixar} from '../dados/backup.mjs'
import {esc} from './elementos.mjs'

// ZIP sem compressão para uma planilha Open XML com strings literais.
const utf=s=>new TextEncoder().encode(s)
function zip(arquivos){
 const partes=[],central=[]
 const n=(x,t=4)=>Uint8Array.from({length:t},(_,i)=>x>>>(8*i)&255)
 const u=x=>n(x,2)
 let offset=0
 for(const [nome,xml] of Object.entries(arquivos)){
   const bytes=utf(xml),path=utf(nome)
   let crc=-1
   for(const byte of bytes){
     crc^=byte
     for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)
   }
   const campos=[u(20),n(0),u(0),u(33),n(~crc),n(bytes.length),n(bytes.length),u(path.length),u(0)]
   partes.push(n(0x04034b50),...campos,path,bytes)
   central.push(n(0x02014b50),u(20),...campos,n(0),u(0),n(0),n(offset),path)
   offset+=30+path.length+bytes.length
 }
 const count=u(Object.keys(arquivos).length)
 return [...partes,...central,n(0x06054b50),n(0),count,count,n(central.reduce((v,a)=>v+a.length,0)),n(offset),u(0)]
}
function excel(rows){
 const ns='http://schemas.openxmlformats.org/',rel=ns+'officeDocument/2006/relationships'
 const links=(tipo,path)=>`<Relationships xmlns="${ns}package/2006/relationships"><Relationship Id="r1" Type="${rel}/${tipo}" Target="${path}"/></Relationships>`
 const mime='application/vnd.openxmlformats-officedocument.spreadsheetml.'
 const sheet=ns+'spreadsheetml/2006/main'
 const cells=rows.map(row=>'<row>'+row.map(v=>typeof v==='number'?`<c><v>${v}</v></c>`:`<c t="inlineStr"><is><t>${esc(v)}</t></is></c>`).join('')+'</row>').join('')
 return new File(zip({
 '[Content_Types].xml':`<Types xmlns="${ns}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Override PartName="/xl/workbook.xml" ContentType="${mime}sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="${mime}worksheet+xml"/></Types>`,
 '_rels/.rels':links('officeDocument','xl/workbook.xml'),
 'xl/_rels/workbook.xml.rels':links('worksheet','worksheets/sheet1.xml'),
 'xl/workbook.xml':`<workbook xmlns="${sheet}" xmlns:r="${rel}"><sheets><sheet name="Lume" sheetId="1" r:id="r1"/></sheets></workbook>`,
 'xl/worksheets/sheet1.xml':`<worksheet xmlns="${sheet}"><sheetData>${cells}</sheetData></worksheet>`
 }),'Lume.xlsx',{type:mime+'sheet'})
}
export function exportar(tipo,rows){
 if(tipo==='xlsx')return baixar(excel(rows))
 if(tipo==='pdf'){
   const div=document.createElement('div')
   div.id='impressao'
   div.innerHTML='<table>'+rows.map(row=>'<tr>'+row.map(v=>'<td>'+esc(typeof v==='number'?v.toFixed(2).replace('.',','):v)+'</td>').join('')+'</tr>').join('')+'</table>'
   document.querySelector('#impressao')?.remove()
   document.body.append(div)
   window.onafterprint=()=>div.remove()
   window.print()
   return
 }
 const csv=v=>typeof v==='number'?String(v).replace('.',','):'"'+String(v).replace(/^\s*[=+\-@]/,"'$&").replaceAll('"','""')+'"'
 baixar(new File(['\ufeff',rows.map(r=>r.map(csv).join(';')).join('\r\n')],'Lume.csv',{type:'text/csv;charset=utf-8'}))
}
