'use strict';
/* Вопросы из файлов: .txt, .docx, .doc. Картинки в тексте помечены \u0002data:...\u0003 */
const inflate=async b=>new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
async function unzip(buf){
 const b=new Uint8Array(buf),v=new DataView(buf),u16=o=>v.getUint16(o,true),u32=o=>v.getUint32(o,true);let e=b.length-22;while(e>=0&&u32(e)!==0x06054b50)e--;if(e<0)throw new Error('zip');
 const F={},n=u16(e+10);let p=u32(e+16);for(let i=0;i<n;i++){const nl=u16(p+28),name=new TextDecoder().decode(b.subarray(p+46,p+46+nl));F[name]={m:u16(p+10),s:u32(p+20),o:u32(p+42)};p+=46+nl+u16(p+30)+u16(p+32)}
 return async name=>{const f=F[name];if(!f)return null;const s=f.o+30+u16(f.o+26)+u16(f.o+28),d=b.subarray(s,s+f.s);return f.m===8?inflate(d):d}}
const b64=b=>{let s='';for(let i=0;i<b.length;i+=32768)s+=String.fromCharCode.apply(null,b.subarray(i,i+32768));return btoa(s)},IMT={png:'png',jpg:'jpeg',jpeg:'jpeg',gif:'gif',bmp:'bmp',webp:'webp'};
const SUP='⁰¹²³⁴⁵⁶⁷⁸⁹',SUB='₀₁₂₃₄₅₆₇₈₉',hi=(t,m)=>t.replace(/\d/g,c=>m[c]).replace(/\+/g,m===SUP?'⁺':'₊').replace(/[-–−]/g,m===SUP?'⁻':'₋').replace(/n/g,m===SUP?'ⁿ':'n');
async function docxText(buf){
 const get=await unzip(buf),x=await get('word/document.xml');if(!x)throw new Error('docx');const td=new TextDecoder(),doc=new DOMParser().parseFromString(td.decode(x),'application/xml'),rl=await get('word/_rels/document.xml.rels'),R={};
 if(rl)for(const r of new DOMParser().parseFromString(td.decode(rl),'application/xml').getElementsByTagName('Relationship'))R[r.getAttribute('Id')]=r.getAttribute('Target');
 const im={};for(const b of [...doc.getElementsByTagName('*')].filter(e=>e.localName==='blip'||e.localName==='imagedata')){const a=[...b.attributes].find(a=>/^(embed|id)$/.test(a.localName)&&R[a.value]);if(!a||im[a.value])continue;const t=R[a.value],ty=IMT[t.split('.').pop().toLowerCase()],d=ty&&await get('word/'+t.replace(/^\/?(word\/)?/,''));im[a.value]=d?'\u0002data:image/'+ty+';base64,'+b64(d)+'\u0003':' [рисунок] '}
 let o='';const ch=e=>{for(const c of e.children)walk(c)},walk=e=>{switch(e.localName){
  case't':case'delText':if(e.localName==='t')o+=e.textContent;break;case'br':case'cr':o+='\n';break;case'tab':if(e.parentNode.localName==='r')o+='\t';break;
  case'r':{const va=[...e.getElementsByTagName('*')].find(x=>x.localName==='vertAlign'),k=va&&[...va.attributes][0].value,s=o.length;ch(e);if(k==='superscript'||k==='subscript'){const t=o.slice(s);if(/^[\d+\-–−n]+$/.test(t.trim()))o=o.slice(0,s)+hi(t,k==='superscript'?SUP:SUB)}break}
  case'sup':case'sub':{const s=o.length;ch(e);const t=o.slice(s);if(/^[\d+\-–−n]+$/.test(t.trim()))o=o.slice(0,s)+hi(t,e.localName==='sup'?SUP:SUB);else o=o.slice(0,s)+(e.localName==='sup'?'^':'_')+t;break}
  case'f':{const p=[...e.children].filter(c=>/^(num|den)$/.test(c.localName));if(p.length===2){o+='(';ch(p[0]);o+=')/(';ch(p[1]);o+=')'}else ch(e);break}
  case'tbl':if(/<\s*(question|variant)/i.test(e.textContent)){ch(e);o+='\n';break}for(const r of [...e.children].filter(c=>c.localName==='tr')){o+='\n'+[...r.children].filter(c=>c.localName==='tc').map(c=>{const s=o;o='';ch(c);const t=o.trim().replace(/\n+/g,' ');o=s;return t}).join(' | ')}o+='\n';break;
  case'blip':case'imagedata':{const a=[...e.attributes].find(a=>im[a.value]);if(a&&!o.endsWith(im[a.value]))o+=im[a.value];break}
  case'Fallback':case'instrText':case'pPr':case'rPr':case'sectPr':break;case'p':ch(e);o+='\n';break;default:ch(e)}};
 walk(doc.documentElement);return o}
