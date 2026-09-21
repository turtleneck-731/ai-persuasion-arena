require('dotenv').config();

const express = require('express');
const http = require('http');
const path = require('path');
const OpenAI = require('openai');
const { Server } = require('socket.io');

const app = express();
const httpServer = http.createServer(app);
const io = new Server(httpServer);
const port = Number(process.env.PORT) || 3000;
const client = process.env.OPENAI_API_KEY ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY }) : null;
const rooms = new Map();
const difficultyLevels = [
  { level: 'low', label: '하', adjustment: 0, note: 'AI가 핵심 논리를 차분히 정리하도록 돕습니다.' },
  { level: 'lower-mid', label: '중하', adjustment: -1, note: 'AI가 보완할 근거를 부드럽게 요청합니다.' },
  { level: 'mid', label: '중', adjustment: -1, note: 'AI가 균형 있게 논리를 검증합니다.' },
  { level: 'upper-mid', label: '중상', adjustment: -2, note: 'AI가 더 구체적인 근거와 반론을 요구합니다.' },
  { level: 'high', label: '상', adjustment: -3, note: 'AI가 가장 엄격한 기준으로 주장을 검증합니다.' }
];
const responseModes = [
  { name: '반례', instruction: '주장과 반대되는 짧은 반례를 하나 들어 왜 항상 성립하지 않는지 보여 주세요.' },
  { name: '현실 시나리오', instruction: '일상에서 일어날 법한 구체적인 상황을 한 장면처럼 제시해 반론을 설명하세요.' },
  { name: '조건부 양보', instruction: '상대 주장의 장점 하나를 인정한 뒤, 그것이 통하려면 필요한 조건을 짚으세요.' },
  { name: '가치 충돌', instruction: '편의·안전·공정성·자유 중 충돌하는 가치를 골라, 왜 당신의 가치가 더 우선인지 설명하세요.' },
  { name: '비유', instruction: '논점을 이해하기 쉬운 비유 하나로 바꿔 설명한 뒤 반대 결론을 제시하세요.' },
  { name: '원인과 결과', instruction: '주장이 이어질 때 생길 수 있는 원인과 결과를 두 단계로 연결해 설명하세요.' },
  { name: '우선순위', instruction: '여러 기준 중 지금 가장 먼저 지켜야 할 기준을 정하고 그 이유를 설명하세요.' },
  { name: '예외 찾기', instruction: '상대 주장에 적용하기 어려운 예외 한 가지를 구체적으로 제시하세요.' },
  { name: '관점 바꾸기', instruction: '직접 영향을 받는 다른 사람의 시점에서 논점을 다시 해석하세요.' },
  { name: '미래 비교', instruction: '지금의 선택과 몇 년 뒤의 결과를 대비해 반론을 만드세요.' }
];
const mockTopicArguments = {
  'alien-exists': { '존재한다': '우주에는 별과 행성이 너무 많아 지구만 생명을 가졌다고 단정하기 어렵습니다. 아직 만나지 못했다는 사실이 존재하지 않는다는 증거는 아닙니다.', '존재하지 않는다': '우주가 넓다는 사실만으로 외계 생명이 있다고 결론 내릴 수는 없습니다. 지금까지 반복해서 확인된 직접 증거가 없다는 점이 더 중요합니다.' },
  memory: { '믿을 수 있다': '기억은 완벽하지 않아도 중요한 경험과 관계를 이어 주는 실용적인 기록입니다. 여러 사람이 같은 일을 비슷하게 기억한다면 신뢰할 근거가 생깁니다.', '믿기 어렵다': '기억은 시간이 지나며 빈칸을 스스로 채우기도 합니다. 같은 사건을 본 사람도 세부 내용을 다르게 말하는 경우가 좋은 예입니다.' },
  'robot-emotion': { '감정이 있다': '로봇이 상황에 맞춰 기쁨과 슬픔을 표현하고 관계를 배운다면, 감정을 기능으로 볼 이유가 생깁니다. 사람도 타인의 마음을 행동으로 판단하니까요.', '감정이 없다': '로봇의 감정 표현은 프로그램된 반응일 수 있습니다. 슬픈 표정을 짓는 것과 실제로 슬픔을 느끼는 것은 다른 문제입니다.' },
  'cat-dog': { '고양이': '고양이는 혼자 있는 시간도 비교적 편안해해 바쁜 생활과 잘 맞습니다. 작은 집에서도 함께 살기 좋다는 점이 큰 장점입니다.', '강아지': '강아지는 산책과 놀이를 통해 사람의 일상에 활력을 더합니다. 적극적으로 교감하며 함께 시간을 보내고 싶은 사람에게 더 잘 맞습니다.' },
  'art-skill': { '중요하다': '표현하고 싶은 생각이 있어도 기본 기술이 부족하면 전달력이 약해질 수 있습니다. 색과 구도를 다루는 능력은 아이디어를 작품으로 완성하는 도구입니다.', '중요하지 않다': '잘 그린 그림이 꼭 오래 남는 예술은 아닙니다. 서툴더라도 낯선 감정이나 관점을 강하게 전하면 사람을 움직일 수 있습니다.' },
  'money-happiness': { '살 수 있다': '돈은 집, 치료, 휴식처럼 불안을 줄이는 선택지를 만들어 줍니다. 기본적인 걱정이 줄어들면 행복을 느낄 여유도 커질 수 있습니다.', '살 수 없다': '돈으로 편리함은 살 수 있지만 관계와 의미까지 살 수는 없습니다. 원하는 것을 산 뒤에도 허전함을 느끼는 경우가 그 예입니다.' },
  ghost: { '존재한다': '서로 모르는 사람들이 비슷한 낯선 경험을 이야기하는 경우가 있습니다. 아직 설명하지 못한 현상까지 곧바로 없다고 단정할 필요는 없습니다.', '존재하지 않는다': '귀신을 봤다는 경험은 강렬하지만 어두운 환경, 피로, 기대가 감각을 착각하게 만들 수 있습니다. 같은 현상이 반복해서 검증되지 않는 점이 핵심입니다.' },
  dinosaur: { '공존 가능': '보호 구역과 이동 경로를 철저히 나눈다면 위험을 줄일 방법은 있습니다. 오늘날 위험한 야생동물도 관리 방식에 따라 인간과 같은 지구에서 살아갑니다.', '공존 불가': '공룡은 크기와 먹이사슬 때문에 작은 실수도 큰 피해로 이어질 수 있습니다. 도시와 농촌 가까이에 나타나는 순간 안전 관리가 매우 어려워집니다.' },
  'game-art': { '예술이다': '게임은 음악, 그림, 이야기뿐 아니라 플레이어의 선택까지 엮어 감정을 만듭니다. 같은 장면도 내가 어떤 선택을 하느냐에 따라 다르게 느껴진다는 점이 독특합니다.', '예술이 아니다': '게임에는 예술적 요소가 있어도 승패와 보상 구조가 중심인 경우가 많습니다. 재미를 위한 상품성과 예술적 표현을 항상 같은 것으로 볼 수는 없습니다.' },
  'pineapple-pizza': { '맛있다': '파인애플의 산뜻한 단맛은 짭짤한 치즈와 햄의 맛을 가볍게 만들어 줍니다. 단맛과 짠맛을 함께 좋아하는 사람에게는 균형 잡힌 조합입니다.', '맛없다': '피자에서 기대하는 고소하고 짭짤한 맛 사이에 과일 단맛이 들어오면 조화가 깨질 수 있습니다. 따뜻한 치즈와 물 많은 과일의 식감도 호불호가 큽니다.' },
  'love-fate': { '운명이 있다': '우연한 만남 하나가 삶의 방향을 크게 바꾸는 경우가 있습니다. 계획하지 않았던 타이밍이 특별한 관계를 만들어 낸다면 운명이라는 말도 의미가 있습니다.', '운명은 없다': '관계가 오래가는 이유는 우연한 만남보다 이후의 선택과 노력에 가깝습니다. 같은 사람을 만나도 어떻게 대화하고 책임지느냐에 따라 결과가 달라집니다.' },
  'alien-visit': { '환영한다': '외계 문명과의 만남은 새로운 지식과 협력의 기회가 될 수 있습니다. 먼저 대화의 창구를 열어 두는 편이 서로를 오해할 가능성을 줄입니다.', '경계한다': '상대의 의도와 능력을 모르는 상황에서는 안전 절차가 먼저입니다. 처음 만나는 낯선 존재에게 곧바로 중요한 정보와 공간을 열어 주기는 위험할 수 있습니다.' }
};

