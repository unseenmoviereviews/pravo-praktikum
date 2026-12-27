let g,d,flip=null,flipping=false,roundTimer=0,deadline=0
const gameNames=['Чемодан улик','Хронология','Найди пару','Красный карандаш','Сортировочная','Сейф','Переговоры · первый ход','Переговоры · второй ход']
function prepare(){
 d=missions[n]; flip=null;flipping=false;deadline=0
 g=s.game??={pick:[],order:[],found:[],tries:0,red:[],sort:[],bonus:0,code:'',attempts:0,chat:[],brief:'',letter:['','','',''],mix:[6,4,8,4,6,3,3].map(l=>shuffle(Array.from({length:l},(_,i)=>i)))}
}
function gamePoints(){return [g.pick.length===3&&g.pick.every(x=>x<3),g.order.join('')==='0123',g.found.length===8,g.red.length===2&&g.red.every(i=>i<2),g.sort.length===6&&g.sort.every((v,i)=>v===+(g.mix[4][i]>=3)),g.open===true,g.chat[0]===0,g.chat[1]===0].map(Number)}
function gameFilled(){return [g.pick.length===3,g.order.length===4,g.found.length===8,g.red.length===2,g.sort.length===6,g.open===true,g.chat.length,g.chat.length===2,g.brief.trim(),g.letter.every(x=>x.trim())]}
function letter(){return g.letter[0]+'\n\n'+d[10][0]+'\n\n'+g.letter.slice(1).join('\n\n')}
function gameReport(){
 let a=[g.pick.map(x=>d[1][x]),g.order.map(x=>d[2][x]),['Пар '+g.found.length/2+' из 4 за '+g.tries+' ходов',...g.found.filter(x=>x<4).map(x=>d[3][x])],g.red.map(x=>d[4][x+1]),g.sort.map((v,i)=>d[5][2+g.mix[4][i]]+' → '+d[5][v]),[g.code,'Попыток '+g.attempts],...Array.from({length:2},(_,i)=>[g.chat.length>i?d[7+i][2+g.chat[i]]:''])]
 return a.map((r,i)=>(16+i)+'. '+gameNames[i]+' '+gamePoints()[i]+'/1 · '+r.join(' / ')).join('\n')
}
function gameReview(){
 let a=[d[1].slice(0,3),d[2],d[3],d[4].slice(1,3),d[5].slice(2).map((x,i)=>x+' → '+d[5][+(i>2)]),[d[6][1]],[d[7][2]],[d[8][2]]]
 return '<h2>Игровые дела</h2>'+a.map((x,i)=>'<details><summary>'+(16+i)+' · '+gameNames[i]+' · '+gamePoints()[i]+'/1</summary><p>'+esc(gameReport().split('\n')[i])+'</p>Решение · '+x.join(' → ')+'</details>').join('')+'<details><summary>Мои документы</summary><div class="paper">'+esc(doc())+'</div><div class="paper">'+esc(letter())+'</div></details>'
}
function board(){return '<div id="board">'+play()+'</div>'}
function refresh(){update();if($('board'))$('board').innerHTML=play()}
function toggleGame(k,i,max){let a=g[k],j=a.indexOf(i);if(j>=0)a.splice(j,1);else if(a.length<max)a.push(i);else return warn('Все места заняты. Снимите одну карточку.');refresh()}
function panel(i,desc,body){return `<section class="game"><div class="row"><b class="tag">${16+i} / GAME</b><span class="num">${gameFilled()[i]?'● ГОТОВО':'○ В ИГРЕ'}</span></div><h2>${gameNames[i]}</h2><p>${desc}</p>${body}</section>`}
function cards(k,arr,m,max){return '<div class="tiles">'+g.mix[m].map(i=>`<button aria-pressed="${g[k].includes(i)}" class="tile ${g[k].includes(i)?'marked':''}" onclick="toggleGame('${k}',${i},${max})"><b>${g[k].includes(i)?'✦':'＋'}</b>${arr[i]}</button>`).join('')+'</div>'}
function memory(i){
 if(flipping||g.found.includes(i)||i===flip)return
 if(flip===null){flip=i;return refresh()}
 let j=flip;flip=null;g.tries++
 if(i%4===j%4){g.found.push(i,j);refresh();if(g.found.length===8)warn('Все четыре пары собраны!');return}
 flipping=true;let a=$('mem'+i);a.textContent=d[3][i%4].split('~')[+(i>=4)];a.className='mem miss';$('mem'+j).className='mem miss';let ref=g
 setTimeout(()=>{if(g===ref){flipping=false;if(running()&&page===7)refresh()}},1300)
}
function sortStart(){if(g.sort.length>=6)return;deadline=Date.now()+45000;refresh();clearInterval(roundTimer);roundTimer=setInterval(()=>{if(!running()||page!==8||g.sort.length===6||!deadline){clearInterval(roundTimer);return}let left=Math.max(0,Math.ceil((deadline-Date.now())/1000));if($('seconds'))$('seconds').textContent=left?left+' с':'Без бонуса';if(!left)clearInterval(roundTimer)},300)}
function sortCard(v){if(!deadline||g.sort.length>=6)return;let right=+(g.mix[4][g.sort.length]>=3);g.sort.push(v);if(v===right&&Date.now()<=deadline)g.bonus++;refresh()}
function lock(k){if(gamePoints()[5])return;if(k==='←')g.code=g.code.slice(0,-1);else if(k==='OK'){if(g.code.length!==d[6][1].length)return warn('Заполните все разряды');g.attempts++;if(g.code!==d[6][1]){warn('Код не подошёл. Проверьте единицы и попробуйте ещё.');g.code=''}else g.open=true}else if(g.code.length<d[6][1].length)g.code+=k;refresh()}
function reply(i){if(g.chat.length<2){g.chat.push(i);refresh()}}
function play(){
 if(page===7)return panel(0,d[0][2]+' В чемодане три места. Нажмите повторно, чтобы убрать предмет.',`<div class="slots">${[0,1,2].map(i=>g.pick[i]!=null?'▣':'□').join(' ')} · ${g.pick.length}/3</div>`+cards('pick',d[1],0,3))+
 panel(1,'Восстановите события от первого до последнего. Нажимайте по порядку. Выбранное событие можно вернуть вниз.',`<div class="track">${g.order.map((i,j)=>`<button onclick="toggleGame('order',${i},4)">${j+1} → ${d[2][i]} ×</button>`).join('')||'01 → 02 → 03 → 04'}</div><div class="tiles">${g.mix[1].filter(x=>!g.order.includes(x)).map(i=>`<button class="tile" onclick="toggleGame('order',${i},4)">${d[2][i]}</button>`).join('')}</div>`)+
 panel(2,'Откройте термин и его смысл. Неподходящая пара перевернётся обратно.',`<div class="slots">Пары ${g.found.length/2}/4 · Ходы ${g.tries}</div><div class="deck">${g.mix[2].map((i,j)=>`<button id="mem${i}" class="mem ${g.found.includes(i)?'hit':flip===i?'face':''}" onclick="memory(${i})">${g.found.includes(i)||flip===i?d[3][i%4].split('~')[+(i>=4)]:'✦ '+pad(j+1)}</button>`).join('')}</div>`)+
 panel(3,d[4][0]+'. Зачеркните ровно две ошибочные строки.',`<div class="redline">${cards('red',d[4].slice(1),3,2)}</div>`)
 if(page===8){
 let j=g.sort.length,a=g.sort.map((v,i)=>v===+(g.mix[4][i]>=3))
 return panel(4,'Разложите шесть карточек по двум лоткам. За верные решения в первые 45 секунд даются звёзды. На балл влияет точность. Ошибки можно исправить в новом раунде.',`
 <div class="belt"><div class="row">★ ${g.bonus} <span>${j}/6</span><span id="seconds">${deadline?Math.max(0,Math.ceil((deadline-Date.now())/1000))+' с':'45 с'}</span></div>
 ${j===6?`<h3>Разобрано верно · ${a.filter(Boolean).length}/6</h3>${a.map((v,i)=>'<p>'+(v?'✓':'×')+' '+d[5][2+g.mix[4][i]]+' → '+d[5][g.sort[i]]+'</p>').join('')}<button onclick="g.sort=[];g.bonus=0;g.mix[4]=shuffle(g.mix[4]);sortStart()">Переиграть</button>`:!deadline?'<button onclick="sortStart()">Запустить ленту ▶</button>':`<div class="moving" key="${j}">${d[5][2+g.mix[4][j]]}</div><div class="tiles">${d[5].slice(0,2).map((v,i)=>'<button onclick="sortCard('+i+')">'+v+'</button>').join('')}</div>`}</div>`)+
 panel(5,d[6][0]+' '+(n===7?d[1].slice(0,3).join(' · '):''),`<div class="safe"><div class="digits">${gamePoints()[5]?'ОТКРЫТО ✓':g.code.padEnd(d[6][1].length,'_')}</div>${gamePoints()[5]?'<p>Код '+g.code+' · Попыток '+g.attempts+'</p>':'<div class="keys">'+[1,2,3,4,5,6,7,8,9,'←',0,'OK'].map(x=>`<button onclick="lock('${x}')">${x}</button>`).join('')+'</div>'}</div>`)
 }
 if(page===9)return `<div class="scene" style="background-image:url(c${n}.jpg)"><b>${d[7][0]}</b></div><div class="talk"><h3>22–23 · Два хода</h3><p class="minor">Выберите ответ. Собеседник отреагирует на решение. Переиграть разговор до сдачи нельзя.</p>${[0,1].map(i=>i>g.chat.length?'':`<p class="bubble">${i===0?d[7][1]:d[8][+(g.chat[0]!==0)]}</p>${i<g.chat.length?'<p class="bubble mine">'+d[7+i][2+g.chat[i]]+'</p>':g.mix[5+i].map(x=>`<button class="response" onclick="reply(${x})">${d[7+i][2+x]} ↗</button>`).join('')}`).join('')}${g.chat.length===2?'<p class="bubble">'+(g.chat[1]===0?'Договорились. Зафиксируем решение письменно.':'У меня остались возражения. Нужен другой выход.')+'</p>':''}</div>`
}
function workshop(second){
 let meta=second?d[10]:t[16],values=second?g.letter:s.doc,labels=second?['Адресат и заявитель','Факты и основание обращения','Что именно вы просите','Приложения, дата, подпись']:fields,selected=g.pick.map(i=>d[1][i])
 return `<div class="folder"><b>ДЕЛО № ${pad(n+1)} / ${second?'Б':'А'}</b><h3>${meta[0]}</h3><p>${meta[1]}</p><div class="minor">${meta[2]||t[5][0]}</div></div>
 ${second?`<details open><summary>Материалы дела</summary><p>${t[16][1]}</p><p>Из чемодана · ${selected.join(' • ')||'Материалы не выбраны'}</p><p>${d[6][0]} Ваш код · ${esc(g.code)||'—'}</p><p>Убедитесь, что для нового обращения подходят именно эти сведения.</p></details><label>24 · ${d[9][0]}<textarea maxlength="640" oninput="g.brief=this.value;update()">${esc(g.brief)}</textarea></label><h3>25 · ${meta[0]}</h3>`:''}
 <p class="minor">Используйте вымышленные данные. Заполните все части. Если приложений нет, укажите это.</p>
 ${labels.map((x,i)=>`<label>${pad(i+1)} / ${x}<textarea maxlength="${second?460:i===0||i===5?200:700}" style="min-height:${i===0||i===labels.length-1?76:120}px" placeholder="${i===0?'Укажите стороны и их роли':i===1?'Когда, где и что произошло?':i===labels.length-1?'Дата и условные подписи':'Сформулируйте своими словами'}" oninput="${second?'g.letter':'s.doc'}[${i}]=this.value;update()">${esc(values[i])}</textarea></label>`).join('')}
 <div class="row"><b>Чистовой лист</b><button class="light" onclick="inspectDoc(${second})">Проверить бланк ↗</button></div><div id="preview" class="paper"></div>`
}
function renderDoc(){let second=page===10,a=second?g.letter:s.doc
 $('preview').innerHTML='<div class="right">'+(esc(a[0])||'Кому / от кого')+'</div><center><b>'+esc(second?d[10][0]:t[16][0])+'</b></center>'+a.slice(1).map(x=>'<p>'+esc(x)+'</p>').join('')+'<div class="seal">'+a.filter(x=>x.trim()).length+' / '+a.length+'</div>'}
