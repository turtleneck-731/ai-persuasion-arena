# AI 설득 아레나

1~4명이 혼자 또는 한 팀이 되어 AI 심사위원을 설득하는 웹 게임입니다. 참가자 수와 이름을 정하고, 토론 주제를 선택한 뒤 다섯 번의 발언으로 주도권을 확보하세요.

## 실행

```powershell
npm install
Copy-Item .env.example .env
npm start
```

브라우저에서 `http://localhost:3000`을 여세요.

## AI 설정

`.env`의 `OPENAI_API_KEY`가 비어 있으면 내장 모의 AI가 즉시 동작합니다. 키를 넣으면 OpenAI API로 심사위원 답변을 생성하며, API 오류가 나도 모의 AI로 자동 전환됩니다.

```env
OPENAI_API_KEY=your_key_here
OPENAI_MODEL=gpt-4o-mini
PORT=3000
```
