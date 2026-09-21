const defaultDifficulty = { level: 'mid', label: '중', adjustment: 0, note: 'AI가 균형 있게 논리를 검증합니다.' };
const state = { players: 3, names: [], topic: null, round: 1, sway: 50, turn: 0, history: [], locked: false, difficulty: defaultDifficulty };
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
let socket = null;
let onlineRoom = null;
let typingTimer = null;
let screenStream = null;
const screenPeers = new Map();
const screenStreams = new Map();
const screenStates = new Map();

function showScreen(name) { Object.values(screens).forEach(s => s.classList.toggle('active', s === screens[name])); window.scrollTo({ top: 0, behavior: 'smooth' }); }
function escapeHtml(value) { const el = document.createElement('div'); el.textContent = value; return el.innerHTML; }
function renderNames() { $('#nameFields').innerHTML = Array.from({ length: state.players }, (_, i) => `<input class="name-field" maxlength="16" placeholder="플레이어 ${i + 1} 이름" value="${escapeHtml(state.names[i] || '')}">`).join(''); }
function renderTopics() { $('#topicGrid').innerHTML = topics.map((t, i) => `<button class="topic-card" data-id="${t.id}"><span>0${i + 1} · ${t.tag}</span><h3>${t.title.replace('\n', '<br>')}</h3><p>${t.desc}</p><b>→</b></button>`).join(''); }
function renderTeam() {
  $('#playerCountLabel').textContent = String(state.players).padStart(2, '0');
  $('#teamList').innerHTML = state.names.map((name, i) => `<div class="team-member"><i>${i + 1}</i><span>${escapeHtml(name)}</span></div>`).join('');
  $('#livePlayerGrid').innerHTML = state.names.map((name, i) => { const draft = state.liveDrafts?.[name]; const text = draft || state.latestStatements?.[name] || (i === state.turn % state.players ? '지금 발언할 차례' : '발언을 기다리는 중'); return `<article class="live-player-card ${i === state.turn % state.players ? 'speaking' : ''}"><small>PLAYER ${String(i + 1).padStart(2, '0')}${draft ? ' · TYPING' : ''}</small><b>${escapeHtml(name)}</b><p class="${draft ? 'live-draft' : ''}">${escapeHtml(text)}</p></article>`; }).join('');
  $('#roundPips').innerHTML = Array.from({ length: 5 }, (_, i) => `<i class="${i < state.turn ? 'done' : ''}"></i>`).join('');
  $('#activeSpeakerName').textContent = state.names[state.turn % state.players] || '';
  $('#currentRound').textContent = String(Math.min(5, state.turn + 1)).padStart(2, '0');
  $('#turnsLeft').textContent = String(5 - state.turn).padStart(2, '0');
  $('#roundLabel').textContent = `ROUND ${String(Math.min(5, state.turn + 1)).padStart(2, '0')} / 05`;
}
function addMessage(role, content, label) { if (role === 'user') { state.latestStatements = state.latestStatements || {}; state.latestStatements[label] = content; } const item = document.createElement('article'); item.className = `message ${role}`; item.innerHTML = `<small>${escapeHtml(label)}</small><p>${escapeHtml(content)}</p>`; $('#chatLog').appendChild(item); $('#chatLog').scrollTop = $('#chatLog').scrollHeight; if (role === 'user') renderTeam(); }
function setSway(next, delta = 0) {
  state.sway = Math.max(5, Math.min(95, Math.round(next))); $('#swayNumber').textContent = state.sway; $('#swayFill').style.height = `${state.sway}%`;
  const title = state.sway >= 65 ? '팀이 주도 중' : state.sway <= 40 ? 'AI가 우세' : '균형 상태';
  $('#signalTitle').textContent = title;
  $('#signalText').textContent = delta > 0 ? `방금 발언으로 주도권이 +${delta} 이동했습니다.` : delta < 0 ? `주도권이 ${delta} 이동했습니다. 근거를 보강해 보세요.` : '좋은 근거로 심사위원을 설득하세요.';
}
function setDifficulty(difficulty) {
  state.difficulty = difficulty || state.difficulty;
  $('#difficultyLabel').textContent = state.difficulty.label;
  $('#difficultyLabel').className = state.difficulty.level;
  $('#difficultyNote').textContent = state.difficulty.note;
}
function resetGame(toLobby = true) { state.names = []; state.players = 3; state.topic = null; state.round = 1; state.sway = 50; state.turn = 0; state.history = []; state.latestStatements = {}; state.liveDrafts = {}; state.locked = false; renderNames(); document.querySelectorAll('.player-option').forEach(x => x.classList.toggle('active', x.dataset.players === '3')); $('#roundLabel').textContent = 'SETUP'; if (toLobby) showScreen('lobby'); }
function openStancePicker(topic) { pendingTopic = topic; const positions = topic.positions || ['찬성', '반대']; const buttons = document.querySelectorAll('.stance-options button'); buttons.forEach((button, index) => { button.dataset.stance = positions[index]; button.querySelector('span').textContent = positions[index]; button.querySelector('small').textContent = topic.positions ? '이쪽을 선택할래요' : index === 0 ? '이 주장에 동의해요' : '이 주장에 동의하지 않아요'; }); $('#stanceTitle').textContent = topic.title.replace('\n', ' '); $('#stanceModal').classList.add('open'); $('#stanceModal').setAttribute('aria-hidden', 'false'); }
function closeStancePicker() { $('#stanceModal').classList.remove('open'); $('#stanceModal').setAttribute('aria-hidden', 'true'); pendingTopic = null; }
function startGame(topic) {
  state.topic = topic; state.turn = 0; state.sway = 50; state.history = []; state.latestStatements = {}; state.liveDrafts = {}; state.locked = false;
  setDifficulty(defaultDifficulty);
  $('#gameTopicTitle').textContent = topic.title.replace('\n', ' '); $('#chatLog').innerHTML = ''; $('#livePill').textContent = 'AI'; $('#messageInput').disabled = false; $('#sendButton').disabled = false;
  renderTeam(); setSway(50); addMessage('ai', `오늘의 논제는 “${topic.title.replace('\n', ' ')}”입니다. 팀은 ${topic.playerStance}, 저는 ${topic.aiStance} 입장에서 시작하겠습니다. 첫 번째 주장을 들려주세요.`, 'THE JUDGE'); showScreen('game'); setTimeout(() => $('#messageInput').focus(), 300);
}
function finishGame() {
  state.locked = true; const win = state.sway >= 55;
  $('#finalScore').textContent = state.sway; $('#resultBadge').textContent = win ? 'PERSUADED' : 'RETHINK'; $('#resultBadge').className = `result-badge ${win ? 'win' : 'lose'}`;
  $('#resultTitle').innerHTML = win ? '당신의 팀은<br><em>설득에 성공했습니다.</em>' : 'AI의 판단을<br><em>바꾸지 못했습니다.</em>';
  $('#resultCopy').textContent = win ? '근거와 공감이 어우러진 주장이 심사위원의 판단을 움직였습니다.' : '좋은 시작이었습니다. 다음에는 반론과 구체적인 사례를 먼저 준비해 보세요.';
  $('#roundLabel').textContent = 'FINAL VERDICT'; showScreen('result');
}
async function submitArgument(message) {
  if (state.locked) return;
  if (onlineRoom) { state.locked = true; $('#messageInput').value = ''; resizeMessageInput(); $('#messageInput').disabled = true; $('#sendButton').disabled = true; socket.emit('room:argument', { code: onlineRoom.code, message }, result => { if (!result?.ok) { state.locked = false; syncOnlineTurn(); addMessage('ai', result?.error || '발언을 전송하지 못했습니다.', 'SYSTEM'); } }); return; }
  state.locked = true; const speaker = state.names[state.turn % state.players];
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
function broadcastTyping(text) { if (!onlineRoom?.game || state.locked) return; clearTimeout(typingTimer); typingTimer = setTimeout(() => socket.emit('room:typing', { code: onlineRoom.code, text }), 80); }
$('#messageInput').addEventListener('input', event => { resizeMessageInput(); broadcastTyping(event.target.value); });
$('#messageInput').addEventListener('keydown', event => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); $('#messageForm').requestSubmit(); } });
$('.player-picker').addEventListener('click', event => { const button = event.target.closest('button'); if (!button) return; state.players = Number(button.dataset.players); document.querySelectorAll('.player-option').forEach(x => x.classList.toggle('active', x === button)); renderNames(); });
$('#startButton').addEventListener('click', () => { if (onlineRoom && onlineRoom.hostId === socket.id) { showScreen('topic'); $('#roundLabel').textContent = 'CHOOSE A TOPIC'; return; } state.names = [...document.querySelectorAll('.name-field')].map((el, i) => el.value.trim() || `플레이어 ${i + 1}`); showScreen('topic'); $('#roundLabel').textContent = 'CHOOSE A TOPIC'; });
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
$('#stanceModal').addEventListener('click', event => { if (event.target === $('#stanceModal')) closeStancePicker(); const button = event.target.closest('[data-stance]'); if (!button || !pendingTopic) return; const playerStance = button.dataset.stance; const positions = pendingTopic.positions || ['찬성', '반대']; const aiStance = positions.find(position => position !== playerStance) || '반대'; const topic = { ...pendingTopic, playerStance, aiStance }; closeStancePicker(); if (onlineRoom) socket.emit('room:start', { code: onlineRoom.code, topic }, result => { if (!result?.ok) addMessage('ai', result?.error || '게임을 시작하지 못했습니다.', 'SYSTEM'); }); else startGame(topic); });
function syncOnlineTurn() { if (!onlineRoom?.game) return; const current = onlineRoom.players[onlineRoom.game.turn % onlineRoom.players.length]; const canSpeak = !onlineRoom.game.locked && current?.id === socket.id && onlineRoom.game.turn < 5; state.locked = !canSpeak; $('#messageInput').disabled = !canSpeak; $('#sendButton').disabled = !canSpeak; document.querySelectorAll('.team-member').forEach((member, index) => member.classList.toggle('online-active', onlineRoom.players[index]?.id === current?.id)); if (canSpeak) $('#messageInput').focus(); }
function applyRoom(room) { onlineRoom = { ...onlineRoom, ...room }; state.players = room.players.length; state.names = room.players.map(player => player.name); $('#modeLabel').textContent = `ROOM ${room.code}`; renderScreenTiles(); }
function renderScreenTiles() { const grid = $('#screenMirrorGrid'); if (!grid || !onlineRoom?.players) return; grid.innerHTML = onlineRoom.players.map(player => `<article class="screen-tile ${screenStates.get(player.id) ? 'sharing' : ''}" data-player-id="${player.id}"><video autoplay playsinline ${player.id === socket?.id ? 'muted' : ''}></video><div><b>${escapeHtml(player.name)}</b><span>${screenStates.get(player.id) ? '화면 공유 중' : '화면 대기 중'}</span></div></article>`).join(''); onlineRoom.players.forEach(player => { const stream = screenStreams.get(player.id); const video = grid.querySelector(`[data-player-id="${player.id}"] video`); if (stream && video) video.srcObject = stream; }); }
function sendScreenSignal(target, signal) { socket.emit('room:signal', { code: onlineRoom.code, target, signal }); }
function closeScreenConnection(connectionId) { const entry = screenPeers.get(connectionId); if (!entry) return; entry.pc.onicecandidate = null; entry.pc.ontrack = null; entry.pc.close(); screenPeers.delete(connectionId); }
function closeConnectionsForParticipant(id) { [...screenPeers.entries()].filter(([, entry]) => entry.ownerId === id).forEach(([connectionId]) => closeScreenConnection(connectionId)); }
async function shareScreenWith(target) { if (!screenStream || target === socket.id) return; const connectionId = `out:${socket.id}:${target}:${Date.now()}`; const pc = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] }); screenPeers.set(connectionId, { pc, ownerId: target }); screenStream.getTracks().forEach(track => pc.addTrack(track, screenStream)); pc.onicecandidate = event => { if (event.candidate) sendScreenSignal(target, { kind: 'candidate', connectionId, candidate: event.candidate }); }; const offer = await pc.createOffer(); await pc.setLocalDescription(offer); sendScreenSignal(target, { kind: 'offer', connectionId, sdp: offer }); }
async function startScreenShare() { if (!onlineRoom?.game) return; if (!navigator.mediaDevices?.getDisplayMedia) { addMessage('ai', '이 브라우저는 화면 공유를 지원하지 않습니다.', 'SYSTEM'); return; } try { screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: false }); screenStreams.set(socket.id, screenStream); screenStates.set(socket.id, true); renderScreenTiles(); socket.emit('room:screen-state', { code: onlineRoom.code, sharing: true }); $('#screenShareButton').textContent = '화면 공유 중지'; screenStream.getVideoTracks()[0].addEventListener('ended', stopScreenShare); await Promise.all(onlineRoom.players.map(player => shareScreenWith(player.id))); } catch (error) { if (error.name !== 'AbortError') addMessage('ai', '화면 공유를 시작하지 못했습니다.', 'SYSTEM'); } }
function stopScreenShare() { if (!screenStream) return; screenStream.getTracks().forEach(track => track.stop()); screenStream = null; screenStreams.delete(socket.id); screenStates.set(socket.id, false); [...screenPeers.entries()].filter(([connectionId]) => connectionId.startsWith(`out:${socket.id}:`)).forEach(([connectionId]) => closeScreenConnection(connectionId)); renderScreenTiles(); if (onlineRoom) socket.emit('room:screen-state', { code: onlineRoom.code, sharing: false }); $('#screenShareButton').textContent = '내 화면 공유'; }
async function handleScreenSignal(from, signal) { if (!onlineRoom?.game) return; if (signal.kind === 'offer') { const pc = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] }); screenPeers.set(signal.connectionId, { pc, ownerId: from }); pc.onicecandidate = event => { if (event.candidate) sendScreenSignal(from, { kind: 'candidate', connectionId: signal.connectionId, candidate: event.candidate }); }; pc.ontrack = event => { screenStreams.set(from, event.streams[0]); screenStates.set(from, true); renderScreenTiles(); }; await pc.setRemoteDescription(signal.sdp); const answer = await pc.createAnswer(); await pc.setLocalDescription(answer); sendScreenSignal(from, { kind: 'answer', connectionId: signal.connectionId, sdp: answer }); return; } const entry = screenPeers.get(signal.connectionId); if (!entry) return; if (signal.kind === 'answer') await entry.pc.setRemoteDescription(signal.sdp); if (signal.kind === 'candidate') { try { await entry.pc.addIceCandidate(signal.candidate); } catch (_) {} } }
function setupOnlineRoom() {
  const panel = document.createElement('div'); panel.className = 'online-room'; panel.innerHTML = '<b>ONLINE ROOM · 최대 4명</b><div class="online-actions"><button type="button" id="createRoomButton">방 만들기</button><button type="button" id="joinRoomButton">방 참가</button></div><div class="online-join"><input id="roomCodeInput" inputmode="numeric" maxlength="6" placeholder="6자리 방 코드"><button type="button" id="joinCodeButton">입장</button></div><p id="roomStatus"></p>'; $('#startButton').insertAdjacentElement('afterend', panel);
  socket = io();
  socket.on('room:state', room => { if (!onlineRoom || room.code !== onlineRoom.code) return; applyRoom(room); const isHost = room.hostId === socket.id; $('#roomStatus').textContent = isHost ? `방 코드 ${room.code} · 참가자 ${room.players.length}/4명` : `방 코드 ${room.code} · 방장이 시작할 때까지 기다리는 중`; $('#startButton').style.display = isHost ? '' : 'none'; });
  socket.on('room:started', room => { applyRoom(room); onlineRoom.game = room.game; startGame(room.game.topic); syncOnlineTurn(); });
  socket.on('room:message', message => { addMessage(message.role, message.content, message.label); });
  socket.on('room:typing', ({ id, text }) => { const player = onlineRoom?.players.find(item => item.id === id); if (!player) return; state.liveDrafts = state.liveDrafts || {}; state.liveDrafts[player.name] = text; renderTeam(); });
  socket.on('room:signal', ({ from, signal }) => { handleScreenSignal(from, signal); });
  socket.on('room:screen-state', ({ id, sharing }) => { screenStates.set(id, sharing); if (!sharing) { screenStreams.delete(id); closeConnectionsForParticipant(id); } renderScreenTiles(); });
  socket.on('room:update', room => { applyRoom(room); onlineRoom.game = room.game; state.turn = room.game.turn; setSway(room.game.sway); setDifficulty(room.game.difficulty); renderTeam(); if (room.game.turn >= 5) setTimeout(finishGame, 850); else syncOnlineTurn(); });
  $('#createRoomButton').addEventListener('click', () => { const name = $('.name-field')?.value.trim() || '방장'; socket.emit('room:create', { name }, result => { if (!result?.ok) return; applyRoom(result.room); $('#roomStatus').textContent = `방 코드 ${result.room.code} · 친구에게 이 코드를 공유한 뒤, 위의 입장 버튼으로 주제를 고르세요`; $('#startButton').textContent = '주제 선택하기'; }); });
  $('#joinCodeButton').addEventListener('click', () => { const code = $('#roomCodeInput').value.trim(); const name = $('.name-field')?.value.trim() || '참가자'; if (code.length !== 6) { $('#roomStatus').textContent = '6자리 방 코드를 입력하세요.'; return; } socket.emit('room:join', { code, name }, result => { if (!result?.ok) { $('#roomStatus').textContent = result?.error || '입장하지 못했습니다.'; return; } applyRoom(result.room); $('#roomStatus').textContent = `방 코드 ${result.room.code} · 방장이 시작할 때까지 기다리는 중`; $('#startButton').style.display = 'none'; }); });
  $('#joinRoomButton').addEventListener('click', () => $('#roomCodeInput').focus());
}
function setupLivePlayerGrid() { const grid = document.createElement('section'); grid.id = 'livePlayerGrid'; grid.className = 'live-player-grid'; $('.game-header').insertAdjacentElement('afterend', grid); const mirror = document.createElement('section'); mirror.className = 'screen-mirror'; mirror.innerHTML = '<div class="screen-mirror-heading"><div><b>LIVE SCREENS</b><span>참가자가 허용한 화면만 공유됩니다</span></div><button type="button" id="screenShareButton">내 화면 공유</button></div><div id="screenMirrorGrid" class="screen-mirror-grid"></div>'; grid.insertAdjacentElement('afterend', mirror); $('#screenShareButton').addEventListener('click', () => screenStream ? stopScreenShare() : startScreenShare()); }
chooseDailyTopics(); renderNames(); renderTopics(); setupLivePlayerGrid(); setupOnlineRoom();