app.use(express.json({ limit: '32kb' }));
app.use(express.static(path.join(__dirname, 'public')));

function getDifficulty(sway) {
  if (sway <= 25) return difficultyLevels[0];
  if (sway <= 42) return difficultyLevels[1];
  if (sway <= 60) return difficultyLevels[2];
  if (sway <= 77) return difficultyLevels[3];
  return difficultyLevels[4];
}

function adaptDifficulty(baseDifficulty, evaluation, turn, sway) {
  let levelIndex = difficultyLevels.findIndex(level => level.level === baseDifficulty.level);
  if (evaluation.delta >= 6) levelIndex += 1;
  if (evaluation.delta <= -3) levelIndex -= 1;
  if (turn >= 3 && sway >= 65) levelIndex += 1;
  if (turn >= 3 && sway <= 35) levelIndex -= 1;
  levelIndex = Math.max(0, Math.min(difficultyLevels.length - 1, levelIndex));
  return difficultyLevels[levelIndex];
}

function evaluateArgument(message, turn, difficulty) {
  const text = message.trim();
  let delta = -4;
  const reasons = [];
  if (text.length >= 45) { delta += 4; reasons.push('근거가 충분히 구체적입니다'); }
  if (/왜냐하면|근거|자료|통계|예를 들|사례|조사|연구/.test(text)) { delta += 4; reasons.push('검증 가능한 근거를 제시했습니다'); }
  if (/하지만|반면|우려|그렇지만|대신|균형/.test(text)) { delta += 3; reasons.push('반대 관점까지 고려했습니다'); }
  if (/우리|사람|학생|직원|가족|모두|누구나/.test(text)) { delta += 2; reasons.push('상대의 영향을 살폈습니다'); }
  if (text.length < 20) { delta = -5; reasons.length = 0; reasons.push('주장이 조금 짧아 설득력이 약합니다'); }
  else if (text.length < 35 && reasons.length === 0) { delta = -4; reasons.push('이유나 예시가 더 필요합니다'); }
  delta += [0, -1, 1, -1, 0][turn % 5];
  delta += difficulty.adjustment;
  return { delta: Math.max(-5, Math.min(12, delta)), reason: reasons[0] || '입장을 명확히 전달했습니다' };
}

