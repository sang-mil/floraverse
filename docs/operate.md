# 운영

## 배포

```powershell
npx wrangler login
npx wrangler deploy
```

## 신고 처리

```powershell
node admin.mjs reports            # 신고된 꽃 보기
node admin.mjs restore <주소>      # 문제없음, 다시 보이기
node admin.mjs block <주소>        # 보낸 사람 막기
node admin.mjs remove <주소>       # 꽃 지우기
node admin.mjs stats              # 보낸 꽃, 열어 본 꽃, 답장 수
```

신고는 자동으로 알려 주지 않는다. 가끔 `reports`를 확인해야 한다.

## 공방을 새로 가져올 때

`flower-studio`의 `studio.js`, `flowers.js`, `flowers.jpg`를 `public/studio/`에 덮어쓴 뒤, `studio.js`의 `load(s){remember();`를 `load(s,quiet){if(!quiet)remember();`로 바꾼다. `index.html`은 덮어쓰지 않는다. `embed.js`를 읽는 줄과 숨김 규칙이 들어 있다.
