'use strict';
/* Версия без 3D: turbo.html. Те же файлы и данные, но вместо комнаты «Главная» с разделами, и всё сразу на весь экран.
   window.TB ставит turbo.html; этот файл грузится перед app.js */
const TBI={sch:'bx-calendar',sub:'bx-book-open',tst:'bx-task',gra:'bx-bar-chart-alt-2',fil:'bx-folder',set:'bx-cog'};
if(window.TB){
 PN.home=['Главная',-1];full=true;
 PG.home=()=>shell(`<div class="tbh">${SEC.map(s=>`<button class="card" data-go="${s[0]}"><i class="bx ${TBI[s[0]]}"></i><b>${s[1]}</b></button>`).join('')}</div>`);
 AC.full=AC.hfs;STB.splice(STB.findIndex(x=>x[0]==='room'),1);
 document.addEventListener('fullscreenchange',()=>bar());
}
