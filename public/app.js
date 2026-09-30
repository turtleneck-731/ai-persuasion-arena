const defaultDifficulty = { level: 'mid', label: '중', adjustment: 0, note: 'AI가 균형 있게 논리를 검증합니다.' };
const state = { names: [], topic: null, round: 1, sway: 50, turn: 0, history: [], locked: false, difficulty: defaultDifficulty };
const topics = [
  { id: 'remote', title: '주 4일제는\n확대되어야 한다', tag: 'WORK / SOCIETY', desc: '생산성과 삶의 균형 사이, 일하는 방식의 미래는?' },
  { id: 'ai', title: 'AI에게 중요한\n결정을 맡겨도 될까?', tag: 'TECH / ETHICS', desc: '효율과 책임 사이에서 인간은 어디까지 맡길 수 있을까?' },
  { id: 'climate', title: '기후 위기,\n개인도 책임져야 할까?', tag: 'EARTH / FUTURE', desc: '작은 행동이 거대한 변화를 만들 수 있을까?' },
  { id: 'school', title: '시험 없는 학교는\n가능한가?', tag: 'EDU / CULTURE', desc: '평가와 성장, 교육의 기준을 다시 생각해 봅니다.' },
  { id: 'basic-income', title: '기본소득은\n모두에게 필요할까?', tag: 'ECONOMY / POLICY', desc: '안전망과 노동 의욕 사이의 균형을 토론합니다.' },
  { id: 'social-media', title: '청소년의 SNS는\n시간 제한이 필요할까?', tag: 'CULTURE / HEALTH', desc: '표현의 자유와 디지털 웰빙 중 무엇을 우선할까요?' },
  { id: 'space', title: '우주 탐사보다\n지구 문제를 먼저 해결해야 할까?', tag: 'SCIENCE / FUTURE', desc: '한정된 자원을 어디에 써야 하는지 고민합니다.' },
  { id: 'pets', title: '반려동물은\n가족과 같은 권리를 가져야 할까?', tag: 'LIFE / ETHICS', desc: '돌봄, 책임, 권리의 경계를 함께 살펴봅니다.' },
  { id: 'city', title: '도심의 자동차는\n더 강하게 제한해야 할까?', tag: 'CITY / ENVIRONMENT', desc: '이동의 편의와 공공 공간의 가치를 비교합니다.' },
  { id: 'university', title: '대학 등록금은\n전면 무상이어야 할까?', tag: 'EDU / ECONOMY', desc: '교육 기회와 재정 부담의 해법을 논의합니다.' },
  { id: 'remote-work', title: '재택근무는\n기본 선택권이어야 할까?', tag: 'WORK / TECHNOLOGY', desc: '협업 효율과 개인의 자율성 사이를 따져 봅니다.' },
  { id: 'voting', title: '투표 연령을\n16세로 낮춰야 할까?', tag: 'SOCIETY / DEMOCRACY', desc: '정치 참여의 기준과 세대 대표성을 토론합니다.' }
];
topics.splice(0, topics.length,
  { id: 'alien-exists', title: '👽 외계인은 존재할까?', tag: 'MYSTERY / SCIENCE', desc: '우주 어딘가의 생명에 대해 가볍게 상상해 봐요.', positions: ['존재한다', '존재하지 않는다'] },
  { id: 'memory', title: '🧠 인간의 기억은 믿을 수 있을까?', tag: 'MIND / LIFE', desc: '내가 기억하는 일은 얼마나 정확할까요?', positions: ['믿을 수 있다', '믿기 어렵다'] },
  { id: 'robot-emotion', title: '🤖 로봇도 감정을 가질 수 있을까?', tag: 'TECH / HEART', desc: '감정의 기준이 무엇인지 생각해 봅니다.', positions: ['감정이 있다', '감정이 없다'] },
  { id: 'cat-dog', title: '🐱 고양이 vs 강아지', tag: 'LIFE / FUN', desc: '최고의 반려동물을 유쾌하게 설득해 봐요.', positions: ['고양이', '강아지'] },
  { id: 'art-skill', title: '🎨 예술은 잘 그리는 것이 중요한가?', tag: 'ART / CULTURE', desc: '기술과 표현 중 무엇이 더 중요할까요?', positions: ['중요하다', '중요하지 않다'] },
  { id: 'money-happiness', title: '💰 돈이 행복을 살 수 있을까?', tag: 'LIFE / VALUES', desc: '행복에 필요한 것들을 함께 따져 봅니다.', positions: ['살 수 있다', '살 수 없다'] },
  { id: 'ghost', title: '👻 귀신은 존재할까?', tag: 'MYSTERY / FUN', desc: '믿음과 경험에 관한 흥미로운 질문입니다.', positions: ['존재한다', '존재하지 않는다'] },
  { id: 'dinosaur', title: '🦖 공룡이 살아있다면 인간과 공존할 수 있을까?', tag: 'IMAGINATION / FUTURE', desc: '상상 속 현실을 함께 만들어 봐요.', positions: ['공존 가능', '공존 불가'] },
  { id: 'game-art', title: '🎮 게임은 예술인가?', tag: 'GAME / CULTURE', desc: '게임이 주는 경험과 표현을 이야기합니다.', positions: ['예술이다', '예술이 아니다'] },
  { id: 'pineapple-pizza', title: '🍕 파인애플 피자는 맛있는가?', tag: 'FOOD / FUN', desc: '가장 친숙하고 치열한 음식 토론입니다.', positions: ['맛있다', '맛없다'] },
  { id: 'love-fate', title: '❤️ 사랑에는 운명이 있을까?', tag: 'LOVE / LIFE', desc: '우연과 선택 중 무엇이 더 클까요?', positions: ['운명이 있다', '운명은 없다'] },
  { id: 'alien-visit', title: '🛸 외계인이 지구에 온다면 어떻게 해야 할까?', tag: 'IMAGINATION / SOCIETY', desc: '인류의 첫 대응을 자유롭게 상상해 봐요.', positions: ['환영한다', '경계한다'] }
);
let pendingTopic = null;
let topicRefreshCount = 0;
let activeTopics = [];
function dateSeed() { const now = new Date(); return Number(`${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`); }
function seededShuffle(items, seed) { const result = [...items]; let value = seed; for (let i = result.length - 1; i > 0; i -= 1) { value = (value * 1664525 + 1013904223) >>> 0; const j = value % (i + 1); [result[i], result[j]] = [result[j], result[i]]; } return result; }
function chooseDailyTopics() { activeTopics = seededShuffle(topics, dateSeed() + topicRefreshCount * 9973).slice(0, Math.min(4, topics.length)); }
const $ = selector => document.querySelector(selector);
const screens = { lobby: $('#lobbyScreen'), topic: $('#topicScreen'), game: $('#gameScreen'), result: $('#resultScreen') };
function showScreen(name) { Object.values(screens).forEach(s => s.classList.toggle('active', s === screens[name])); window.scrollTo({ top: 0, behavior: 'smooth' }); }
function escapeHtml(value) { const el = document.createElement('div'); el.textContent = value; return el.innerHTML; }
function renderNames() { $('#nameFields').innerHTML = `<input class="name-field" maxlength="16" placeholder="플레이어 이름" value="${escapeHtml(state.names[0] || '')}">`; }
function renderTopics() { $('#topicGrid').innerHTML = topics.map((t, i) => `<button class="topic-card" data-id="${t.id}"><span>0${i + 1} · ${t.tag}</span><h3>${t.title.replace('\n', '<br>')}</h3><p>${t.desc}</p><b>→</b></button>`).join(''); }
function renderTeam() {
  $('.sway-labels span:last-child').textContent = 'YOU';
  const name = state.names[0] || '';
  $('#teamList').innerHTML = `<div class="team-member"><i>1</i><span>${escapeHtml(name)}</span></div>`;
  $('#roundPips').innerHTML = Array.from({ length: 5 }, (_, i) => `<i class="${i < state.turn ? 'done' : ''}"></i>`).join('');
  $('#activeSpeakerName').textContent = state.names[0] || '';
  $('#currentRound').textContent = String(Math.min(5, state.turn + 1)).padStart(2, '0');
  $('#turnsLeft').textContent = String(5 - state.turn).padStart(2, '0');
  $('#roundLabel').textContent = `ROUND ${String(Math.min(5, state.turn + 1)).padStart(2, '0')} / 05`;
}
function addMessage(role, content, label) { if (role === 'user') { state.latestStatements = state.latestStatements || {}; state.latestStatements[label] = content; } const item = document.createElement('article'); item.className = `message ${role}`; item.innerHTML = `<small>${escapeHtml(label)}</small><p>${escapeHtml(content)}</p>`; $('#chatLog').appendChild(item); $('#chatLog').scrollTop = $('#chatLog').scrollHeight; if (role === 'user') renderTeam(); }
function updateArenaBattle(sway) {
  const battle = $('#arenaBattle');
  if (!battle) return;
  const aiScore = 100 - sway;
  battle.dataset.leading = sway >= 58 ? 'player' : sway <= 42 ? 'ai' : 'even';
  $('#playerMomentum').style.width = `${sway}%`;
  $('#aiMomentum').style.width = `${aiScore}%`;
  $('#playerBoutScore').textContent = String(sway).padStart(2, '0');
  $('#aiBoutScore').textContent = String(aiScore).padStart(2, '0');
  $('#boutCallout').textContent = sway >= 68 ? 'YOUR COMBO IS LANDING' : sway <= 32 ? 'AI IS PRESSING FORWARD' : 'A CLOSE FIGHT';
}
function setArenaMood(sway) {
  const difference = sway - 50;
  document.body.dataset.mood = difference >= 8 ? 'player' : difference <= -8 ? 'ai' : 'neutral';
  document.body.style.setProperty('--mood-strength', String(Math.min(0.82, Math.abs(difference) / 45)));
}
function setSway(next, delta = 0) {
  state.sway = Math.max(5, Math.min(95, Math.round(next))); setArenaMood(state.sway); updateArenaBattle(state.sway); $('#swayNumber').textContent = state.sway; $('#swayFill').style.height = `${state.sway}%`;
  const title = state.sway >= 65 ? '당신이 주도 중' : state.sway <= 40 ? 'AI가 우세' : '균형 상태';
  $('#signalTitle').textContent = title;
  $('#signalText').textContent = delta > 0 ? `방금 발언으로 주도권이 +${delta} 이동했습니다.` : delta < 0 ? `주도권이 ${delta} 이동했습니다. 근거를 보강해 보세요.` : '좋은 근거로 심사위원을 설득하세요.';
}
function setDifficulty(difficulty) {
  state.difficulty = difficulty || state.difficulty;
  $('#difficultyLabel').textContent = state.difficulty.label;
  $('#difficultyLabel').className = state.difficulty.level;
  $('#difficultyNote').textContent = state.difficulty.note;
}
function resetGame(toLobby = true) { state.names = []; state.topic = null; state.round = 1; state.sway = 50; state.turn = 0; state.history = []; state.latestStatements = {}; state.locked = false; setArenaMood(50); renderNames(); $('#roundLabel').textContent = 'SETUP'; if (toLobby) showScreen('lobby'); }
function openStancePicker(topic) { pendingTopic = topic; const positions = topic.positions || ['찬성', '반대']; const buttons = document.querySelectorAll('.stance-options button'); buttons.forEach((button, index) => { button.dataset.stance = positions[index]; button.querySelector('span').textContent = positions[index]; button.querySelector('small').textContent = topic.positions ? '이쪽을 선택할래요' : index === 0 ? '이 주장에 동의해요' : '이 주장에 동의하지 않아요'; }); $('#stanceTitle').textContent = topic.title.replace('\n', ' '); $('#stanceModal').classList.add('open'); $('#stanceModal').setAttribute('aria-hidden', 'false'); }
function closeStancePicker() { $('#stanceModal').classList.remove('open'); $('#stanceModal').setAttribute('aria-hidden', 'true'); pendingTopic = null; }
function startGame(topic) {
  state.topic = topic; state.turn = 0; state.sway = 50; state.history = []; state.latestStatements = {}; state.liveDrafts = {}; state.locked = false;
  setDifficulty(defaultDifficulty);
  $('#gameTopicTitle').textContent = topic.title.replace('\n', ' '); $('#chatLog').innerHTML = ''; $('#livePill').textContent = 'AI'; $('#messageInput').disabled = false; $('#sendButton').disabled = false;
  renderTeam(); setSway(50); addMessage('ai', `오늘의 논제는 “${topic.title.replace('\n', ' ')}”입니다. 당신은 ${topic.playerStance}, 저는 ${topic.aiStance} 입장에서 시작하겠습니다. 첫 번째 주장을 들려주세요.`, 'THE JUDGE'); showScreen('game'); setTimeout(() => $('#messageInput').focus(), 300);
}
function finishGame() {
  state.locked = true; const win = state.sway >= 55;
  $('#finalScore').textContent = state.sway; $('#resultBadge').textContent = win ? 'PERSUADED' : 'RETHINK'; $('#resultBadge').className = `result-badge ${win ? 'win' : 'lose'}`;
  $('#resultTitle').innerHTML = win ? '당신은<br><em>설득에 성공했습니다.</em>' : 'AI의 판단을<br><em>바꾸지 못했습니다.</em>';
  $('#resultCopy').textContent = win ? '근거와 공감이 어우러진 주장이 심사위원의 판단을 움직였습니다.' : '좋은 시작이었습니다. 다음에는 반론과 구체적인 사례를 먼저 준비해 보세요.';
  $('#roundLabel').textContent = 'FINAL VERDICT'; showScreen('result');
}
async function submitArgument(message) {
  if (state.locked) return;
  state.locked = true; const speaker = state.names[0];
  addMessage('user', message, speaker); state.history.push({ role: 'user', content: message }); $('#messageInput').value = ''; resizeMessageInput(); $('#messageInput').disabled = true; $('#sendButton').disabled = true;
  const pending = document.createElement('article'); pending.className = 'message ai pending'; pending.id = 'pending'; pending.innerHTML = '<small>THE JUDGE</small><p>판단을 정리하고 있습니다…</p>'; $('#chatLog').appendChild(pending); $('#chatLog').scrollTop = $('#chatLog').scrollHeight;
  try {
    const response = await fetch('/api/ai/respond', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ topic: state.topic, message, history: state.history, turn: state.turn, sway: state.sway }) });
    const data = await response.json(); if (!response.ok) throw new Error(data.error || '요청에 실패했습니다.');
    $('#pending')?.remove(); addMessage('ai', data.reply, `THE JUDGE · ${data.mode === 'live' ? 'LIVE AI' : 'MOCK AI'}`); state.history.push({ role: 'assistant', content: data.reply }); $('#livePill').textContent = data.mode === 'live' ? 'LIVE' : 'MOCK';
    setSway(state.sway + data.delta, data.delta); setDifficulty(data.difficulty); state.turn += 1; renderTeam();
    $('#coachText').textContent = state.sway >= 65 ? '좋습니다. 이제 예상되는 반론을 먼저 인정하고 더 강한 근거를 덧붙이세요.' : '상대가 납득할 수 있는 사례와 실행 방법을 연결해 보세요.';
    if (state.turn >= 5) setTimeout(finishGame, 850); else { state.locked = false; $('#messageInput').disabled = false; $('#sendButton').disabled = false; $('#messageInput').focus(); }
  } catch (error) { $('#pending')?.remove(); addMessage('ai', error.message, 'SYSTEM'); state.locked = false; $('#messageInput').disabled = false; $('#sendButton').disabled = false; }
}