/* старый Word .doc: «папка в файле», текст кусками в UTF-16 или в 8-битной кодировке */
function docText(buf){
 const b=new Uint8Array(buf),dv=new DataView(buf),u=o=>dv.getUint32(o,true),ss=1<<dv.getUint16(30,true),ms=1<<dv.getUint16(32,true),cut=u(56),END=0xFFFFFFFA,sec=n=>512+n*ss,fs=[];
 for(let i=0;i<109;i++){const v=u(76+i*4);if(v<END)fs.push(v)}for(let d=u(68),g=0;d<END&&g<1000;g++){for(let k=0;k<ss/4-1;k++){const w=u(sec(d)+k*4);if(w<END)fs.push(w)}d=u(sec(d)+ss-4)}
 const fat=[];fs.forEach(s=>{for(let k=0;k<ss/4;k++)fat.push(u(sec(s)+k*4))});const chain=(st,t,size,rd)=>{const o=[];let n=st,g=0,l=0;while(n<END&&g++<1e6){const x=rd(n);o.push(x);l+=x.length;n=t[n]}const a=new Uint8Array(l);let p=0;o.forEach(x=>{a.set(x,p);p+=x.length});return size!=null?a.subarray(0,size):a},big=n=>b.subarray(sec(n),Math.min(b.length,sec(n)+ss));
 const dir=chain(u(48),fat,null,big),en=[];for(let e=0;e+128<=dir.length;e+=128){const nl=dir[e+64]|dir[e+65]<<8;let nm='';for(let c=0;c+1<nl-1;c+=2)nm+=String.fromCharCode(dir[e+c]|dir[e+c+1]<<8);const d=new DataView(dir.buffer,dir.byteOffset+e,128);en.push({nm,ty:dir[e+66],st:d.getUint32(116,true),sz:d.getUint32(120,true)})}
 const mini=chain(en[0].st,fat,en[0].sz,big),mf=[];if(u(60)<END){const m=chain(u(60),fat,null,big);for(let k=0;k+4<=m.length;k+=4)mf.push((m[k]|m[k+1]<<8|m[k+2]<<16|m[k+3]<<24)>>>0)}
 const get=n=>{const e=en.find(x=>x.nm===n&&x.ty===2);return!e?null:e.sz<cut?chain(e.st,mf,e.sz,n=>mini.subarray(n*ms,n*ms+ms)):chain(e.st,fat,e.sz,big)};
 const wd=get('WordDocument'),dw=new DataView(wd.buffer,wd.byteOffset,wd.byteLength),tb=get(dw.getUint16(10,true)&512?'1Table':'0Table'),f0=dw.getUint32(418,true),cl=tb.subarray(f0,f0+dw.getUint32(422,true)),dc=new DataView(cl.buffer,cl.byteOffset,cl.byteLength);let p=0;while(p<cl.length&&cl[p]===1)p+=3+dc.getUint16(p+1,true);if(cl[p]!==2)return'';
 const n=(dc.getUint32(p+1,true)-4)/12,pl=p+5,d16=new TextDecoder('utf-16le'),d8=new TextDecoder('windows-1252');let o='';for(let i=0;i<n;i++){const l=dc.getUint32(pl+(i+1)*4,true)-dc.getUint32(pl+i*4,true),fc=dc.getUint32(pl+(n+1)*4+i*8+2,true);if(fc&0x40000000){const s=(fc&0x3FFFFFFF)/2;o+=d8.decode(wd.subarray(s,s+l))}else o+=d16.decode(wd.subarray(fc,fc+l*2))}
 const cc=dw.getUint32(76,true);if(cc>0&&cc<=o.length)o=o.slice(0,cc);o=o.replace(/\x13[^\x13\x14\x15]*\x14/g,'').replace(/\x13[^\x13\x15]*\x15/g,'').replace(/[\x13\x15]/g,'').replace(/\x07+/g,' | ');
 const da=get('Data'),pics=[];if(da)for(let i=0;i<da.length-8;i++){let j,t;if(da[i]===0x89&&da[i+1]===0x50&&da[i+2]===0x4E&&da[i+3]===0x47){t='png';for(j=i+8;j<da.length-8&&!(da[j]===0x49&&da[j+1]===0x45&&da[j+2]===0x4E&&da[j+3]===0x44);j++);j+=8}else if(da[i]===0xFF&&da[i+1]===0xD8&&da[i+2]===0xFF&&(da[i+3]&0xF0)===0xE0){t='jpeg';for(j=i+4;j<da.length-1&&!(da[j]===0xFF&&da[j+1]===0xD9);j++);j+=2}else continue;pics.push('\u0002data:image/'+t+';base64,'+b64(da.subarray(i,j))+'\u0003');i=j-1}
 const mk=o.match(/\x01[\x01\s]*/g)||[];let k=0;o=o.replace(/\x01[\x01\s]*/g,()=>pics.length===mk.length?pics[k++]+'\n':' ');return o.replace(/[\r\x0b\x0c]/g,'\n').replace(/[\x00\x04-\x08\x0e-\x1f]/g,' ')}
