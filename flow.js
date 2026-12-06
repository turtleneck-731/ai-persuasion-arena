// flow.js — 음성 시작과 입장 선택을 연결하는 게임 흐름 (app.js 뒤에 불러옵니다)
// 로비(목소리 감지) → AI가 주제 소개 → 입장 선택 → 토론(자동 듣기) → 결과 → "다시"
(() => {
  'use strict';
  const P = window.PERSONAS || {};
  const $$ = selector => document.querySelectorAll(selector);
  const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
  const body = document.body;
  const root = document.documentElement;
  const stageScreen = $('#stageScreen');
  screens.stage = stageScreen;

  // 주제의 선택지를 "공룡은 인간과 공존할 수 있다 / 없다" 같은 문장으로 교체
  topics.forEach(topic => { if (P[topic.id]) topic.positions = P[topic.id].claims; });

  /* ---------- 공통 상태 표시 ---------- */
  const setVoice = value => { body.dataset.voice = value; };
  const hint = text => { $('#flowHint').textContent = text || ''; };
  const isAiSpeaking = () => Boolean(aiAudio) || Boolean(window.speechSynthesis?.speaking) || $('#judgeFace').classList.contains('speaking');
  const onResult = () => screens.result.classList.contains('active');
  const onGame = () => screens.game.classList.contains('active');
  let cancelActiveHear = null;

  /* ---------- 마이크 ---------- */
  let micStreamFlow = null;
  let micCtx = null;
  let micAnalyser = null;
  let level = 0;
  async function ensureMic() {
    if (micStreamFlow?.active) return true;
    if (!navigator.mediaDevices?.getUserMedia) { hint('이 브라우저는 마이크를 지원하지 않아요'); return false; }
    try {
      micStreamFlow = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    } catch (error) {
      setVoice('error');
      hint('마이크를 허용해 주세요');
      return false;
    }
    const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
    micCtx = new AudioContextCtor();
    micAnalyser = micCtx.createAnalyser();
    micAnalyser.fftSize = 1024;
    micCtx.createMediaStreamSource(micStreamFlow).connect(micAnalyser);
    const samples = new Uint8Array(micAnalyser.fftSize);
    const loop = () => {
      micAnalyser.getByteTimeDomainData(samples);
      let energy = 0;
      for (const value of samples) { const a = (value - 128) / 128; energy += a * a; }
      level = level * 0.7 + Math.sqrt(energy / samples.length) * 0.3;
      const shown = isAiSpeaking() ? 0.25 + Math.random() * 0.35 : Math.min(1, level * 8);
      root.style.setProperty('--level', shown.toFixed(3));
      requestAnimationFrame(loop);
    };
    loop();
    hint('');
    return true;
  }
  // 주변 소음: 짧게 재서 가장 조용했던 값을 사용 (측정 중 말소리가 섞여도 기준이 과하게 올라가지 않음)
  async function ambientLevel() {
    let lowest = Infinity;
    for (let i = 0; i < 12; i += 1) { lowest = Math.min(lowest, level); await sleep(50); }
    return lowest;
  }

  // 말소리가 나올 때까지 기다림 (로비 시작용, 글자 인식 없이 소리 크기만 사용)
  async function waitForVoice() {
    setVoice('listening');
    const threshold = Math.min(0.1, Math.max(0.045, (await ambientLevel()) * 3));
    let run = 0;
    for (;;) {
      run = level > threshold ? run + 1 : 0;
      if (run >= 5) return;
      await sleep(50);
    }
  }

  // 한 번의 발화를 녹음 (말이 끝나고 잠시 조용하면 종료)
  async function recordUtterance({ maxMs = 28000, silenceMs = 1500 } = {}) {
    let cancelled = false;
    let stopRecording = null;
    const cancel = () => {
      cancelled = true;
      stopRecording?.();
    };
    cancelActiveHear = cancel;
    try {
      while (isAiSpeaking()) {
        if (cancelled) return null;
        await sleep(150);
      }
      await sleep(300);
      if (cancelled) return null;
      const threshold = Math.min(0.1, Math.max(0.04, (await ambientLevel()) * 2.6));
      if (cancelled) return null;
      const mime = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus'].find(type => MediaRecorder.isTypeSupported(type));
      const recorder = new MediaRecorder(micStreamFlow, mime ? { mimeType: mime } : undefined);
      const chunks = [];
      recorder.ondataavailable = event => { if (event.data.size) chunks.push(event.data); };
      recorder.start(200);
      const startedAt = Date.now();
      let voicedFrames = 0; let spoke = false; let lastVoice = Date.now(); let aborted = false;
      await new Promise(resolve => {
        let finished = false;
        const timer = setInterval(() => {
          if (isAiSpeaking() || (!onGame() && !stageScreen.classList.contains('active') && !onResult())) aborted = true;
          if (level > threshold) { voicedFrames += 1; lastVoice = Date.now(); if (voicedFrames >= 3) spoke = true; } else if (!spoke) { voicedFrames = 0; }
          if (aborted || cancelled || (spoke && Date.now() - lastVoice > silenceMs) || Date.now() - startedAt > maxMs) finish();
        }, 50);
        const finish = () => {
          if (finished) return;
          finished = true;
          clearInterval(timer);
          stopRecording = null;
          resolve();
        };
        stopRecording = () => {
          cancelled = true;
          finish();
        };
      });
      await new Promise(resolve => { recorder.onstop = resolve; if (recorder.state !== 'inactive') recorder.stop(); else resolve(); });
      if (cancelled || aborted || !spoke) return null;
      return new Blob(chunks, { type: recorder.mimeType || chunks[0]?.type || 'audio/webm' });
    } finally {
      if (cancelActiveHear === cancel) cancelActiveHear = null;
    }
  }
  async function transcribeBlob(blob, context) {
    const audio = await new Promise(resolve => { const reader = new FileReader(); reader.onload = () => resolve(String(reader.result).split(',')[1] || ''); reader.readAsDataURL(blob); });
    const response = await fetch('/api/ai/transcribe', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ audio, mimeType: blob.type.split(';')[0], context }) });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || '음성 인식에 실패했어요');
    return String(data.transcript || '').trim();
  }
  // Gemini가 없을 때는 브라우저 음성 인식 사용
  function webSpeechHear() {
    return new Promise(resolve => {
      if (!SpeechRecognition) { resolve(''); return; }
      const recognition = new SpeechRecognition();
      recognition.lang = 'ko-KR'; recognition.interimResults = false; recognition.continuous = false;
      let text = '';
      let finished = false;
      const finish = transcript => {
        if (finished) return;
        finished = true;
        if (cancelActiveHear === cancel) cancelActiveHear = null;
        resolve(transcript);
      };
      const cancel = () => {
        try { recognition.abort(); } catch (_) {}
        finish('');
      };
      cancelActiveHear = cancel;
      recognition.onresult = event => { text = Array.from(event.results).map(item => item[0].transcript).join(' '); };
      recognition.onend = () => finish(text.trim());
      recognition.onerror = () => finish('');
      try { recognition.start(); } catch (_) { finish(''); }
    });
  }
  async function hear(context) {
    setVoice('listening');
    if (!geminiSpeechEnabled) {
      while (isAiSpeaking()) await sleep(150);
      return webSpeechHear();
    }
    const blob = await recordUtterance();
    if (!blob || blob.size < 1500) return '';
    setVoice('thinking');
    try { return await transcribeBlob(blob, context); } catch (error) { hint(error.message); await sleep(1200); hint(''); return ''; }
  }

  /* ---------- AI가 말하기 (주제별 캐릭터 목소리) ---------- */
  async function say(text) {
    setVoice('speaking');
    $('#stageCaption').textContent = stageScreen.classList.contains('active') ? text : '';
    stageScreen.classList.add('talking-pending');
    const speech = await prepareAiReplySpeech(text, defaultResponseStyle);
    stageScreen.classList.remove('talking-pending');
    $('.stage-persona')?.classList.add('talking');
    playPreparedAiReply(text, speech);
    if (speech.kind !== 'gemini' && speech.kind !== 'browser') await sleep(Math.min(6000, text.length * 90));
    await sleep(350);
    let quiet = 0; const startedAt = Date.now();
    while (quiet < 5 && Date.now() - startedAt < 45000) { quiet = isAiSpeaking() ? 0 : quiet + 1; await sleep(150); }
    $('.stage-persona')?.classList.remove('talking');
    $('#stageCaption').textContent = '';
    setVoice('idle');
  }

  /* ---------- 주제 소개 · 입장 선택 ---------- */
  let bag = [];
  function nextTopic() {
    if (!bag.length) bag = seededShuffle(topics, Date.now() % 100000).filter(topic => P[topic.id]);
    return bag.pop();
  }
  function bigrams(text) { const set = new Set(); for (let i = 0; i < text.length - 1; i += 1) set.add(text.slice(i, i + 2)); return set; }
  function similarity(text, claim) {
    const a = bigrams(text); const b = bigrams(claim);
    if (!b.size) return 0;
    let hit = 0; b.forEach(item => { if (a.has(item)) hit += 1; });
    return hit / b.size;
  }
  function matchClaim(text, topic) {
    const persona = P[topic.id];
    const normalized = text.replace(/\s+/g, '').replace(/[.,!?~…]/g, '');
    if (/다른주제|새주제|주제바꿔|다음주제|바꿔줘|다른거/.test(normalized)) return 'reroll';
    if (/첫번째|첫째|일번|1번|왼쪽/.test(normalized)) return 0;
    if (/두번째|둘째|이번째|2번|오른쪽/.test(normalized)) return 1;
    if (persona.mode === 'name') {
      const hits = persona.keys.map(pattern => pattern.test(normalized));
      if (hits[0] && !hits[1]) return 0;
      if (hits[1] && !hits[0]) return 1;
      return null;
    }
    if (/없|않|아니|못|불가|어렵|반대|별로|싫|틀렸/.test(normalized)) return 1;
    if (/있|맞|가능|그렇|찬성|동의|좋|이다$|한다$|하다$/.test(normalized) || persona.claims.some(claim => similarity(normalized, claim.replace(/\s+/g, '')) >= 0.4)) return 0;
    return null;
  }
  function renderStage(topic) {
    const persona = P[topic.id];
    $('#stageTopicArt').src = topicArtSrc(topic);
    $('#claimA').textContent = persona.claims[0];
    $('#claimB').textContent = persona.claims[1];
    $('#claimA').className = 'claim'; $('#claimB').className = 'claim';
    [$('#claimASelect'), $('#claimBSelect')].forEach((button, index) => {
      button.disabled = false;
      button.dataset.choice = index;
      button.setAttribute('aria-label', `${persona.claims[index]} 입장 선택`);
    });
    const frame = $('.stage-persona');
    frame.className = 'stage-persona silhouette';
    $('#stagePortrait').src = loadingPortraitSrc;
    $('#stageCaption').textContent = '';
  }
  function revealStagePortrait(imageUrl) {
    const frame = $('.stage-persona');
    $('#stagePortrait').src = imageUrl;
    frame.classList.remove('silhouette');
    requestAnimationFrame(() => frame.classList.add('ready'));
  }
  async function presentTopic(topic) {
    const persona = P[topic.id];
    judgeVoiceProfile = chooseJudgeVoiceProfile(topic);
    renderStage(topic);
    showScreen('stage');
    setVoice('idle');
    // 소개하는 동안 사진을 미리 만들어 둠 → 입장을 고를 즈음엔 이미 준비되어 있음
    prefetchJudgePortrait(topic);
    const prefetch = portraitPrefetch;
    prefetch?.promise.then(data => { if (portraitPrefetch === prefetch || screens.stage.classList.contains('active')) revealStagePortrait(data.image); }).catch(() => {});
    await say(persona.intro);
    const choicePrompt = persona.age < 18
      ? `선택지는 “${persona.claims[0]}”랑 “${persona.claims[1]}”야. 원하는 쪽을 말하거나 화면에서 골라 줘.`
      : `선택지는 “${persona.claims[0]}” 또는 “${persona.claims[1]}”입니다. 원하는 쪽을 말하거나 화면에서 선택해 주세요.`;
    await say(choicePrompt);
    hint('선택지를 말하거나 아래 버튼을 눌러 입장을 골라 주세요.');
    const choice = await new Promise(resolve => {
      let finished = false;
      let attempts = 0;
      const buttons = [$('#claimASelect'), $('#claimBSelect')];
      const handlers = buttons.map((button, index) => {
        const handler = () => finish(index);
        button.addEventListener('click', handler);
        return handler;
      });
      const finish = selection => {
        if (finished) return;
        finished = true;
        buttons.forEach((button, index) => button.removeEventListener('click', handlers[index]));
        cancelActiveHear?.();
        hint('');
        resolve(selection);
      };
      const listenForChoice = async () => {
        while (!finished) {
          const text = await hear(`토론 입장 선택. 선택지: ${persona.claims.join(' / ')}.`);
          if (finished) return;
          if (!text) continue;
          const match = matchClaim(text, topic);
          if (match === 'reroll' || match === 0 || match === 1) {
            finish(match);
            return;
          }
          attempts += 1;
          if (attempts % 2 === 0) await say(persona.age < 18 ? '아래 버튼을 누르거나 원하는 쪽을 말해 줘.' : '아래 버튼을 누르거나 원하는 입장을 말씀해 주세요.');
        }
      };
      void listenForChoice();
    });
    return choice;
  }

  /* ---------- 토론 ---------- */
  window.buildOpeningLine = topic => {
    const persona = P[topic.id];
    if (!persona) return '';
    return persona.age < 18
      ? `좋아! 너는 “${topic.playerStance}” 쪽이구나. 나는 반대인 “${topic.aiStance}” 쪽이야. 먼저 말해 봐!`
      : `좋아요. 당신은 “${topic.playerStance}” 쪽이군요. 저는 반대 입장인 “${topic.aiStance}” 쪽을 맡겠습니다. 먼저 말씀해 주세요.`;
  };
  function updateDots() { $$('.turn-dots i').forEach((dot, index) => dot.classList.toggle('done', index < state.turn)); }
  function showPlayerCaption(text) {
    const caption = $('#playerCaption');
    caption.textContent = text;
    caption.classList.add('show');
    setTimeout(() => caption.classList.remove('show'), 3200);
  }
  async function playGame(topic, choice) {
    const claims = P[topic.id].claims;
    $('#claimA').classList.add(choice === 0 ? 'chosen' : 'dim');
    $('#claimB').classList.add(choice === 1 ? 'chosen' : 'dim');
    $('#claimASelect').disabled = true;
    $('#claimBSelect').disabled = true;
    state.names = ['참가자']; state.playerProfile = { gender: null, age: null }; state.audienceLevel = 'adult';
    await sleep(900);
    startGame({ ...topic, playerStance: claims[choice], aiStance: claims[1 - choice] });
    updateDots();
    while (!onResult()) {
      if (!onGame()) { await sleep(300); continue; }
      if (state.locked || isAiSpeaking()) { setVoice(state.locked ? 'thinking' : 'speaking'); updateDots(); await sleep(250); continue; }
      const text = await hear('토론 중인 참가자의 발언(한국어).');
      if (onResult() || !text || text.replace(/\s/g, '').length < 2) continue;
      showPlayerCaption(text);
      await submitArgument(text);
      updateDots();
    }
    // 결과: 캐릭터가 한마디 하고, "다시"라고 하면 새 주제
    await sleep(500);
    const resultMessage = $('#resultCopy').textContent.trim();
    if (resultMessage) await say(resultMessage);
    for (;;) {
      const text = await hear('다시 하시겠어요? 다시 / 그만');
      if (/다시|또|한번|한판|시작|네|응|좋아|계속|해줘|할래/.test(text.replace(/\s+/g, ''))) return;
    }
  }

  /* ---------- 세션 ---------- */
  async function session() {
    resetGame(false);
    let topic = nextTopic();
    for (;;) {
      const choice = await presentTopic(topic);
      if (choice === 'reroll') { topic = nextTopic(); continue; }
      await playGame(topic, choice);
      return;
    }
  }
  async function main() {
    try { const config = await (await fetch('/api/config')).json(); geminiSpeechEnabled = config.gemini === true; } catch (_) {}
    let first = true;
    for (;;) {
      if (first) {
        showScreen('lobby'); setVoice('idle');
        while (!(await ensureMic())) { await sleep(2500); }
        await waitForVoice();
        first = false;
      } else if (!(await ensureMic())) { await sleep(2500); continue; }
      try { await session(); } catch (error) { console.error(error); hint('잠시 문제가 생겼어요. 다시 시작합니다'); await sleep(1500); hint(''); }
    }
  }

  // 마이크 허용 창이 막히는 브라우저를 위한 예비 장치: 화면 아무 곳이나 건드리면 소리·마이크를 깨웁니다 (보이는 버튼 없음)
  const wake = () => { primeVoicePlayback(); micCtx?.resume?.(); if (!micStreamFlow) void ensureMic(); };
  ['pointerdown', 'keydown'].forEach(type => document.addEventListener(type, wake, { passive: true }));
  new MutationObserver(() => updateDots()).observe($('#roundPips'), { childList: true });
  main();
})();