function resizeMessageInput() { const input = $('#messageInput'); input.style.height = 'auto'; input.style.height = `${Math.min(input.scrollHeight, 124)}px`; }
$('#messageInput').addEventListener('input', resizeMessageInput);
$('#messageInput').addEventListener('keydown', event => { if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) { event.preventDefault(); $('#messageForm').requestSubmit(); } });
$('#startButton').addEventListener('click', () => { state.names = [$('.name-field').value.trim() || '플레이어']; showScreen('topic'); $('#roundLabel').textContent = 'CHOOSE A TOPIC'; });
$('#topicGrid').addEventListener('click', event => { const card = event.target.closest('.topic-card'); if (card) openStancePicker(activeTopics.find(t => t.id === card.dataset.id)); });
$('#messageForm').addEventListener('submit', event => { event.preventDefault(); const input = $('#messageInput'); if (input.value.trim()) submitArgument(input.value.trim()); });
$('#resetButton').addEventListener('click', () => resetGame()); $('#brandHome').addEventListener('click', () => resetGame()); $('#playAgainButton').addEventListener('click', () => { state.topic = null; showScreen('topic'); $('#roundLabel').textContent = 'CHOOSE A TOPIC'; });
$('#reviewButton').addEventListener('click', () => { showScreen('game'); $('#messageInput').disabled = true; $('#sendButton').disabled = true; });
const difficultyIndicator = document.createElement('div');
difficultyIndicator.className = 'difficulty-indicator';
difficultyIndicator.innerHTML = '<span>AI DIFFICULTY</span><b id="difficultyLabel">중</b><small id="difficultyNote">AI가 균형 있게 논리를 검증합니다.</small>';
$('.coach-note').before(difficultyIndicator);
function renderTopics() { $('#topicGrid').innerHTML = activeTopics.map((t, i) => `<button class="topic-card" data-id="${t.id}"><span>0${i + 1} · ${t.tag}</span><h3>${t.title.replace('\n', '<br>')}</h3><p>${t.desc}</p><b>→</b></button>`).join(''); $('#dailyTopicNote').textContent = `${new Date().toLocaleDateString('ko-KR', { month: 'long', day: 'numeric' })}의 추천 주제`; }
$('#refreshTopics').addEventListener('click', () => { topicRefreshCount += 1; chooseDailyTopics(); renderTopics(); });
$('#customTopicForm').addEventListener('submit', event => { event.preventDefault(); const input = $('#customTopicInput'); const title = input.value.trim(); if (!title) { input.focus(); return; } openStancePicker({ id: `custom-${Date.now()}`, title, tag: 'YOUR TOPIC', desc: '참가자가 직접 정한 토론 주제입니다.' }); });
$('#stanceClose').addEventListener('click', closeStancePicker);
$('#stanceModal').addEventListener('click', event => { if (event.target === $('#stanceModal')) closeStancePicker(); const button = event.target.closest('[data-stance]'); if (!button || !pendingTopic) return; const playerStance = button.dataset.stance; const positions = pendingTopic.positions || ['찬성', '반대']; const aiStance = positions.find(position => position !== playerStance) || '반대'; const topic = { ...pendingTopic, playerStance, aiStance }; closeStancePicker(); startGame(topic); });
$('#stanceModal p:not(.eyebrow)').textContent = '첫 입장은 무엇인가요? AI 심사위원은 반드시 반대 입장에서 시작합니다.';
function setupArenaBattle() {
  const battle = document.createElement('section');
  battle.id = 'arenaBattle';
  battle.className = 'arena-battle';
  battle.setAttribute('aria-label', 'AI 심사위원과의 복싱 대결 현황');
  battle.innerHTML = `<div class="bout-heading"><span>PERSUASION BOUT</span><b id="boutCallout">A CLOSE FIGHT</b><span>ROUND BY ROUND</span></div><div class="boxing-ring"><div class="ring-rope rope-one"></div><div class="ring-rope rope-two"></div><div class="ring-rope rope-three"></div><div class="ring-floor"></div><div class="fighter player-fighter"><div class="fighter-label"><span>PLAYER</span><b id="playerBoutScore">50</b></div><div class="fighter-body"><i class="head"></i><i class="torso"></i><i class="arm arm-left"></i><i class="arm arm-right"></i><i class="glove glove-left"></i><i class="glove glove-right"></i><i class="leg leg-left"></i><i class="leg leg-right"></i></div></div><div class="versus-mark">VS</div><div class="fighter ai-fighter"><div class="fighter-label"><span>AI JUDGE</span><b id="aiBoutScore">50</b></div><div class="fighter-body"><i class="head">AI</i><i class="torso"></i><i class="arm arm-left"></i><i class="arm arm-right"></i><i class="glove glove-left"></i><i class="glove glove-right"></i><i class="leg leg-left"></i><i class="leg leg-right"></i></div></div></div><div class="bout-momentum"><div class="momentum-labels"><span>AI PRESSURE</span><span>YOUR MOMENTUM</span></div><div class="momentum-track"><i id="aiMomentum"></i><b></b><em id="playerMomentum"></em></div></div>`;
  $('.game-header').insertAdjacentElement('afterend', battle);
}
setupArenaBattle(); setArenaMood(50); updateArenaBattle(50); chooseDailyTopics(); renderNames(); renderTopics();
