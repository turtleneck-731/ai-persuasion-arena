const defaultDifficulty = { level: 'mid', label: '중', adjustment: 0, note: 'AI가 균형 있게 논리를 검증합니다.' };
const state = { names: [], topic: null, round: 1, sway: 50, turn: 0, history: [], locked: false, difficulty: defaultDifficulty, voiceOutput: true, lastAiReply: '', lastAiEmotion: 'neutral' };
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
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const speechRecognition = SpeechRecognition ? new SpeechRecognition() : null;
let recognitionActive = false;
let recognitionStarting = false;
let recognitionSubmitAfterStop = false;
let recognitionBaseValue = '';
let recognitionErrorMessage = '';
let speechRequestId = 0;
let aiAudio = null;
let aiAudioContext = null;
let aiAudioFrameId = 0;
let aiAudioUrl = '';
let portraitRequestId = 0;
let micStream = null;
let micAudioContext = null;
let micAnalyser = null;
let micSource = null;
let micFrameId = 0;
let speechBoundaryTimer = 0;
function showScreen(name) { Object.values(screens).forEach(s => s.classList.toggle('active', s === screens[name])); document.body.dataset.screen = name; window.scrollTo({ top: 0, behavior: 'smooth' }); }
function escapeHtml(value) { const el = document.createElement('div'); el.textContent = value; return el.innerHTML; }
function renderNames() { $('#nameFields').innerHTML = `<input class="name-field" maxlength="16" placeholder="플레이어 이름" value="${escapeHtml(state.names[0] || '')}">`; }
function renderTopics() { $('#topicGrid').innerHTML = topics.map((t, i) => `<button class="topic-card" data-id="${t.id}"><span>0${i + 1} · ${t.tag}</span><h3>${t.title.replace('\n', '<br>')}</h3><p>${t.desc}</p><b>→</b></button>`).join(''); }
function renderTeam() {
  $('.sway-labels span:last-child').textContent = 'YOU';
  $('#roundPips').innerHTML = Array.from({ length: 5 }, (_, i) => `<i class="${i < state.turn ? 'done' : ''}"></i>`).join('');
  $('#activeSpeakerName').textContent = state.names[0] || '';
  $('#currentRound').textContent = String(Math.min(5, state.turn + 1)).padStart(2, '0');
  $('#turnsLeft').textContent = String(5 - state.turn).padStart(2, '0');
  $('#roundLabel').textContent = `ROUND ${String(Math.min(5, state.turn + 1)).padStart(2, '0')} / 05`;
}
function chooseAiExpression(content, delta) {
  const reactions = [
    { expression: 'empathetic', caption: '그 마음은 이해해요', pattern: /외롭|고통|상처|부담|힘든|돌봄|마음이|불안/ },
    { expression: 'frustrated', caption: '여기엔 빈틈이 있어요', pattern: /모순|앞뒤가 맞지|근거가 부족|성립하지 않|설명되지 않/ },
    { expression: 'impressed', caption: '꽤 설득력 있는 근거예요', pattern: /정확히 짚|핵심을 짚|설득력|날카롭|인상적|좋은 근거/ },
    { expression: 'amused', caption: '재미있는 관점이네요', pattern: /재치|재미있|웃기|흥미롭|비유/ },
    { expression: 'confused', caption: '조금 더 구체적으로 듣고 싶어요', pattern: /애매|불분명|모호|무슨 뜻|구체적으로|정의가/ },
    { expression: 'concerned', caption: '잠깐 걱정돼요', pattern: /위험|문제|피해|어렵|걱정|불안|손해|안전/ },
    { expression: 'happy', caption: '그 점은 좋네요', pattern: /좋|도움|이점|장점|함께|공감|동의|맞아요/ },
    { expression: 'curious', caption: '더 듣고 싶어요', pattern: /\?|까요|인가요|무엇|어떻게|왜 / },
    { expression: 'surprised', caption: '오, 예상 밖이에요', pattern: /놀랍|처음|새롭|예상|반전|뜻밖/ }
  ];
  const matchedReaction = reactions.find(reaction => reaction.pattern.test(content));
  const expression = /판단을 정리|논리를 살펴/.test(content) ? 'thinking' : matchedReaction?.expression || (delta >= 5 ? 'surprised' : delta <= -2 ? 'confident' : ['skeptical', 'thinking', 'confident'][state.turn % 3]);
  const captions = {
    confident: ['반론에 자신 있어요', '제 생각은 달라요', '근거를 따져볼게요'],
    empathetic: ['그 마음은 이해해요', '그런 걱정이 들 수 있죠'],
    frustrated: ['여기엔 빈틈이 있어요', '이 부분은 다시 따져봐야 해요'],
    impressed: ['꽤 설득력 있는 근거예요', '핵심을 잘 짚었네요'],
    amused: ['재미있는 관점이네요', '그 비유는 기억에 남아요'],
    confused: ['조금 더 구체적으로 듣고 싶어요', '이 부분을 다시 설명해 주세요'],
    concerned: ['잠깐 걱정돼요', '이 점은 우려돼요'],
    curious: ['더 듣고 싶어요', '흥미로운 질문이에요'],
    happy: ['그 점은 좋네요', '그 생각은 이해해요'],
    surprised: ['오, 예상 밖이에요', '그건 새롭네요'],
    skeptical: ['정말 그럴까요?', '그 근거는 충분할까요?'],
    thinking: ['논리를 살펴볼게요', '잠시 생각해 볼게요']
  };
  const options = captions[expression] || captions.confident;
  const captionIndex = state.turn % options.length;
  return { expression, caption: options[captionIndex] };
}
function setJudgeFace(reaction, speaking = false) {
  const face = $('#judgeFace');
  face.dataset.expression = reaction.expression;
  face.classList.toggle('speaking', speaking);
  $('#judgeFaceCaption').textContent = reaction.caption;
}
function addMessage(role, content, label, delta = 0, emotion = '') {
  if (role === 'user') { state.latestStatements = state.latestStatements || {}; state.latestStatements[label] = content; }
  const item = document.createElement('article');
  item.className = `message ${role}`;
  if (role === 'ai') {
    const reaction = chooseAiExpression(content, delta);
    if (emotion) {
      state.lastAiEmotion = emotion;
      reaction.expression = emotion;
      reaction.caption = `${emotion === 'angry' ? '화가 난' : '감정'} 목소리로 답변합니다`;
    } else {
      const speechEmotion = {
        frustrated: 'angry',
        skeptical: 'confident',
        thinking: 'curious',
        surprised: 'surprised',
        happy: 'happy',
        concerned: 'concerned',
        empathetic: 'empathetic',
        amused: 'happy',
        impressed: 'confident',
        confused: 'curious',
        curious: 'curious',
        confident: 'confident'
      };
      state.lastAiEmotion = speechEmotion[reaction.expression] || 'neutral';
    }
    setJudgeFace(reaction);
    $('#judgeReplyText').textContent = content;
    item.innerHTML = `<small>${escapeHtml(label)}</small><p>${escapeHtml(content)}</p>`;
  } else {
    item.innerHTML = `<small>${escapeHtml(label)}</small><p>${escapeHtml(content)}</p>`;
  }
  $('#chatLog').appendChild(item);
  $('#chatLog').scrollTop = $('#chatLog').scrollHeight;
  if (role === 'user') renderTeam();
}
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
  state.sway = Math.max(5, Math.min(95, Math.round(next))); setArenaMood(state.sway); updateArenaBattle(state.sway); updateMessageScale(state.sway); $('#swayNumber').textContent = state.sway; $('#swayFill').style.height = `${state.sway}%`;
  const title = state.sway >= 65 ? '당신이 주도 중' : state.sway <= 40 ? 'AI가 우세' : '균형 상태';
  $('#signalTitle').textContent = title;
  $('#signalText').textContent = delta > 0 ? `방금 발언으로 주도권이 +${delta} 이동했습니다.` : delta < 0 ? `주도권이 ${delta} 이동했습니다. 근거를 보강해 보세요.` : '좋은 근거로 심사위원을 설득하세요.';
}
function updateMessageScale(sway) {
  const lead = (sway - 50) * 0.4;
  const playerFontSize = Math.max(12, Math.min(20, 14 + lead));
  const aiFontSize = Math.max(12, Math.min(20, 14 - lead));
  $('#chatLog').style.setProperty('--player-message-size', `${playerFontSize}px`);
  $('#chatLog').style.setProperty('--ai-message-size', `${aiFontSize}px`);
  $('#playerMessageSize').textContent = `플레이어 ${playerFontSize.toFixed(1)}px`;
  $('#aiMessageSize').textContent = `AI ${aiFontSize.toFixed(1)}px`;
  $('#messageScaleDifference').textContent = `${Math.abs(playerFontSize - aiFontSize).toFixed(1)}px`;
}
function setDifficulty(difficulty) {
  state.difficulty = difficulty || state.difficulty;
}
function resetGame(toLobby = true) { stopVoiceFeatures(); state.names = []; state.topic = null; state.round = 1; state.sway = 50; state.turn = 0; state.history = []; state.latestStatements = {}; state.locked = false; setArenaMood(50); renderNames(); $('#roundLabel').textContent = 'SETUP'; if (toLobby) showScreen('lobby'); }
function openStancePicker(topic) { pendingTopic = topic; const positions = topic.positions || ['찬성', '반대']; const buttons = document.querySelectorAll('.stance-options button'); buttons.forEach((button, index) => { button.dataset.stance = positions[index]; button.querySelector('span').textContent = positions[index]; button.querySelector('small').textContent = topic.positions ? '이쪽을 선택할래요' : index === 0 ? '이 주장에 동의해요' : '이 주장에 동의하지 않아요'; }); $('#stanceTitle').textContent = topic.title.replace('\n', ' '); $('#stanceModal').classList.add('open'); $('#stanceModal').setAttribute('aria-hidden', 'false'); }
function closeStancePicker() { $('#stanceModal').classList.remove('open'); $('#stanceModal').setAttribute('aria-hidden', 'true'); pendingTopic = null; }
async function loadJudgePortrait(topic) {
  const requestId = ++portraitRequestId;
  const face = $('#judgeFace');
  face.classList.remove('has-portrait');
  $('#judgePortrait').removeAttribute('src');
  setVoiceStatus('주제에 맞는 가상 심사위원 얼굴을 만들고 있어요.');
  try {
    const response = await fetch('/api/ai/portrait', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ topic: { id: topic.id, title: topic.title } })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'AI 얼굴을 만들지 못했습니다.');
    if (requestId !== portraitRequestId) return;
    $('#judgePortrait').src = data.image;
    face.classList.add('has-portrait');
    setVoiceStatus('주제에 맞는 가상 심사위원이 준비됐어요. 마이크에 말하면 자동으로 답합니다.');
  } catch (error) {
    if (requestId === portraitRequestId) setVoiceStatus(`${error.message} 기본 얼굴로 계속합니다.`);
  }
}
function startGame(topic) {
  stopVoiceFeatures();
  state.topic = topic; state.turn = 0; state.sway = 50; state.history = []; state.latestStatements = {}; state.liveDrafts = {}; state.locked = false;
  setDifficulty(defaultDifficulty);
  $('#gameTopicTitle').textContent = topic.title.replace('\n', ' '); $('#chatLog').innerHTML = ''; $('#livePill').textContent = 'AI'; $('#messageInput').disabled = false; $('#sendButton').disabled = false;
  renderTeam(); setSway(50); const greeting = `오늘의 논제는 “${topic.title.replace('\n', ' ')}”입니다. 당신은 ${topic.playerStance}, 저는 ${topic.aiStance} 입장에서 시작하겠습니다. 첫 번째 주장을 들려주세요.`; addMessage('ai', greeting, 'THE JUDGE'); showScreen('game'); loadJudgePortrait(topic); speakAiReply(greeting, 'curious'); setTimeout(() => $('#messageInput').focus(), 300);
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
  stopVoiceRecognition();
  recognitionSubmitAfterStop = false;
  cancelVoicePlayback();
  state.locked = true; const speaker = state.names[0];
  addMessage('user', message, speaker); state.history.push({ role: 'user', content: message }); $('#messageInput').value = ''; resizeMessageInput(); $('#messageInput').disabled = true; $('#sendButton').disabled = true; $('#micButton').disabled = true; setVoiceStatus('AI 답변을 기다리고 있습니다.');
  addMessage('ai', '판단을 정리하고 있습니다…', 'THE JUDGE');
  const pending = $('#chatLog .message.ai:last-child'); pending.classList.add('pending'); pending.id = 'pending';
  try {
    const response = await fetch('/api/ai/respond', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ topic: state.topic, message, history: state.history, turn: state.turn, sway: state.sway }) });
    const data = await response.json(); if (!response.ok) throw new Error(data.error || '요청에 실패했습니다.');
    $('#pending')?.remove(); addMessage('ai', data.reply, `THE JUDGE · ${data.mode === 'gemini' || data.mode === 'live' ? 'LIVE AI' : 'MOCK AI'}`, data.delta, data.emotion); speakAiReply(data.reply, data.emotion || state.lastAiEmotion); state.history.push({ role: 'assistant', content: data.reply }); $('#livePill').textContent = data.mode === 'gemini' || data.mode === 'live' ? 'LIVE' : 'MOCK';
    setSway(state.sway + data.delta, data.delta); setDifficulty(data.difficulty); state.turn += 1; renderTeam();
    if (state.turn >= 5) setTimeout(finishGame, 850); else { state.locked = false; $('#messageInput').disabled = false; $('#sendButton').disabled = false; $('#micButton').disabled = !speechRecognition; setVoiceStatus('마이크를 눌러 말하거나 직접 입력하세요.'); $('#messageInput').focus(); }
  } catch (error) { $('#pending')?.remove(); addMessage('ai', error.message, 'SYSTEM'); state.locked = false; $('#messageInput').disabled = false; $('#sendButton').disabled = false; $('#micButton').disabled = !speechRecognition; setVoiceStatus('응답을 받지 못했습니다. 다시 입력해 주세요.'); }
}