/* «Веб-страница в одном файле» (.mht), так Word сохраняет тесты для Platonus: письмо из частей, внутри HTML и картинки */
function mhtText(buf){
 const u=new Uint8Array(buf);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));const bm=s.slice(0,4000).match(/boundary="?([^"\r\n;]+)"?/i),pics={};let html='';
 for(const p of bm?s.split('--'+bm[1]):[s]){const c=p.search(/\r?\n\r?\n/);if(c<0)continue;const h=p.slice(0,c),b=p.slice(c).trim(),g=r=>((h.match(r)||[])[1]||'').trim(),ty=g(/content-type:\s*([^;\r\n]+)/i),en=g(/content-transfer-encoding:\s*([^\r\n]+)/i).toLowerCase(),c64=()=>b.replace(/[^A-Za-z0-9+\/=]/g,'');
  if(/^image\//i.test(ty)){const l=g(/content-location:\s*([^\r\n]+)/i);if(l)pics[l.split(/[\/\\]/).pop().toLowerCase()]='data:'+ty.toLowerCase().replace('jpg','jpeg')+';base64,'+(en==='base64'?c64():btoa(b))}
  else if(/text\/html/i.test(ty)&&!html){const r=en==='base64'?atob(c64()):en==='quoted-printable'?b.replace(/=\r?\n/g,'').replace(/=([0-9A-F]{2})/gi,(_,x)=>String.fromCharCode(parseInt(x,16))):b,y=Uint8Array.from(r,c=>c.charCodeAt(0)&255);try{html=new TextDecoder(g(/charset="?([^";\r\n]+)/i)||'utf-8').decode(y)}catch(e){html=new TextDecoder().decode(y)}}}
 /* Word пишет теги вопросов как текст, но бывает и настоящим тегом <question>: возвращаем их в текст */
 const d=new DOMParser().parseFromString(html.replace(/<(\/?)(question[123]?|variantright|variant_keyboard|variant|explain)>/gi,'&lt;$1$2&gt;'),'text/html');d.querySelectorAll('style,script,head,title,xml').forEach(n=>n.remove());let o='';
 const w=n=>{for(const c of n.childNodes){if(c.nodeType===3){o+=c.data.replace(/\s+/g,' ');continue}if(c.nodeType!==1)continue;const t=c.localName;if(t==='br')o+='\n';else if(t==='img'){const p=pics[(c.getAttribute('src')||'').split(/[\/\\]/).pop().toLowerCase()];if(p&&/^data:image\/\w+;/.test(p))o+='\u0002'+p+'\u0003'}else if(t==='sup'||t==='sub'){const x=c.textContent.trim();o+=/^[\d+\-–−n]+$/.test(x)?hi(x,t==='sup'?SUP:SUB):(t==='sup'?'^':'_')+x}else if(t==='tr'&&!/<\s*(question|variant)/i.test(c.textContent))o+='\n'+[...c.children].map(x=>x.textContent.replace(/\s+/g,' ').trim()).join(' | ');else{w(c);if(/^(p|div|li|tr|h\d|table)$/.test(t))o+='\n'}}};
 w(d.body);return o.replace(/\u00a0/g,' ').replace(/ +\n/g,'\n')}