function inspectDoc(second){let a=second?g.letter:s.doc,missing=a.flatMap((x,i)=>x.trim()?[]:[i+1]);pop('Самопроверка','<p>'+(missing.length?'Остались незаполненные части '+missing.join(', '):'Все части заполнены. Содержание оценит преподаватель.')+'</p><p>Проверьте, совпадают ли даты и суммы с условием, понятна ли просьба адресату и подтверждает ли каждое приложение конкретный факт.</p>'+$('preview').outerHTML.replace('id="preview"',''))}
function cover(old){
 return `<div class="edition"><span>法律 &nbsp; / &nbsp; ПРАВОВАЯ МАСТЕРСКАЯ</span><span>ВЫПУСК ${pad(n+1)} / 08</span></div><div class="front">
 <section class="poster"><div class="artwork" style="background-image:url(c${n}.jpg)"><div class="burst">${t[0][2]}</div><div class="caption">${d[0][0]}</div></div>
 <div class="headline"><div class="folio">${pad(n+1)}</div><div><h1>${t[0][0]}</h1><p>${t[0][1]}</p></div></div>
 <div class="actions"><button class="primary" onclick="login()">${old?'Открыть занятие':'Начать занятие'} ↗</button><button class="light" onclick="pop('Материал',info())">Читать теорию</button></div></section>
 <aside class="issue"><div class="ticket"><b>60 МИН</b><b>28 ЗАДАНИЙ</b><b>2 ДОКУМЕНТА</b></div><h3>Выберите тему</h3>${menu(course.map(x=>x[0][0]),n,'selectTopic')}<div class="docket"><div class="k">Составьте самостоятельно</div><b>А &nbsp; ${t[16][0]}</b><b>Б &nbsp; ${d[10][0]}</b></div><button class="episode" onclick="login(11)"><img src="v${n}.jpg" alt=""><span>НОВЕЛЛА / 4 ФИНАЛА<em>${stories[n][0][0]}</em></span><b>↗</b></button></aside></div>
 <div class="marquee">法 &nbsp; ✹ &nbsp; ИГРОВАЯ ПРАКТИКА &nbsp; / &nbsp; ${d[0][1]} &nbsp; ✹ &nbsp; 法</div><div class="arcade">${['Чемодан улик','Хронология','Найди пару','Красный карандаш','Сортировочная','Сейф','Переговоры'].map((x,i)=>`<button onclick="explain(${i})"><span>${['▤','↯','◈','✐','⇆','⊛','☏'][i]}</span>${x}</button>`).join('')}</div>`
}
function explain(i){pop(gameNames[i],'<p>'+['В папке шесть материалов. Соберите три документа, с помощью которых можно проверить версию героя.','Восстановите ход событий по четырём карточкам.','Запомните расположение восьми карт и найдите четыре пары по смыслу.','Вычеркните две опасные ошибки из памятки или договора.','Отправьте шесть карточек в правильные лотки и заработайте звёзды за скорость.','Решите задачу по делу и наберите код на панели замка.','Собеседник меняет позицию в зависимости от ваших реплик. За два хода попробуйте добиться согласия.'][i]+'</p><button onclick="login('+(i<4?7:i<6?8:9)+')">Войти в занятие →</button>')}