function mockReply(topic, turn, evaluation, difficulty) {
  const prompts = [
    '하지만 반대 입장에서는 한 가지 장점만으로 결론을 내리기 어렵습니다. 예를 들어 예상하지 못한 부작용을 함께 따져야 합니다.',
    '저는 실제 상황에서의 결과를 더 중요하게 봅니다. 좋은 의도라도 모두에게 같은 방식으로 작동하지는 않습니다.',
    '다른 선택을 하는 사람의 부담도 고려해야 합니다. 예를 들어 시간·비용·안전 중 하나가 더 커질 수 있습니다.',
    '그 기준을 넓게 적용하면 예외가 생길 수 있습니다. 그래서 개인의 선택과 공정성 사이의 균형이 필요합니다.',
    '흥미로운 주장입니다. 다만 반대 입장에서는 장기적인 영향이 단기적인 만족보다 더 중요하다고 봅니다.',
    '처음에는 좋아 보여도 다음 선택으로 이어질 때 문제가 생길 수 있습니다. 예를 들어 작은 예외가 반복되면 기준 자체가 흐려집니다.',
    '이 경우에는 무엇을 먼저 지킬지가 핵심입니다. 저는 편의보다 안전과 공정성을 우선해야 한다고 봅니다.',
    '그 주장이 모두에게 적용되지는 않습니다. 같은 선택이 누군가에게는 더 큰 불편이나 위험이 될 수 있습니다.',
    '직접 선택하는 사람과 영향을 받는 사람의 생각은 다를 수 있습니다. 후자의 입장도 결론에 포함해야 합니다.',
    '지금 당장의 만족과 미래의 결과는 다를 수 있습니다. 나중에 되돌리기 어려운 선택이라면 더 신중해야 합니다.'
  ];
  const title = topic?.title || '이 주제';
  const openings = [
    `그 주장에는 분명 장점이 있습니다. 하지만 ${title}를 하나의 기준으로만 판단하기는 어렵습니다.`,
    `${title}에 대한 관점이 흥미롭습니다. 저는 다른 상황을 떠올려 봤습니다.`,
    `핵심을 잘 짚었습니다. 다만 ${title}에서는 누가 부담을 지는지도 중요합니다.`,
    `그 결론이 언제나 맞는지는 조금 더 따져 봐야 합니다.`,
    `이번에는 결과보다 기준을 바꿔서 보겠습니다.`,
    `이번에는 그 선택이 다음에 무엇을 낳는지 연결해서 보겠습니다.`,
    `이번에는 어떤 가치를 먼저 지킬지부터 정해 보겠습니다.`,
    `이번에는 이 주장이 통하지 않는 경우를 찾아보겠습니다.`,
    `이번에는 영향을 받는 다른 사람의 자리에서 생각해 보겠습니다.`,
    `이번에는 지금과 미래를 나란히 놓고 비교해 보겠습니다.`
  ];
  const tone = difficulty.level === 'high' ? '다만 가장 엄격한 기준으로 검토하겠습니다. ' : difficulty.level === 'upper-mid' ? '다만 더 구체적인 근거가 필요합니다. ' : difficulty.level === 'low' ? '좋습니다. 핵심을 한 단계 더 풀어보세요. ' : difficulty.level === 'lower-mid' ? '좋은 방향입니다. 근거를 조금 더 보태 보세요. ' : '';
  const argument = mockTopicArguments[topic?.id]?.[topic?.aiStance] || '지금 제시된 근거만으로는 한쪽 결론을 단정하기 어렵습니다. 다른 상황에서도 같은 기준이 통하는지 살펴봐야 합니다.';
  const endings = [
    '그래서 저는 이 입장을 유지하겠습니다.',
    '이 점이 제가 반대편을 선택한 이유입니다.',
    '상대 주장의 장점은 인정하지만, 이 기준에서는 제 결론이 더 설득력 있다고 봅니다.',
    '결국 핵심은 어떤 기준을 더 중요하게 보느냐입니다.',
    '이제 이 근거를 뒤집을 만한 구체적인 사례를 들어 보세요.'
  ];
  return `${argument} ${endings[turn % endings.length]}`;
}

