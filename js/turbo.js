'use strict';
/* Две версии одного сайта: index.html с 3D-комнатой и turbo.html без неё. Файлы и данные общие.
   Телефон всегда открывает turbo.html, на компьютере выбирает человек: store('mode') '3d' или 'flat' (решает скрипт в начале index.html).
   window.TB ставит turbo.html; этот файл грузится перед app.js */
if(window.TB){
 PN.home=['Главная',7];full=true;
 PG.home=()=>shell(`<div class="tbh">${RL.slice(0,6).concat([['fil','Файлы','<i class="bx bx-file-t"></i>'],RL[6]]).map(s=>`<button class="card" data-go="${s[0]}">${s[2]}<b>${s[1]}</b></button>`).join('')}</div>`);
 AC.full=AC.hfs;STB.splice(STB.findIndex(x=>x[0]==='room'),1);
 document.addEventListener('fullscreenchange',()=>bar());
}
AC.mode=e=>{store('mode',e.v);if((e.v==='flat')===!!window.TB){$('#dlg').close();const f=modeF;modeF=null;if(f)f();return}location.href=(window.TB?'./':'turbo.html')+(page&&page!=='home'?'#'+path:'')};
/* первый заход с компьютера: каким открывать сайт */
let modeF=null;
const modeQ=f=>{modeF=f;dlg(`<h2>Как открывать сайт?</h2><div class="mdq"><button data-a="mode" data-v="3d"><i class="bx bx-cube-alt"></i><b>С 3D-комнатой</b><small>Красиво, разделы лежат на вещах</small></button><button data-a="mode" data-v="flat"><i class="bx bx-grid-alt"></i><b>Без 3D</b><small>Сразу разделы, легче для ноутбука</small></button></div><p class="mu" style="text-align:center">Поменять можно в настройках, раздел «Вид»</p>`,'560px');$('#dlg').addEventListener('close',()=>{if(modeF){store('mode','3d');const g=modeF;modeF=null;g()}},{once:true})};