async function readDoc(name,buf){
 const b=new Uint8Array(buf.slice(0,8));if(b[0]===0x50&&b[1]===0x4B)return docxText(buf);if(b[0]===0xD0&&b[1]===0xCF)return docText(buf);if(/\.mhtml?$/i.test(name)||/^MIME-Ver/i.test(String.fromCharCode(...b)))return mhtText(buf);
 let t=new TextDecoder().decode(buf);if(t.includes('\ufffd'))t=new TextDecoder(b[0]===0xFF&&b[1]===0xFE?'utf-16le':'windows-1251').decode(buf);return t.replace(/^\ufeff/,'')}

/* разбор: теги <question>/<variant>/<variantright>/<variant_keyboard>/<explain>, строки «+ верный», «- неверный» или «A) ... Ответ: B» */
function parseQ(src){
 const t=String(src).replace(/\r/g,'').replace(/\u00a0/g,' '),o=[],cl=x=>x.replace(/<\/?(question|variant|explain)[^>]*>/gi,'').replace(/[ \t]+\n/g,'\n').replace(/\n{2,}/g,'\n').trim(),add=(q,v,ok,ex,key,d)=>{q=cl(q);if(!q)return;const D=d>1?{d:+d}:{};if(key){o.push({q,v:[],key,why:cl(ex||''),...D});return}const a=v.map((x,i)=>[cl(x),ok.includes(i)]).filter(x=>x[0]);if(a.length<2)return;if(!a.some(x=>x[1]))a[0][1]=true;const r=a.filter(x=>x[1]),w=a.filter(x=>!x[1]);if(!w.length&&r.length<2)return;const z={q,v:r.concat(w).map(x=>x[0]),why:cl(ex||''),...D};if(r.length>1)z.n=r.length;o.push(z)};
 if(/<\s*question[123]?\s*>/i.test(t)){/* цифра в <question2> это сложность */const Q=t.split(/<\s*question([123])?\s*>/i);for(let j=1;j<Q.length;j+=2){const p=Q[j+1].split(/<\s*(variantright|variant_keyboard|variant|explain)\s*>/i),v=[],ok=[];let ex='',key='';for(let i=1;i<p.length;i+=2){const g=p[i].toLowerCase(),x=p[i+1];if(g==='explain')ex=x;else if(g==='variant_keyboard')key=cl(x);else{if(g==='variantright')ok.push(v.length);v.push(x)}}add(p[0],v,ok,ex,key,Q[j])}return o}
 let c=null,L=null;const end=()=>{if(c&&c.m)add(c.q,c.v,c.ok,c.ex);c=null};
 t.split('\n').forEach(x=>{x=x.trim();if(!x)return;let m;
  if(c&&(m=x.match(/^(?:ответ|правильный ответ|верный ответ|answer)\s*[:\-–.]?\s*([A-HА-Ж\d])\b/i))&&c.v.length){const i=c.ls.indexOf(m[1].toUpperCase());if(i>=0){c.ok=[i];c.m=1}return}
  if(c&&(m=x.match(/^(?:пояснение|объяснение|explain)\s*[:\-–.]\s*(.+)/i))){c.ex=m[1];return}
  if(c&&(m=x.match(/^([+*\-–−])\s*(\S.*)/))){if(/[+*]/.test(m[1])){c.ok.push(c.v.length);c.m=1}c.ls.push('');c.v.push(m[2]);return}
  if(c&&(m=x.match(/^([+*])?\s*([A-HА-Жa-hа-ж])\s*[).]\s*(\S.*)/))){const r=m[1]||/\s[+*]$/.test(m[3]);if(r){c.ok.push(c.v.length);c.m=1}c.ls.push(m[2].toUpperCase());c.v.push(m[3].replace(/\s[+*]$/,''));return}
  if(c&&!c.v.length&&!/^\d+[.)]/.test(x)){c.q+='\n'+x;return}
  end();c={q:x.replace(/^(?:вопрос\s*)?\d+\s*[.)]\s*/i,''),v:[],ok:[],ls:[],ex:''}});end();return o}
const isTest=f=>f.kind==='test'&&f.path&&/\.(docx?|txt)$/i.test(f.path);
const fcache={},fileQ=p=>fcache[p]||(fcache[p]=(async()=>{const r=await fetch(encodeURI(p),{cache:'no-cache'});if(!r.ok)throw new Error(p+' '+r.status);const q=parseQ(await readDoc(p,await r.arrayBuffer())).map((x,i)=>({...x,id:'f'+i}));const n=store('fq')||{};n[p]=q.length;store('fq',n);return q})().catch(e=>{delete fcache[p];throw e}));
