# AI 설득 아레나

한 명의 플레이어가 AI 심사위원과 1:1로 대결하는 웹 게임입니다. 이름과 토론 주제를 정한 뒤 다섯 번의 발언으로 주도권을 확보하세요.

주도권 점수에 따라 플레이어와 AI 발언의 글자 크기가 반대로 조절되고, 화면에 두 글자 크기와 차이가 표시됩니다. 대화 화면은 AI 심사위원 얼굴과 입력 컨트롤 중심으로 간결하게 표시됩니다.

## 실행

```powershell
npm install
Copy-Item .env.example .env
npm start
```

브라우저에서 `http://localhost:3000`을 여세요.

## 음성 대화

게임 화면에서 마이크 버튼을 누르고 말하면 한국어 음성을 인식해 자동으로 토론 답변을 요청합니다. Gemini는 감정에 맞춘 음성을 생성하며 재생 음량에 맞춰 가상 인물의 입이 움직입니다. Gemini가 설정되지 않았을 때는 기존 AI 답변과 브라우저 음성으로 대체하고, 상태 메시지로 알려줍니다. 마이크 음성 인식은 브라우저 기능이며 권한과 HTTPS 접속이 필요합니다. 음성 인식을 지원하지 않는 브라우저에서는 텍스트 입력을 사용할 수 있습니다.

## AI 설정

Gemini를 사용하려면 `.env` 또는 Render 환경변수에 `GEMINI_API_KEY`를 설정하세요. Gemini는 토론 답변, 감정에 맞춘 음성, 주제별 가상 인물 초상화를 생성합니다. 공룡 주제에는 어린이, 사랑 주제에는 20대 성인 인물이 생성되며 이미지·음성 모델 사용량에 따라 비용이 발생할 수 있습니다. 키는 브라우저에 전달되지 않으며 서버에서만 사용됩니다. API 오류는 화면에 표시되고, 응답용 Gemini가 설정되지 않은 경우에만 OpenAI 또는 모의 답변을 사용합니다.

키를 채팅이나 코드에 붙여넣지 말고 로컬 `.env`와 Render 대시보드에 직접 입력하세요. 이미 노출된 키는 Google AI Studio에서 폐기하고 새 키를 발급해야 합니다.

```env
OPENAI_API_KEY=your_key_here
OPENAI_MODEL=gpt-4o-mini
GEMINI_API_KEY=your_key_here
GEMINI_TEXT_MODEL=gemini-3.8-flash
GEMINI_TTS_MODEL=gemini-3.8-flash-tts
GEMINI_IMAGE_MODEL=gemini-nano-banana-2.1
PORT=3000
```
