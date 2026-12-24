# FloraVerse

꽃말에 마음을 담아 하루 한 번 링크로 보내는 웹 서비스.

**써 보기: https://floraverse.sangmil6369.workers.dev**

꽃을 선물할 일은 많지 않다. 그래도 "면접에서 떨어진 친구를 위로하고 싶다" 같은 마음은 자주 생긴다. 상황을 한 문장으로 적으면 어울리는 꽃말을 골라 주고, 받는 사람은 로그인 없이 링크로 꽃을 받는다.

| 상황 적기 | 꽃말 추천 | 꽃밭에서 고르기 |
|---|---|---|
| <img src="docs/home.jpg" width="240" alt="상황을 적는 첫 화면"> | <img src="docs/recommend.jpg" width="240" alt="파혼한 친구에게 따뜻한 포옹이라는 꽃말의 핑크뮬리를 추천한 화면"> | <img src="docs/garden.jpg" width="240" alt="행복이라는 꽃말로 꽃밭을 찾은 화면"> |

| 직접 그리기 | 받은 꽃 | 모은 꽃말 |
|---|---|---|
| <img src="docs/draw.jpg" width="240" alt="꽃잎 한 장을 그리면 입체 꽃이 되는 화면"> | <img src="docs/receive.jpg" width="240" alt="노란 프리지어와 한마디를 받은 화면"> | <img src="docs/collection.jpg" width="240" alt="받은 꽃과 꽃말 도감 화면"> |

## 할 수 있는 일

- 상황을 적으면 꽃 100종 가운데 어울리는 꽃말을 추천받는다. 꽃밭을 거닐며 직접 고를 수도 있다.
- 꽃말 여러 개를 함께 엮어 보낸다.
- 꽃잎 한 장을 그리면 입체 꽃 한 송이가 된다.
- 이름을 숨기고 응원할 수 있다.
- 받은 꽃은 보낸 사람별로 모이고, 꽃말 도감이 채워진다.
- 한 사람이 하루에 한 번만 보낸다.

## 꽃말을 고르는 방법

적은 글을 꽃말과 바로 비교하면 엉뚱한 답이 나왔다. "최종면접에서 탈락했대"에 "수줍은 고백"이 붙는 식이다. 꽃말은 너무 짧아서 언제 건네는 말인지 드러나지 않기 때문이다.

그래서 사이에 상황 사전을 두었다.

```mermaid
flowchart TD
  A[적은 글] --> B[언어모델이 상황 37개 중 3개 고름]
  B --> C[임베딩이 3개의 순서를 정함]
  C --> D[상황마다 적어 둔 꽃말]
  B -. 하루 한도 초과나 오류 .-> E[임베딩만으로 고르고<br>사용자에게 상황을 확인]
  E --> D
```

사전을 만들 때 쓰지 않은 문장 40개로 잰 결과(2026-12-24):

| 방식 | 1순위가 맞음 | 3순위 안에 있음 |
|---|---|---|
| 임베딩만 | 28 / 40 | 35 / 40 |
| 언어모델 + 임베딩 (지금 방식) | 38 / 40 | 40 / 40 |

문장이 40개뿐이고 정답도 사용자가 아니라 Claude가 정했다. 실제 사용자의 만족도를 잰 값은 아니다.

## 구조

Cloudflare Worker 하나가 화면과 API를 함께 맡고, 선물은 D1에 저장한다. 화면은 프레임워크와 빌드 없이 JavaScript로 만들었다. 언어모델은 gemma-4-26b, 임베딩은 bge-m3이며 Workers AI로 부른다. 입체 꽃은 three.js로 그린다.

| 파일 | 하는 일 |
|---|---|
| `src/worker.js` | 선물 API, 메신저 미리보기 |
| `src/rules.js` | 보내기 규칙과 자료 검사 |
| `src/situations.js` | 상황 사전: 예시 문장과, 상황마다 어울리는 꽃말(앞일수록 가중치가 큼) |
| `src/recommend.js` | 상황 글로 꽃말 추천 |
| `src/vectors.js` | 예시 문장의 임베딩. `npm run vectors`로 만든다 |
| `public/data.js` | 꽃 100종, 보낼 수 있는 꽃말, 마음별 추천 |
| `public/words.js` | 꽃말마다 건네는 이유, 꽃밭에 심은 순서 |
| `public/f/`, `public/c/` | 꽃 그림, 배경을 오려낸 꽃 |
| `public/app.js`, `app.css` | 화면 |
| `public/studio/` | `flower-studio`(꽃 그리기 공방) 사본. `embed.js`가 선물 화면과 잇는다 |
| `schema.sql` | 데이터베이스 구조 |
| `admin.mjs` | 신고 처리와 통계 |
| `test/` | API 테스트 19개 |
| `docs/operate.md` | 배포, 신고 처리 |

## 내 컴퓨터에서 실행

```bash
npm install
npm test
npx wrangler login   # 추천이 Cloudflare의 AI를 부르므로 필요하다
npm run dev          # http://localhost:8787
```

자기 계정에 배포하려면 `wrangler.jsonc`의 `database_id`를 바꾼다. 자세한 내용은 [docs/operate.md](docs/operate.md)에 있다.

`situations.js`의 예시 문장을 고치면 `npm run vectors`를 다시 돌린다. 꽃말만 바꿀 때는 필요 없다.

## 아직 못 한 것

- 실제 휴대폰과 카카오톡·인스타그램 안 브라우저에서 확인하지 못했다.
- 로그인이 없어서 받은 꽃은 브라우저마다 따로 모인다.
- 신고가 들어와도 자동으로 알려 주지 않는다.

## 만든 방법

기획과 개발에 Claude를 함께 썼다. 꽃 그림은 ComfyUI로 생성했다. three.js는 MIT 라이선스다.