function resizeMessageInput() { const input = $('#messageInput'); input.style.height = 'auto'; input.style.height = `${Math.min(input.scrollHeight, 124)}px`; }
function setVoiceStatus(message) { $('#voiceStatus').textContent = message; }
function updateMicButton() {
  const button = $('#micButton');
  button.disabled = !speechRecognition || recognitionStarting || state.locked;
  button.classList.toggle('recording', recognitionActive);
  button.setAttribute('aria-pressed', String(recognitionActive));
  button.setAttribute('aria-label', recognitionActive ? '음성 입력 중지' : '음성 입력 시작');
  button.title = recognitionActive ? '음성 입력 중지' : '음성 입력 시작';
  button.textContent = recognitionActive ? '■' : '🎙';
}
function stopVoiceRecognition() {
  if (recognitionActive) speechRecognition.stop();
  recognitionStarting = false;
  updateMicButton();
  stopMicLevelMonitor();
}
function stopVoiceFeatures() {
  stopVoiceRecognition();
  cancelVoicePlayback();
}
function releaseGeminiAudio() {
  aiAudio?.pause();
  aiAudio = null;
  if (aiAudioFrameId) cancelAnimationFrame(aiAudioFrameId);
  aiAudioFrameId = 0;
  if (aiAudioUrl) URL.revokeObjectURL(aiAudioUrl);
  aiAudioUrl = '';
  if (aiAudioContext && aiAudioContext.state !== 'closed') {
    aiAudioContext.close().catch(error => setVoiceStatus(`AI 음성 분석을 종료하지 못했습니다: ${error.message}`));
  }
  aiAudioContext = null;
  $('#judgeFace')?.classList.remove('speaking');
  $('#judgeFace')?.style.removeProperty('--mouth-height');
}
function cancelVoicePlayback() {
  speechRequestId += 1;
  window.speechSynthesis?.cancel();
  releaseGeminiAudio();
  clearTimeout(speechBoundaryTimer);
  $('#judgeFace')?.classList.remove('speaking', 'speech-boundary');
  $('#judgeFace')?.style.removeProperty('--mouth-height');
}
function stopMicLevelMonitor() {
  if (micFrameId) cancelAnimationFrame(micFrameId);
  micFrameId = 0;
  micSource?.disconnect();
  micSource = null;
  micAnalyser = null;
  micStream?.getTracks().forEach(track => track.stop());
  micStream = null;
  $('#judgeFace')?.classList.remove('listening-speaking');
  $('#judgeFace')?.style.removeProperty('--mouth-height');
  if (micAudioContext && micAudioContext.state !== 'closed') {
    micAudioContext.close().catch(error => setVoiceStatus(`마이크 음량 분석을 종료하지 못했습니다: ${error.message}`));
  }
  micAudioContext = null;
}
function monitorMicLevel(stream) {
  const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextConstructor) return false;
  micStream = stream;
  micAudioContext = new AudioContextConstructor();
  micAnalyser = micAudioContext.createAnalyser();
  micAnalyser.fftSize = 512;
  micSource = micAudioContext.createMediaStreamSource(stream);
  micSource.connect(micAnalyser);
  const samples = new Uint8Array(micAnalyser.fftSize);
  const face = $('#judgeFace');
  let smoothedMouthOpen = 0;
  const readLevel = () => {
    if (!micAnalyser) return;
    micAnalyser.getByteTimeDomainData(samples);
    let energy = 0;
    for (const sample of samples) {
      const amplitude = (sample - 128) / 128;
      energy += amplitude * amplitude;
    }
    const level = Math.sqrt(energy / samples.length);
    const mouthOpen = Math.max(0, Math.min(1, (level - 0.025) * 10));
    smoothedMouthOpen = Math.max(mouthOpen, smoothedMouthOpen * 0.72);
    face.style.setProperty('--mouth-height', `${(3 + smoothedMouthOpen * 12).toFixed(1)}px`);
    face.classList.toggle('listening-speaking', smoothedMouthOpen > 0.08);
    micFrameId = requestAnimationFrame(readLevel);
  };
  readLevel();
  return true;
}
function animateSpeechBoundary(text, charIndex) {
  if (!Number.isFinite(charIndex)) return;
  const face = $('#judgeFace');
  const syllable = [...text.slice(charIndex)].find(character => /[가-힣]/.test(character));
  let mouthOpen = 0.45;
  if (syllable) {
    const vowel = Math.floor((syllable.charCodeAt(0) - 0xac00) / 28) % 21;
    const opening = [0.8, 0.9, 0.75, 0.85, 0.55, 0.7, 0.55, 0.65, 0.45, 0.6, 0.48, 0.52, 0.35, 0.4, 0.3, 0.35, 0.25, 0.3, 0.5, 0.6, 0.3];
    mouthOpen = opening[vowel] ?? 0.45;
  }
  face.style.setProperty('--mouth-height', `${(3 + mouthOpen * 12).toFixed(1)}px`);
  face.classList.add('speech-boundary');
  clearTimeout(speechBoundaryTimer);
  speechBoundaryTimer = setTimeout(() => face.classList.remove('speech-boundary'), 150);
}
function loadSpeechVoices() {
  const synthesis = window.speechSynthesis;
  const voices = synthesis.getVoices();
  if (voices.length) return Promise.resolve(voices);
  return new Promise(resolve => {
    const finish = () => {
      clearTimeout(timeout);
      synthesis.removeEventListener('voiceschanged', finish);
      resolve(synthesis.getVoices());
    };
    const timeout = setTimeout(finish, 1500);
    synthesis.addEventListener('voiceschanged', finish);
  });
}
function splitSpeechText(text) {
  const sentences = text.match(/[^.!?。！？]+[.!?。！？]?/g) || [text];
  const chunks = [];
  let chunk = '';
  for (const sentence of sentences) {
    const parts = sentence.length > 150
      ? sentence.match(/.{1,120}/gu) || [sentence]
      : [sentence];
    for (const part of parts) {
      const next = `${chunk}${part}`;
      if (chunk && next.length > 150) {
        chunks.push(chunk.trim());
        chunk = part;
      } else {
        chunk = next;
      }
    }
  }
  if (chunk.trim()) chunks.push(chunk.trim());
  return chunks;
}
function speakChunk(text, voice, requestId, warning) {
  return new Promise(resolve => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'ko-KR';
    utterance.rate = 0.9;
    utterance.pitch = 1;
    utterance.volume = 1;
    if (voice) utterance.voice = voice;
    utterance.onstart = () => {
      if (requestId !== speechRequestId) return;
      $('#judgeFace')?.classList.add('speaking');
      setVoiceStatus(warning || 'AI가 답변을 읽고 있어요.');
    };
    utterance.onboundary = event => {
      if (requestId === speechRequestId) animateSpeechBoundary(text, event.charIndex);
    };
    utterance.onend = () => {
      if (requestId === speechRequestId) {
        clearTimeout(speechBoundaryTimer);
        $('#judgeFace')?.classList.remove('speaking', 'speech-boundary');
        $('#judgeFace')?.style.removeProperty('--mouth-height');
      }
      resolve(true);
    };
    utterance.onerror = event => {
      if (requestId === speechRequestId) {
        clearTimeout(speechBoundaryTimer);
        $('#judgeFace')?.classList.remove('speaking', 'speech-boundary');
        $('#judgeFace')?.style.removeProperty('--mouth-height');
        if (event.error !== 'canceled' && event.error !== 'interrupted') {
          setVoiceStatus(`AI 음성 재생에 실패했습니다 (${event.error}). 다시 듣기 버튼을 눌러 보세요.`);
        }
      }
      resolve(false);
    };
    window.speechSynthesis.speak(utterance);
  });
}
function playGeminiAudio(audioData, mimeType, requestId) {
  const bytes = Uint8Array.from(atob(audioData), character => character.charCodeAt(0));
  const audioBlob = new Blob([bytes], { type: mimeType });
  aiAudioUrl = URL.createObjectURL(audioBlob);
  aiAudio = new Audio(aiAudioUrl);
  const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
  let analyser = null;
  if (AudioContextConstructor) {
    aiAudioContext = new AudioContextConstructor();
    analyser = aiAudioContext.createAnalyser();
    analyser.fftSize = 512;
    const source = aiAudioContext.createMediaElementSource(aiAudio);
    source.connect(analyser);
    analyser.connect(aiAudioContext.destination);
  }
  const samples = analyser ? new Uint8Array(analyser.fftSize) : null;
  const animateMouth = () => {
    if (requestId !== speechRequestId || !aiAudio || !analyser || !samples) return;
    analyser.getByteTimeDomainData(samples);
    let energy = 0;
    for (const sample of samples) {
      const amplitude = (sample - 128) / 128;
      energy += amplitude * amplitude;
    }
    const level = Math.sqrt(energy / samples.length);
    const open = Math.max(0, Math.min(1, (level - 0.015) * 16));
    $('#judgeFace').style.setProperty('--mouth-height', `${(3 + open * 17).toFixed(1)}px`);
    $('#judgeFace').classList.toggle('speaking', open > 0.08);
    aiAudioFrameId = requestAnimationFrame(animateMouth);
  };
  return new Promise((resolve, reject) => {
    aiAudio.onended = () => {
      if (requestId === speechRequestId) releaseGeminiAudio();
      resolve();
    };
    aiAudio.onerror = () => reject(new Error('생성된 음성을 재생하지 못했습니다.'));
    (async () => {
      if (aiAudioContext?.state === 'suspended') await aiAudioContext.resume();
      await aiAudio.play();
      if (requestId !== speechRequestId) return;
      if (analyser) animateMouth();
      else $('#judgeFace').classList.add('speaking');
    })().catch(reject);
  });
}
async function speakBrowserFallback(text, requestId, reason) {
  if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
    setVoiceStatus(`${reason} 브라우저 음성도 지원되지 않아 텍스트로 표시합니다.`);
    return;
  }
  const voices = await loadSpeechVoices();
  if (requestId !== speechRequestId || !state.voiceOutput) return;
  const koreanVoices = voices.filter(voice => /^ko(?:-|$)/i.test(voice.lang.replace('_', '-')));
  const voice = koreanVoices.find(item => item.lang.toLowerCase() === 'ko-kr')
    || koreanVoices.find(item => /korean|한국|google/i.test(item.name))
    || koreanVoices[0];
  const warning = voice ? reason : `${reason} 기기에 한국어 음성이 없어 기본 음성으로 읽습니다.`;
  for (const chunk of splitSpeechText(text)) {
    if (requestId !== speechRequestId || !state.voiceOutput) return;
    const completed = await speakChunk(chunk, voice, requestId, warning);
    if (!completed) return;
  }
  if (requestId === speechRequestId) setVoiceStatus(`${warning} 다시 들으려면 음성 버튼을 누르세요.`);
}
async function speakAiReply(text, emotion = state.lastAiEmotion) {
  state.lastAiReply = text;
  state.lastAiEmotion = emotion || 'neutral';
  if (!state.voiceOutput) return;
  const requestId = ++speechRequestId;
  window.speechSynthesis?.cancel();
  releaseGeminiAudio();
  clearTimeout(speechBoundaryTimer);
  $('#judgeFace')?.classList.remove('speaking', 'speech-boundary');
  try {
    setVoiceStatus('Gemini가 감정에 맞는 목소리를 만들고 있어요.');
    const response = await fetch('/api/ai/speech', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, emotion })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Gemini 음성을 생성하지 못했습니다.');
    if (requestId !== speechRequestId || !state.voiceOutput) return;
    setVoiceStatus('Gemini AI 목소리로 답변하고 있어요.');
    await playGeminiAudio(data.audio, data.mimeType, requestId);
    if (requestId === speechRequestId) setVoiceStatus('AI 답변을 마쳤어요.');
  } catch (error) {
    if (requestId === speechRequestId) {
      releaseGeminiAudio();
      const reason = `Gemini 음성 사용 불가: ${error.message}`;
      setVoiceStatus(reason);
      await speakBrowserFallback(text, requestId, reason);
    }
  }
}
if (speechRecognition) {
  speechRecognition.lang = 'ko-KR';
  speechRecognition.interimResults = true;
  speechRecognition.maxAlternatives = 1;
  speechRecognition.addEventListener('start', () => {
    recognitionStarting = false;
    recognitionActive = true;
    updateMicButton();
    setJudgeFace({ expression: 'listening', caption: '말씀을 듣고 있어요' });
    setVoiceStatus(micAnalyser ? '듣고 있어요. 말씀해 주세요.' : '듣고 있어요. 마이크 음량 표정 반응은 사용할 수 없습니다.');
  });
  speechRecognition.addEventListener('result', event => {
    let transcript = '';
    for (let index = 0; index < event.results.length; index += 1) transcript += event.results[index][0].transcript;
    const input = $('#messageInput');
    input.value = `${recognitionBaseValue}${recognitionBaseValue && transcript ? ' ' : ''}${transcript}`.slice(0, 300);
    resizeMessageInput();
  });
  speechRecognition.addEventListener('error', event => {
    const messages = {
      'not-allowed': '마이크 권한이 없습니다. 브라우저 설정에서 마이크를 허용해 주세요.',
      'service-not-allowed': '이 브라우저에서 음성 인식 서비스를 사용할 수 없습니다.',
      'audio-capture': '마이크를 찾을 수 없습니다.',
      'no-speech': '음성이 감지되지 않았어요. 다시 눌러 말씀해 주세요.',
      network: '음성 인식 네트워크 오류가 발생했습니다.'
    };
    recognitionErrorMessage = messages[event.error] || `음성 인식 오류: ${event.error}`;
    setVoiceStatus(recognitionErrorMessage);
  });
  speechRecognition.addEventListener('end', () => {
    recognitionStarting = false;
    recognitionActive = false;
    stopMicLevelMonitor();
    $('#judgeFace')?.classList.remove('listening-speaking');
    updateMicButton();
    if (state.locked) return;
    setJudgeFace({ expression: 'thinking', caption: '말씀을 기다리고 있어요' });
    const recognizedText = $('#messageInput').value.trim();
    const hasNewSpeech = recognizedText.length > recognitionBaseValue.length;
    if (recognitionSubmitAfterStop && hasNewSpeech && !recognitionErrorMessage) {
      recognitionSubmitAfterStop = false;
      setVoiceStatus('음성을 인식했어요. AI가 답변을 준비합니다.');
      submitArgument(recognizedText);
      return;
    }
    recognitionSubmitAfterStop = false;
    if (!recognitionErrorMessage) setVoiceStatus(recognizedText ? '음성 입력이 끝났어요. 내용을 확인한 뒤 전송하세요.' : '마이크를 눌러 말하거나 직접 입력하세요.');
  });
} else {
  $('#micButton').disabled = true;
  $('#micButton').title = '이 브라우저는 음성 입력을 지원하지 않습니다.';
  setVoiceStatus('이 브라우저는 음성 입력을 지원하지 않습니다. 직접 입력해 주세요.');
}
$('#voiceToggle').addEventListener('click', () => {
  state.voiceOutput = !state.voiceOutput;
  $('#voiceToggle').setAttribute('aria-pressed', String(state.voiceOutput));
  $('#voiceToggle').textContent = `AI 음성 ${state.voiceOutput ? '켜짐' : '꺼짐'}`;
  if (state.voiceOutput) {
    if (state.lastAiReply) speakAiReply(state.lastAiReply);
    else setVoiceStatus('AI 답변을 음성으로 재생합니다.');
  } else {
    cancelVoicePlayback();
    setVoiceStatus('AI 음성 재생을 끕니다.');
  }
});
$('#micButton').addEventListener('click', () => {
  if (!speechRecognition || state.locked) return;
  if (recognitionActive) {
    speechRecognition.stop();
    return;
  }
  recognitionBaseValue = $('#messageInput').value.trim();
  recognitionErrorMessage = '';
  recognitionSubmitAfterStop = true;
  cancelVoicePlayback();
  recognitionStarting = true;
  updateMicButton();
  try {
    const mediaDevices = navigator.mediaDevices;
    if (mediaDevices?.getUserMedia) {
      mediaDevices.getUserMedia({ audio: true }).then(stream => {
        if (!recognitionStarting || state.locked) {
          stream.getTracks().forEach(track => track.stop());
          recognitionStarting = false;
          updateMicButton();
          return;
        }
        try {
          if (!monitorMicLevel(stream)) {
            stream.getTracks().forEach(track => track.stop());
            setVoiceStatus('마이크 음량 분석을 지원하지 않아 음성 인식만 시작합니다.');
          }
          speechRecognition.start();
        } catch (error) {
          stopMicLevelMonitor();
          recognitionStarting = false;
          updateMicButton();
          setVoiceStatus(`마이크를 시작하지 못했습니다: ${error.message}`);
        }
      }).catch(error => {
        recognitionStarting = false;
        updateMicButton();
        setVoiceStatus(`마이크에 접근하지 못했습니다: ${error.message}`);
      });
    } else {
      recognitionStarting = false;
      updateMicButton();
      speechRecognition.start();
      setVoiceStatus('이 브라우저는 마이크 음량 표정 반응을 지원하지 않습니다.');
    }
  } catch (error) {
    recognitionStarting = false;
    updateMicButton();
    setVoiceStatus(`마이크를 시작하지 못했습니다: ${error.message}`);
  }
});
$('#messageInput').addEventListener('input', resizeMessageInput);
$('#messageInput').addEventListener('keydown', event => { if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) { event.preventDefault(); $('#messageForm').requestSubmit(); } });
$('#startButton').addEventListener('click', () => { state.names = [$('.name-field').value.trim() || '플레이어']; showScreen('topic'); $('#roundLabel').textContent = 'CHOOSE A TOPIC'; });
$('#topicGrid').addEventListener('click', event => { const card = event.target.closest('.topic-card'); if (card) openStancePicker(activeTopics.find(t => t.id === card.dataset.id)); });
$('#messageForm').addEventListener('submit', event => { event.preventDefault(); const input = $('#messageInput'); if (input.value.trim()) submitArgument(input.value.trim()); });
$('#resetButton').addEventListener('click', () => resetGame()); $('#brandHome').addEventListener('click', () => resetGame()); $('#playAgainButton').addEventListener('click', () => { state.topic = null; showScreen('topic'); $('#roundLabel').textContent = 'CHOOSE A TOPIC'; });
$('#reviewButton').addEventListener('click', () => { showScreen('game'); $('#messageInput').disabled = true; $('#sendButton').disabled = true; });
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
fetch('/api/config').then(async response => {
  if (!response.ok) throw new Error(`서버 설정을 확인하지 못했습니다 (${response.status}).`);
  const config = await response.json();
  $('#modeLabel').textContent = config.mode;
}).catch(error => {
  $('#modeLabel').textContent = 'AI 연결 확인 실패';
  console.error(error.message);
});