app.post('/api/ai/respond', async (req, res) => {
  const { topic, message, history = [], turn = 0, sway = 50 } = req.body || {};
  if (typeof message !== 'string' || message.trim().length < 2) return res.status(400).json({ error: '두 글자 이상 입력해 주세요.' });

  const baseDifficulty = getDifficulty(Number(sway));
  const evaluation = evaluateArgument(message, turn, baseDifficulty);
  const difficulty = adaptDifficulty(baseDifficulty, evaluation, Number(turn), Number(sway));
  const responseMode = responseModes[Number(turn) % responseModes.length];
  if (!client) return res.json({ reply: mockReply(topic, turn, evaluation, difficulty), ...evaluation, difficulty, mode: 'mock' });

  try {
    const completion = await client.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini', temperature: 0.7,
      messages: [
        { role: 'system', content: `당신은 1~4명이 함께하는 한국어 설득 게임의 공정한 AI 심사위원입니다. 논제에 대해 참가자 팀은 '${topic?.playerStance || '미정'}' 입장이고, 당신은 반드시 반대인 '${topic?.aiStance || '반대'}' 입장입니다. 게임이 끝날 때까지 이 반대 입장을 유지하며, 참가자 주장에 무조건 동의하거나 입장을 바꾸지 마세요. 참가자와 당신의 입장 명칭을 그대로 사용하세요. 특히 '고양이 vs 강아지'처럼 양자택일 주제에서는 '찬성/반대'라고 부르지 말고 반드시 고양이 또는 강아지라고 표현하세요. 현재 심사 강도는 ${difficulty.label}입니다. ${difficulty.note} 이번 턴의 답변 방식은 '${responseMode.name}'입니다: ${responseMode.instruction} 참가자 주장 중 한 가지는 짧게 인정하되, 반드시 ${topic?.aiStance || '반대'} 입장의 구체적인 이유를 제시하세요. 질문으로만 답하지 말고, 질문은 필요할 때만 마지막에 한 개까지 사용하세요. 공격적이지 않고 명료하게 120자 안팎으로 작성하세요.` },
        ...history.slice(-8).map(item => ({ role: item.role === 'user' ? 'user' : 'assistant', content: item.content })),
        { role: 'user', content: `[주제: ${topic?.title || '자유 토론'}]\n${message.trim()}` }
      ]
    });
    const reply = completion.choices[0]?.message?.content || mockReply(topic, turn, evaluation, difficulty);
    res.json({ reply, ...evaluation, difficulty, mode: 'live' });
  } catch (error) {
    console.error('AI request failed:', error.message);
    res.json({ reply: mockReply(topic, turn, evaluation, difficulty), ...evaluation, difficulty, mode: 'fallback' });
  }
});

