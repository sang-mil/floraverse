-- 브라우저(쿠키의 해시)와 주인을 잇는다. 나중에 카카오 로그인도 owner에 잇는다.
CREATE TABLE IF NOT EXISTS devices (h TEXT PRIMARY KEY, owner TEXT NOT NULL, created INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS devices_owner ON devices(owner);

CREATE TABLE IF NOT EXISTS gifts (
  token TEXT PRIMARY KEY,
  sender TEXT NOT NULL,
  created INTEGER NOT NULL,
  to_name TEXT NOT NULL,
  from_name TEXT NOT NULL,      -- 익명이면 빈 글자
  anon INTEGER NOT NULL,
  note TEXT NOT NULL,
  flowers TEXT NOT NULL,        -- [{id, say}]
  drawing TEXT,                 -- 그린 꽃 자료. 실제 꽃이면 NULL
  photo TEXT,                   -- 그린 꽃 사진(base64 JPEG, 화분 글씨 없음)
  opened INTEGER,
  keeper TEXT,
  kept INTEGER,
  reply INTEGER NOT NULL DEFAULT 0,   -- 받은 꽃에 답한 꽃인지. 반응을 보는 데 쓴다
  hidden INTEGER NOT NULL DEFAULT 0,  -- 1 신고로 가려짐
  reported INTEGER
);
CREATE INDEX IF NOT EXISTS gifts_sender ON gifts(sender, created);
CREATE INDEX IF NOT EXISTS gifts_keeper ON gifts(keeper, kept);
CREATE INDEX IF NOT EXISTS gifts_created ON gifts(created);

-- 하루 한 번. 같은 날 두 번째 줄은 들어가지 않는다
CREATE TABLE IF NOT EXISTS sends (sender TEXT NOT NULL, day TEXT NOT NULL, PRIMARY KEY (sender, day));
CREATE TABLE IF NOT EXISTS ips (h TEXT NOT NULL, day TEXT NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (h, day));
-- 다른 기기에서 꽃밭 열기: 10분짜리 한 번 쓰는 열쇠
CREATE TABLE IF NOT EXISTS keys (h TEXT PRIMARY KEY, owner TEXT NOT NULL, expires INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS blocked (owner TEXT PRIMARY KEY, created INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v TEXT NOT NULL);
