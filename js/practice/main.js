// ============ ПРАКТИКА СЛОВ ============
let practiceMode=null,practicePack=null;
const PRACTICE_MODES=[
{id:'cards',icon:'🃏',title:'Карточки',desc:'Переворачивайте карточки для перевода'},
{id:'quiz',icon:'❓',title:'Квиз',desc:'Выберите правильный перевод'},
{id:'writing',icon:'⌨️',title:'Письмо',desc:'Печатайте слово на корейской клавиатуре'},
{id:'listening',icon:'🔊',title:'Аудирование',desc:'Прослушайте и выберите перевод'},
{id:'matching',icon:'🔗',title:'Соединение',desc:'Соедините корейские слова с переводом'},
{id:'anagram',icon:'🔀',title:'Анаграмма',desc:'Составьте слово из слогов'}
];
function buildPracticePacks(){
const st=Progress.get(),packs=[],allWords=getLearnedPracticeWords('all');
if(allWords.length)packs.push({id:'all',title:'Все слова курса',meta:`${allWords.length} изученных слов`});
window.CURRICULUM.levels.forEach((lvl,lIdx)=>{lvl.blocks.forEach(blk=>{blk.lessons.forEach(lid=>{const words=getLearnedPracticeWords('lesson:'+lid);if(words.length){const lesson=window.LESSONS?.[lid];packs.push({id:'lesson:'+lid,title:`${lIdx}급 · ${lesson?lesson.title:lid}`,meta:`${lvl.title} · ${words.length} изученных слов`});}});});});
const customWords=st.customWords||[],customPacks=st.customPacks||[];
customPacks.forEach(pack=>{const count=customWords.filter(w=>w.packId===pack.id).length;if(count)packs.push({id:'custompack:'+pack.id,title:'📦 '+pack.title,meta:`${count} слов`});});
const unassigned=customWords.filter(w=>!w.packId).length;
if(unassigned)packs.push({id:'custom_unassigned',title:'Мои слова (без набора)',meta:`${unassigned} слов`});
if(customWords.length)packs.push({id:'custom',title:'Все мои слова',meta:`${customWords.length} слов`});
return packs;
}
function viewPractice(){practiceMode=null;practicePack=null;renderPracticeRoot();}
window.viewPractice=viewPractice;
function renderPracticeRoot(){
const app=document.getElementById('app');
app.innerHTML='';
if(!practiceMode){
const totalXP=Progress.getXP();
let currentLevel=1,xpIntoLevel=totalXP,xpForNextLevel=110;
while(xpIntoLevel>=xpForNextLevel&&currentLevel<100){xpIntoLevel-=xpForNextLevel;currentLevel++;xpForNextLevel=100+currentLevel*10;}
const xpPercent=currentLevel>=100?100:Math.round(xpIntoLevel/xpForNextLevel*100);
const trainers=[
{id:'words',icon:'🃏',title:'Практика слов',desc:'Повторяйте слова в разных форматах: карточки, перевод, выбор ответа.'},
{id:'listening',icon:'🎧',title:'Аудирование',desc:'Слушайте корейскую речь и выбирайте правильный ответ.'},
{id:'constructor',icon:'🧩',title:'Конструктор слов',desc:'Составляйте слова из букв и слогов.'},
{id:'grammar',icon:'📖',title:'Тренажёр по грамматике',desc:'Закрепляйте грамматические конструкции на практике.'},
{id:'writing',icon:'✏️',title:'Письмо',desc:'Пишите слова и предложения на корейском языке.'},
{id:'quiz',icon:'🏆',title:'Квиз',desc:'Проверяйте свои знания в увлекательных тестах.'}
];
app.innerHTML=`
<div class="home-topbar-row">
<section class="home-topbar">
<div class="home-profile">
<div class="home-profile-avatar"><span class="home-avatar-person">👤</span></div>
<div class="home-profile-name"><span>Гость</span><span class="home-profile-arrow">⌄</span></div>
<div class="home-level-capsule">
<div class="home-level-badge">
<img src="images/icon-rank-star.png" class="home-rank-star" alt="">
<span>Уровень ${currentLevel}</span>
<span class="home-rank-name">Стажёр</span>
</div>
<div class="home-xp-bar"><div class="home-xp-fill" style="width:${xpPercent}%"></div></div>
<div class="home-xp-value">${xpIntoLevel} / ${xpForNextLevel} XP</div>
</div>
</div>
</section>
<div class="home-top-actions">
<button type="button" class="home-notifications" aria-label="Уведомления">
<img src="images/icon-notification.png" class="home-notification-icon" alt="">
<img src="images/icon-notification-new.png" class="home-notification-icon home-notification-icon-new" alt="">
</button>
</div>
</div>
<div class="practice-page">
<div class="practice-heading">
<h1>🎮 Тренажёры</h1>
<p>Закрепляйте знания с помощью разнообразных упражнений <span>♡</span></p>
</div>
<div class="trainer-grid">
${trainers.map(t=>`
<div class="trainer-card" data-trainer="${t.id}">
<div class="trainer-icon">${t.icon}</div>
<div class="trainer-title">${t.title}</div>
<div class="trainer-desc">${t.desc}</div>
<button class="trainer-arrow" type="button" aria-label="${t.title}">➜</button>
</div>
`).join('')}
</div>
</div>`;
document.querySelectorAll('.trainer-card').forEach(card=>{card.onclick=()=>{const id=card.dataset.trainer;if(id==='words'){viewDictionary();dictSwitchTab('practice');window.scrollTo(0,0);}else{alert('Этот тренажёр пока находится в разработке.');}};});
return;
}
if(practiceMode==='__word_modes__'){
if(!hasAnyLearnedWords()){
app.innerHTML=`
<div class="card" style="text-align:center;padding:38px 24px;">
<div style="font-size:3rem;margin-bottom:10px;">📭</div>
<h1>Слова ещё не изучены</h1>
<p style="color:var(--text-muted);margin:10px auto 22px;max-width:480px;">Чтобы открыть режимы практики, сначала выучи хотя бы одно слово в уроке или добавь свои слова в словарь.</p>
<button class="btn ghost" id="back-trainers">← К тренажёрам</button>
</div>`;
document.getElementById('back-trainers').onclick=()=>{practiceMode=null;renderPracticeRoot();};
return;
}
app.innerHTML=`
<div style="margin-bottom:16px;">
<button class="btn ghost" id="back-trainers">← К тренажёрам</button>
</div>
<div class="card">
<h2>Практика слов</h2>
<p style="color:var(--text-muted);margin-bottom:14px;">Выбери режим, затем урок или набор слов.</p>
<div class="mode-grid" id="modes-grid"></div>
</div>`;
document.getElementById('back-trainers').onclick=()=>{practiceMode=null;renderPracticeRoot();};
const grid=document.getElementById('modes-grid');
PRACTICE_MODES.forEach(mode=>{const card=document.createElement('div');card.className='mode-card';card.innerHTML=`<div class="m-icon">${mode.icon}</div><div class="m-title">${mode.title}</div><div class="m-desc">${mode.desc}</div>`;card.onclick=()=>{practiceMode=mode.id;practicePack=null;renderPracticeRoot();window.scrollTo(0,0);};grid.appendChild(card);});
return;
}
const modeObj=PRACTICE_MODES.find(mode=>mode.id===practiceMode);
if(!practicePack){
const packs=buildPracticePacks();
app.innerHTML=`
<div style="margin-bottom:12px;">
<button class="btn ghost" id="back-to-modes" style="padding:6px 12px;font-size:.88rem;">← К режимам</button>
</div>
<div class="card">
<div style="display:flex;align-items:center;gap:12px;margin-bottom:6px;">
<div class="m-icon" style="margin:0;">${modeObj.icon}</div>
<h1 style="margin:0;font-size:1.6rem;">${modeObj.title}: выбери урок или набор</h1>
</div>
<p style="color:var(--text-muted);margin-bottom:16px;">${modeObj.desc}</p>
<div class="pack-list" id="practice-packs"></div>
</div>`;
document.getElementById('back-to-modes').onclick=()=>{practiceMode=null;practicePack=null;renderPracticeRoot();window.scrollTo(0,0);};
const list=document.getElementById('practice-packs');
packs.forEach(pack=>{const words=getLearnedPracticeWords(pack.id);if(!words.length)return;const card=document.createElement('div');card.className='pack-card';card.style.cursor='pointer';card.innerHTML=`
<div style="display:flex;justify-content:space-between;align-items:start;gap:10px;">
<div>
<div class="pack-title">${pack.title}</div>
<div class="pack-meta">${pack.meta||`${words.length} слов`}</div>
</div>
<span class="badge">${words.length} слов</span>
</div>
<div style="margin-top:6px;">
<span class="btn" style="padding:6px 12px;font-size:.85rem;">Начать →</span>
</div>`;
card.onclick=()=>{practicePack=pack.id;renderPracticeRoot();window.scrollTo(0,0);};
list.appendChild(card);});
return;
}
const words=getLearnedPracticeWords(practicePack);
const packObj=buildPracticePacks().find(pack=>pack.id===practicePack);
const packTitle=packObj?packObj.title:'Набор слов';
if(!words.length){
app.innerHTML=`
<div class="card">
<p>В этом наборе нет слов.</p>
<button class="btn" id="empty-back">← Выбрать другой урок</button>
</div>`;
document.getElementById('empty-back').onclick=()=>{practicePack=null;renderPracticeRoot();};
return;
}
const actions={
repeat:()=>{renderPracticeRoot();window.scrollTo(0,0);},
otherPack:()=>{practicePack=null;renderPracticeRoot();window.scrollTo(0,0);},
otherMode:()=>{practiceMode=null;practicePack=null;renderPracticeRoot();window.scrollTo(0,0);}
};
app.innerHTML=`
<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:14px;">
<div style="display:flex;gap:8px;flex-wrap:wrap;">
<button class="btn ghost" id="top-other-pack" style="padding:6px 12px;font-size:.85rem;">← Другой урок</button>
<button class="btn ghost" id="top-other-mode" style="padding:6px 12px;font-size:.85rem;">🎮 К режимам</button>
</div>
<button class="btn ghost" id="top-repeat" style="padding:6px 12px;font-size:.85rem;">🔄 Заново</button>
</div>
<div style="display:flex;align-items:center;gap:10px;margin-bottom:14px;flex-wrap:wrap;">
<div class="m-icon" style="margin:0;">${modeObj.icon}</div>
<div>
<h1 style="margin:0;font-size:1.55rem;">${modeObj.title}</h1>
<div style="color:var(--text-muted);font-size:.9rem;">${packTitle} · ${words.length} слов</div>
</div>
</div>
<div id="practice-game-container"></div>`;
document.getElementById('top-other-pack').onclick=actions.otherPack;
document.getElementById('top-other-mode').onclick=actions.otherMode;
document.getElementById('top-repeat').onclick=actions.repeat;
const gameContainer=document.getElementById('practice-game-container');
if(practiceMode==='cards'){startPracticeCards(gameContainer,words,actions);}
else if(practiceMode==='matching'){startMatchingGame(gameContainer,words,actions);}
else if(practiceMode==='anagram'){startAnagramGame(gameContainer,words,actions);}
else{
const forced=practiceMode==='quiz'?'quiz':practiceMode;
const questions=buildQuestionQueue(words,forced);
runQuizWizard({container:gameContainer,questions,title:'',hideBack:true,mode:practiceMode,practiceActions:actions,onFinish:(correct,total)=>window.recordSessionStats(practiceMode,correct,total)});
}
}
// ============ ФОЛБЭК МАРШРУТА #/practice ============
function patchPracticeRoute(){
const hash=location.hash.slice(1)||'/';
const parts=hash.split('/').filter(Boolean);
if(parts[0]!=='practice')return;
const app=document.getElementById('app');
if(!app)return;
const html=app.innerHTML.trim();
if(!html||html.includes('Страница не найдена')){
document.querySelectorAll('.side-nav a').forEach(link=>{link.classList.toggle('active',link.dataset.route==='/practice');});
viewPractice();
window.scrollTo(0,0);
}
}
window.addEventListener('hashchange',patchPracticeRoute);
window.addEventListener('DOMContentLoaded',()=>setTimeout(patchPracticeRoute,60));