function roomSnapshot(room) {
  return { code: room.code, hostId: room.hostId, players: room.players.map(({ id, name }) => ({ id, name })), game: room.game };
}

function makeRoomCode() {
  let code;
  do { code = String(Math.floor(100000 + Math.random() * 900000)); } while (rooms.has(code));
  return code;
}

async function roomAiReply(game, message) {
  const baseDifficulty = getDifficulty(Number(game.sway));
  const evaluation = evaluateArgument(message, game.turn, baseDifficulty);
  const difficulty = adaptDifficulty(baseDifficulty, evaluation, game.turn, game.sway);
  if (!client) return { reply: mockReply(game.topic, game.turn, evaluation, difficulty), evaluation, difficulty, mode: 'mock' };
  try {
    const responseMode = responseModes[game.turn % responseModes.length];
    const completion = await client.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini', temperature: 0.85,
      messages: [
        { role: 'system', content: `당신은 한국어 설득 게임의 AI 심사위원입니다. 참가자 팀은 '${game.topic.playerStance}' 입장이고 당신은 '${game.topic.aiStance}' 입장입니다. 반드시 이 반대 입장을 유지하세요. 이번 방식은 ${responseMode.name}입니다: ${responseMode.instruction} 상대 주장 중 하나는 인정하되, 자신의 이유와 예시를 들어 120자 안팎으로 반박하세요. 질문만 하지 마세요.` },
        ...game.history.slice(-8),
        { role: 'user', content: message }
      ]
    });
    return { reply: completion.choices[0]?.message?.content || mockReply(game.topic, game.turn, evaluation, difficulty), evaluation, difficulty, mode: 'live' };
  } catch (error) {
    console.error('Room AI request failed:', error.message);
    return { reply: mockReply(game.topic, game.turn, evaluation, difficulty), evaluation, difficulty, mode: 'fallback' };
  }
}

