# 햇님 마을 게임

가족이 함께 즐기는 작은 브라우저 게임 두 가지입니다. 설치도, 인터넷 연결도 필요 없이 파일 하나로 실행됩니다.

- **햇님 마을 주사위 여행** — `dice.html`
- **햇님 마을 사다리 게임** — `ladder.html`

바로 하기: https://haetsal-dad.github.io/haetnim-village/

공식 배포처: 블로그 '10월의 햇살' (https://blog.naver.com/graydrama) 과 이 저장소

## 만든 사람

| 역할 | 맡은 일 |
| --- | --- |
| 기획·감수: 햇살이 아빠 | 게임 구상, 규칙, 캐릭터와 관계 설정, 대사 원칙, 그림 고르기, 결과물 확인과 고칠 점 지시 |
| 코드·글: Claude (Anthropic) | 프로그램 작성, 대사와 안내문 작성 |
| 그림: ChatGPT (OpenAI) | 게임에 쓰인 그림. 단추 같은 간단한 그림 몇 개는 Claude가 그렸습니다 |

## 이용 조건

© 2026 햇살이 아빠 — [CC BY-NC-ND 4.0](https://creativecommons.org/licenses/by-nc-nd/4.0/deed.ko)

- **저작자표시:** 만든 사람(햇살이 아빠)을 밝혀야 합니다.
- **비영리:** 돈을 받거나 영리 목적으로 쓸 수 없습니다.
- **변경금지:** 고치거나 다른 것과 섞어 새로 만든 것은 배포할 수 없습니다. 광고나 추적 코드를 붙이는 것도 여기에 포함됩니다.
- 이 조건을 지키면 누구나 기간 제한 없이 그대로 복사하고 나눌 수 있습니다.
- 이 이용 허락은 햇살이 아빠가 가진 권리의 범위에서 적용됩니다. 그림과 코드는 AI가 만든 부분이라 보호 범위가 법적으로 확정되지 않았습니다.

게임과 첫 화면에 들어 있는 글꼴(주아, 고운돋움, 첫 화면 제목의 개구)은 위 조건이 아니라 [SIL Open Font License 1.1](https://openfontlicense.org/)을 따릅니다. 전문은 각 HTML 파일 첫머리에 적혀 있습니다.

## 원본 확인

공식 배포처가 아닌 곳에서 받은 파일은 바뀌었을 수 있습니다. 받은 파일의 SHA-256 값이 아래와 같은지 확인하세요. (2026-11-28 배포)

| 파일 | SHA-256 |
| --- | --- |
| `index.html` | `1faac4e8d8b908145ed20cd63409be21a824b18bf1ed5430f5a1e379063a6bb4` |
| `dice.html` | `45a764c07af9f8fecf802fc0011977303186bfb61efcc415e3031a9bd876f0c3` |
| `ladder.html` | `bfd0523815bf6edf4a56b3fb82982a61e5c591d96039d2d7ffeb796b7df13cce` |

- Windows: 명령 프롬프트에서 `certutil -hashfile 파일이름 SHA256`
- Mac/Linux: 터미널에서 `shasum -a 256 파일이름` (세 파일을 한꺼번에: `shasum -a 256 -c SHA256SUMS.txt`)
- 영문 대문자 · 소문자 차이는 상관없습니다. 같은 값이 `SHA256SUMS.txt`에도 적혀 있습니다.
- 값이 다르면 옛 판이거나 바뀐 파일입니다. 위 배포처에서 다시 받아 주세요.

## 이 저장소의 구성

| 파일 | 설명 |
| --- | --- |
| `index.html` | 첫 화면 '햇님 마을 놀이터' (게임 고르기, 보호자 안내: 이용 조건·원본 확인). 그림까지 파일 하나에 들어 있음 |
| `dice.html`, `ladder.html` | 게임 본체 (파일 하나로 완결) |
| `manifest.webmanifest`, `sw.js`, `icon-*.png`, `apple-touch-icon.png` | 휴대폰 홈 화면 추가와 오프라인 실행용 |
| `SHA256SUMS.txt` | 원본 파일 확인용 값 |
| `LICENSE` | 이용 조건 요약 |

**인터넷 없이 쓰기:** `index.html`, `dice.html`, `ladder.html` 세 파일만 한 폴더에 받아 두고 `index.html`을 열면 됩니다. 그림과 글꼴은 모두 각 파일 안에 들어 있습니다. 파일 이름은 바꾸지 마세요.
