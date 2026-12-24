// ============ DICTIONARY ============

let dictTab='words',dictView='list',dictSearch='',dictLevel='all',dictFilter='all',dictSort='ko',dictPage=1,dictPageSize=10,dictEditId=null;
let dictSelected=new Set();
const DICT_PAGE_SIZES=[10,20,50,100],DICT_LEVELS=['1','2','3','4','5','6'];

// ============ HELPERS ============

function dictEscape(value){return String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function dictArg(value){return encodeURIComponent(String(value??'')).replace(/'/g,'%27');}
function dictLevelNumber(value){return String(value||'').match(/[1-6]/)?.[0]||'';}
function dictGetWords(){const st=Progress.get();return [...(window.DICTIONARY_WORDS||[]).filter(w=>!w.isLetter).map(w=>({...w,source:'course'})),...(st.customWords||[]).map(w=>({...w,source:'custom'}))];}
function dictIsFavorite(id){return Progress.isWordFavorite(id);}

// ============ FILTERS ============

function dictGetFilteredWords(){
  let words=dictGetWords();
  if(dictSearch.trim()){const q=dictSearch.toLowerCase().trim();words=words.filter(w=>[w.ko,w.rom,w.ru].some(v=>String(v||'').toLowerCase().includes(q)));}
  if(dictLevel!=='all')words=words.filter(w=>dictLevelNumber(w.level)===dictLevel);
  if(dictFilter==='favorites')words=words.filter(w=>dictIsFavorite(w.id));
  if(dictFilter==='custom')words=words.filter(w=>w.source==='custom');
  if(dictFilter==='course')words=words.filter(w=>w.source==='course');
  return words.sort((a,b)=>String(a[dictSort]||'').localeCompare(String(b[dictSort]||''),dictSort==='ko'?'ko':'ru'));
}

// ============ MAIN PAGE ============

function viewDictionary(){dictTab='words';dictPage=1;dictRender();}

function dictRender() {
  const app = document.getElementById('app');
  if (!app) return;

  const totalXP = Progress.getXP();
  let currentLevel = 1, xpIntoLevel = totalXP, xpForNextLevel = 110;

  while (xpIntoLevel >= xpForNextLevel && currentLevel < 100) {
    xpIntoLevel -= xpForNextLevel;
    currentLevel++;
    xpForNextLevel = 100 + currentLevel * 10;
  }

  const xpPercent = currentLevel >= 100 ? 100 : Math.round(xpIntoLevel / xpForNextLevel * 100);

  app.innerHTML = `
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

    <div class="dict-page">
      <div class="dict-heading">
        <h1>📖 Словарь</h1>
        <p>Изучайте новые слова и повторяйте уже знакомые <span>♡</span></p>
      </div>
      <div class="dict-tabs">
        <button class="dict-tab ${dictTab === 'words' ? 'active' : ''}" onclick="dictSwitchTab('words')">📖 <span>Слова</span></button>
        <button class="dict-tab ${dictTab === 'practice' ? 'active' : ''}" onclick="dictSwitchTab('practice')">🎮 <span>Практика</span></button>
      </div>
      ${dictTab === 'words' ? dictRenderWordsPage() : dictRenderPractice()}
    </div>
  `;
}

// ============ WORDS PAGE ============

function dictRenderWordsPage(){
  const allWords=dictGetWords(),words=dictGetFilteredWords(),totalPages=Math.max(1,Math.ceil(words.length/dictPageSize));
  dictPage=Math.min(dictPage,totalPages);
  const start=(dictPage-1)*dictPageSize,pageWords=words.slice(start,start+dictPageSize),levelCounts={};
  DICT_LEVELS.forEach(level=>{levelCounts[level]=allWords.filter(w=>dictLevelNumber(w.level)===level).length;});
  const favoriteCount=allWords.filter(w=>dictIsFavorite(w.id)).length;

  return `
    <div class="dict-search-row">
      <div class="dict-search-wrap">
        <span class="dict-search-icon">⌕</span>
        <input class="dict-search" type="text" value="${dictEscape(dictSearch)}" placeholder="Поиск по слову, переводу или транскрипции..." oninput="dictSearchWords(this.value)">
        ${dictSearch?`<button class="dict-search-clear" onclick="dictSearchWords('')">×</button>`:''}
      </div>
      <button class="dict-add-btn" onclick="dictOpenForm()"><span>＋</span> Добавить слово</button>
    </div>
    <div class="dict-level-filters">
      <button class="dict-level-btn ${dictLevel==='all'?'active':''}" onclick="dictSetLevel('all')"><span>▦</span><span>Все слова<br><small>(${allWords.length})</small></span></button>
      ${DICT_LEVELS.map(level=>`<button class="dict-level-btn ${dictLevel===level?'active':''}" onclick="dictSetLevel('${level}')"><span>${level} уровень</span><small>(${levelCounts[level]})</small></button>`).join('')}
    </div>
    <div class="dict-options-row">
      <div class="dict-options-left">
        <button class="dict-filter-pill ${dictFilter==='favorites'?'active':''}" onclick="dictSetFilter('${dictFilter==='favorites'?'all':'favorites'}')">♥ Избранные <small>${favoriteCount}</small></button>
        <div class="dict-dropdown-wrap">
          <button class="dict-filter-pill ${dictFilter==='custom'?'active':''}" onclick="dictToggleDropdown('dict-my-words-menu')">♟ Мои слова <span>⌄</span></button>
          <div class="dict-dropdown-menu" id="dict-my-words-menu">
            <button onclick="dictSetFilter('all')">Все слова</button>
            <button onclick="dictSetFilter('custom')">Только мои слова</button>
            <button onclick="dictSetFilter('course')">Слова из курса</button>
          </div>
        </div>
      </div>
      <div class="dict-options-right">
        <div class="dict-sort-wrap">
          <select class="dict-sort-select" onchange="dictSetSort(this.value)">
            <option value="ko" ${dictSort==='ko'?'selected':''}>Сортировка: по алфавиту</option>
            <option value="ru" ${dictSort==='ru'?'selected':''}>Сортировка: по переводу</option>
            <option value="rom" ${dictSort==='rom'?'selected':''}>Сортировка: по транскрипции</option>
          </select>
        </div>
        <div class="dict-view-switch">
          <button class="dict-view-btn ${dictView==='list'?'active':''}" title="Список" onclick="dictSetView('list')">☷</button>
          <button class="dict-view-btn ${dictView==='grid'?'active':''}" title="Сетка" onclick="dictSetView('grid')">▦</button>
        </div>
      </div>
    </div>
    <div class="dict-word-container">
      ${pageWords.length?(dictView==='list'?dictRenderTable(pageWords):dictRenderGrid(pageWords)):`
        <div class="dict-empty">
          <div class="dict-empty-icon">📖</div>
          <div class="dict-empty-title">${allWords.length?'Слова не найдены':'Словарь пока пуст'}</div>
          <p class="dict-empty-text">${allWords.length?'Попробуй изменить поиск или фильтры.':'Слова из курса появятся здесь, когда мы добавим учебные материалы. Ты уже можешь добавлять свои.'}</p>
          ${!allWords.length?`<button class="dict-add-btn" onclick="dictOpenForm()">＋ Добавить слово</button>`:''}
        </div>`}
    </div>
    ${dictRenderPagination(words,totalPages,start)}`;
}

// ============ TABLE VIEW ============

function dictRenderTable(words){
  const allSelected=words.length&&words.every(w=>dictSelected.has(String(w.id)));
  return `
    <div class="dict-table-wrap">
      <table class="dict-table">
        <thead><tr>
          <th class="dict-check-cell"><input type="checkbox" ${allSelected?'checked':''} onchange="dictSelectAll(this.checked)"></th>
          <th>Слово</th><th>Транскрипция</th><th>Перевод</th><th>Избранное</th><th>Действия</th>
        </tr></thead>
        <tbody>
          ${words.map(w=>`
            <tr>
              <td class="dict-check-cell"><input type="checkbox" ${dictSelected.has(String(w.id))?'checked':''} onchange="dictToggleSelect('${dictArg(w.id)}',this.checked)"></td>
              <td class="dict-ko-cell"><strong>${dictEscape(w.ko)}</strong></td>
              <td class="dict-rom-cell">${dictEscape(w.rom||'—')}</td>
              <td class="dict-ru-cell">${dictEscape(w.ru)}</td>
              <td class="dict-favorite-cell"><button class="dict-favorite-btn ${dictIsFavorite(w.id)?'active':''}" title="Избранное" onclick="dictToggleFavorite(decodeURIComponent('${dictArg(w.id)}'))">${dictIsFavorite(w.id)?'★':'☆'}</button></td>
              <td class="dict-actions-cell">
                <button class="dict-action-btn" title="Прослушать" onclick="dictSpeak('${dictArg(w.ko)}')">🔊</button>
                <div class="dict-dropdown-wrap">
                  <button class="dict-action-btn" title="Другие действия" onclick="dictToggleDropdown('dict-menu-${dictArg(w.id)}')">•••</button>
                  <div class="dict-dropdown-menu dict-word-menu" id="dict-menu-${dictArg(w.id)}">
                    ${w.source==='custom'?`<button onclick="dictOpenForm(decodeURIComponent('${dictArg(w.id)}'))">Редактировать</button><button class="danger" onclick="dictDeleteWord(decodeURIComponent('${dictArg(w.id)}'))">Удалить</button>`:`<button onclick="dictSpeak('${dictArg(w.ko)}')">Прослушать</button>`}
                  </div>
                </div>
              </td>
            </tr>`).join('')}
        </tbody>
      </table>
    </div>`;
}

// ============ GRID VIEW ============

function dictRenderGrid(words){
  return `
    <div class="dict-grid">
      ${words.map(w=>`
        <div class="dict-grid-card">
          <div class="dict-grid-top">
            <span>${dictEscape(w.level||'')}</span>
            <button class="dict-favorite-btn ${dictIsFavorite(w.id)?'active':''}" onclick="dictToggleFavorite(decodeURIComponent('${dictArg(w.id)}'))">${dictIsFavorite(w.id)?'★':'☆'}</button>
          </div>
          <div class="dict-grid-ko">${dictEscape(w.ko)}</div>
          <div class="dict-grid-rom">${dictEscape(w.rom||'—')}</div>
          <div class="dict-grid-ru">${dictEscape(w.ru)}</div>
          <div class="dict-grid-actions">
            <button class="dict-action-btn" onclick="dictSpeak('${dictArg(w.ko)}')">🔊</button>
            ${w.source==='custom'?`<button class="dict-action-btn" onclick="dictOpenForm(decodeURIComponent('${dictArg(w.id)}'))">✎</button><button class="dict-action-btn" onclick="dictDeleteWord(decodeURIComponent('${dictArg(w.id)}'))">×</button>`:''}
          </div>
        </div>`).join('')}
    </div>`;
}

// ============ PAGINATION ============

function dictRenderPagination(words,totalPages,start){
  const from=words.length?start+1:0,to=Math.min(start+dictPageSize,words.length),pages=[];
  for(let i=1;i<=totalPages;i++){
    if(i===1||i===totalPages||Math.abs(i-dictPage)<=2)pages.push(i);
    else if(pages[pages.length-1]!=='...')pages.push('...');
  }
  return `
    <div class="dict-pagination">
      <div class="dict-pagination-info">Показано ${from}–${to} из ${words.length} слов</div>
      <div class="dict-pagination-pages">
        <button class="dict-page-arrow" onclick="dictChangePage(-1)" ${dictPage<=1?'disabled':''}>‹</button>
        ${pages.map(page=>page==='...'?`<span class="dict-page-dots">…</span>`:`<button class="dict-page-btn ${dictPage===page?'active':''}" onclick="dictGoToPage(${page})">${page}</button>`).join('')}
        <button class="dict-page-arrow" onclick="dictChangePage(1)" ${dictPage>=totalPages?'disabled':''}>›</button>
      </div>
      <label class="dict-page-size">Показывать по: <select onchange="dictSetPageSize(this.value)">${DICT_PAGE_SIZES.map(size=>`<option value="${size}" ${dictPageSize===size?'selected':''}>${size}</option>`).join('')}</select></label>
    </div>`;
}

// ============ CONTROLS ============

function dictSearchWords(value){
  dictSearch=value;dictPage=1;dictRender();
  const input=document.querySelector('.dict-search');input?.focus();
  if(input)input.setSelectionRange(value.length,value.length);
}

function dictSetLevel(value){dictLevel=value;dictPage=1;dictRender();}
function dictSetFilter(value){dictFilter=value;dictPage=1;dictRender();}
function dictSetSort(value){dictSort=value;dictPage=1;dictRender();}
function dictSetView(value){dictView=value;dictRender();}
function dictSetPageSize(value){dictPageSize=Number(value)||10;dictPage=1;dictRender();}
function dictChangePage(delta){dictPage+=delta;dictRender();}
function dictGoToPage(page){dictPage=page;dictRender();}
function dictSwitchTab(tab){dictTab=tab;dictRender();}

function dictToggleDropdown(id){
  const menu=document.getElementById(id);if(!menu)return;
  document.querySelectorAll('.dict-dropdown-menu').forEach(item=>{if(item!==menu)item.classList.remove('show');});
  menu.classList.toggle('show');
}

// ============ SELECT WORDS ============

function dictToggleSelect(id,checked){
  if(checked)dictSelected.add(String(id));else dictSelected.delete(String(id));
  dictRender();
}

function dictSelectAll(checked){
  const words=dictGetFilteredWords(),start=(dictPage-1)*dictPageSize;
  words.slice(start,start+dictPageSize).forEach(w=>{if(checked)dictSelected.add(String(w.id));else dictSelected.delete(String(w.id));});
  dictRender();
}

// ============ FAVORITES ============

function dictToggleFavorite(id){Progress.toggleWordFavorite(id);dictRender();}

// ============ SPEECH ============

function dictSpeak(value){
  const text=decodeURIComponent(value);if(!text||!('speechSynthesis' in window))return;
  window.speechSynthesis.cancel();
  const utterance=new SpeechSynthesisUtterance(text);utterance.lang='ko-KR';utterance.rate=0.8;
  const settings=Progress.get().settings||{};
  if(settings.speechRate)utterance.rate=settings.speechRate;
  const voice=window.speechSynthesis.getVoices().find(v=>v.name===settings.speechVoice||v.lang==='ko-KR');
  if(voice)utterance.voice=voice;
  window.speechSynthesis.speak(utterance);
}

// ============ DELETE WORD ============

function dictDeleteWord(id){
  if(!confirm('Удалить это слово?'))return;
  Progress.deleteCustomWord(id);dictSelected.delete(String(id));dictRender();
}

// ============ ADD / EDIT WORD ============

function dictOpenForm(id=null){
  dictEditId=id;
  const word=id?dictGetWords().find(w=>String(w.id)===String(id)):null;
  if(id&&(!word||word.source!=='custom'))return;
  document.getElementById('dict-word-modal')?.remove();
  const modal=document.createElement('div');modal.id='dict-word-modal';
  modal.innerHTML=`
    <div class="card" style="width:100%;max-width:480px;max-height:90vh;overflow:auto;">
      <h2>${word?'Редактировать слово':'Новое слово'}</h2>
      <form onsubmit="dictSaveWord(event)">
        <div class="add-word-grid">
          <label>Корейский<input class="dict-field" name="ko" required value="${dictEscape(word?.ko||'')}" placeholder="학교"></label>
          <label>Ромадзи<input class="dict-field" name="rom" value="${dictEscape(word?.rom||'')}" placeholder="hakgyo"></label>
          <label style="grid-column:span 2;">Перевод<input class="dict-field" name="ru" required value="${dictEscape(word?.ru||'')}" placeholder="школа"></label>
          <label>Уровень<input class="dict-field" name="level" value="${dictEscape(word?.level||'')}" placeholder="1급"></label>
          <label>Часть речи<input class="dict-field" name="type" value="${dictEscape(word?.type||'')}" placeholder="Существительное"></label>
          <label style="grid-column:span 2;">Пример на корейском<input class="dict-field" name="exampleKo" value="${dictEscape(word?.example?.ko||'')}" placeholder="학교에 가요."></label>
          <label style="grid-column:span 2;">Перевод примера<input class="dict-field" name="exampleRu" value="${dictEscape(word?.example?.ru||'')}" placeholder="Я иду в школу."></label>
          <button class="btn" type="submit">${word?'Сохранить':'Добавить слово'}</button>
          <button class="btn ghost" type="button" onclick="dictCloseForm()">Отмена</button>
        </div>
      </form>
    </div>`;
  modal.addEventListener('click',e=>{if(e.target===modal)dictCloseForm();});
  document.body.appendChild(modal);
}

function dictSaveWord(event){
  event.preventDefault();
  const data=new FormData(event.target),ko=String(data.get('ko')||'').trim(),ru=String(data.get('ru')||'').trim();
  if(!ko||!ru)return;
  const word={
    ko,rom:String(data.get('rom')||'').trim(),ru,level:String(data.get('level')||'').trim(),type:String(data.get('type')||'').trim(),
    example:{ko:String(data.get('exampleKo')||'').trim(),ru:String(data.get('exampleRu')||'').trim()}
  };
  if(dictEditId)Progress.updateCustomWord(dictEditId,word);else Progress.addCustomWord(word);
  dictCloseForm();dictRender();
}

function dictCloseForm(){document.getElementById('dict-word-modal')?.remove();dictEditId=null;}

// ============ PRACTICE ============
function dictRenderPractice(){
  const modes = [
    {id:'listening',icon:'🎧',title:'Аудирование',desc:'Слушайте слова<br>и выбирайте правильный<br>ответ'},
    {id:'writing',icon:'✏️',title:'Письмо',desc:'Пишите слова<br>на корейском'},
    {id:'anagrams',icon:'🧩',title:'Анаграммы',desc:'Составьте слово<br>из букв'},
    {id:'cards',icon:'🃏',title:'Карточки',desc:'Вспоминайте перевод<br>и значение слов'},
    {id:'matching',icon:'🔗',title:'Соединение',desc:'Соединяйте слова<br>с переводом'},
    {id:'quiz',icon:'🏆',title:'Квиз',desc:'Проверьте свои<br>знания в тесте'}
  ];

  return `
    <div class="dict-practice-grid">
      ${modes.map(mode=>`
        <div class="dict-practice-card" data-mode="${mode.id}">
          <div class="dict-practice-icon">${mode.icon}</div>
          <div class="dict-practice-title">${mode.title}</div>
          <div class="dict-practice-desc">${mode.desc}</div>
          <button class="dict-practice-arrow" type="button" aria-label="${mode.title}">➜</button>
        </div>
      `).join('')}
    </div>`;
}