io.on('connection', socket => {
  socket.on('room:create', ({ name }, done) => {
    const code = makeRoomCode();
    const room = { code, hostId: socket.id, players: [{ id: socket.id, name: String(name || '플레이어 1').slice(0, 16) }], game: null };
    rooms.set(code, room); socket.join(code); done?.({ ok: true, room: roomSnapshot(room) });
  });
  socket.on('room:join', ({ code, name }, done) => {
    const room = rooms.get(String(code || '').trim());
    if (!room) return done?.({ ok: false, error: '방 코드를 찾을 수 없습니다.' });
    if (room.players.length >= 4) return done?.({ ok: false, error: '이 방은 이미 가득 찼습니다.' });
    if (room.game) return done?.({ ok: false, error: '이미 시작된 방입니다.' });
    room.players.push({ id: socket.id, name: String(name || `플레이어 ${room.players.length + 1}`).slice(0, 16) }); socket.join(room.code);
    io.to(room.code).emit('room:state', roomSnapshot(room)); done?.({ ok: true, room: roomSnapshot(room) });
  });
  socket.on('room:start', ({ code, topic }, done) => {
    const room = rooms.get(code);
    if (!room || room.hostId !== socket.id) return done?.({ ok: false, error: '방장만 시작할 수 있습니다.' });
    room.game = { topic, turn: 0, sway: 50, history: [], difficulty: getDifficulty(50), locked: false };
    io.to(room.code).emit('room:started', roomSnapshot(room)); done?.({ ok: true });
  });
  socket.on('room:typing', ({ code, text }) => {
    const room = rooms.get(code); const game = room?.game;
    if (!room || !game || room.players[game.turn % room.players.length]?.id !== socket.id) return;
    io.to(room.code).emit('room:typing', { id: socket.id, text: String(text || '').slice(0, 300) });
  });
  socket.on('room:signal', ({ code, target, signal }) => {
    const room = rooms.get(code);
    if (!room || !room.players.some(player => player.id === socket.id) || !room.players.some(player => player.id === target)) return;
    io.to(target).emit('room:signal', { from: socket.id, signal });
  });
  socket.on('room:screen-state', ({ code, sharing }) => {
    const room = rooms.get(code);
    if (!room || !room.players.some(player => player.id === socket.id)) return;
    io.to(room.code).emit('room:screen-state', { id: socket.id, sharing: Boolean(sharing) });
  });
  socket.on('room:argument', async ({ code, message }, done) => {
    const room = rooms.get(code); const game = room?.game;
    if (!room || !game || game.locked) return done?.({ ok: false, error: '지금은 발언할 수 없습니다.' });
    if (room.players[game.turn % room.players.length]?.id !== socket.id) return done?.({ ok: false, error: '아직 내 차례가 아닙니다.' });
    if (typeof message !== 'string' || message.trim().length < 2) return done?.({ ok: false, error: '두 글자 이상 입력해 주세요.' });
    game.locked = true; const text = message.trim(); const speaker = room.players[game.turn % room.players.length]; game.history.push({ role: 'user', content: text });
    io.to(room.code).emit('room:typing', { id: socket.id, text: '' });
    io.to(room.code).emit('room:message', { role: 'user', content: text, label: speaker.name });
    const result = await roomAiReply(game, text); game.history.push({ role: 'assistant', content: result.reply }); game.sway = Math.max(5, Math.min(95, Math.round(game.sway + result.evaluation.delta))); game.difficulty = result.difficulty; game.turn += 1; game.locked = false;
    io.to(room.code).emit('room:message', { role: 'ai', content: result.reply, label: `THE JUDGE · ${result.mode === 'live' ? 'LIVE AI' : 'MOCK AI'}` });
    io.to(room.code).emit('room:update', roomSnapshot(room)); done?.({ ok: true });
  });
  socket.on('disconnect', () => {
    for (const room of rooms.values()) { const index = room.players.findIndex(player => player.id === socket.id); if (index < 0) continue; room.players.splice(index, 1); if (!room.players.length) rooms.delete(room.code); else { if (room.hostId === socket.id) room.hostId = room.players[0].id; io.to(room.code).emit('room:state', roomSnapshot(room)); } }
  });
});

app.get('*', (_, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));
httpServer.listen(port, () => { console.log(`AI Persuasion Arena: http://localhost:${port}`); console.log(client ? 'AI mode: OpenAI API' : 'AI mode: built-in mock'); });
