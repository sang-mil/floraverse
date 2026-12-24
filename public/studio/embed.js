// 꽃 그리기 공방을 선물 화면 안에 끼우는 이음새. studio.js보다 먼저 읽는다.
// ?mode=draw 그리기, ?mode=view 받은 꽃 보기
{
  const mode = new URLSearchParams(location.search).get('mode');
  document.documentElement.dataset.mode = mode ?? '';
  // 남의 꽃을 볼 때 내가 그리던 그림을 덮어쓰지 않게 한다
  if (mode === 'view') { Storage.prototype.getItem = () => null; Storage.prototype.setItem = () => {}; }
  const $ = i => document.getElementById(i), studio = () => self.FlowerStudio;
  self.Embed = {
    ok: () => !!studio() && !$('msg').textContent,
    start(id, say) {
      if (studio().data().id !== id) studio().pick(id, false);
      new MutationObserver(() => { if ($('say').textContent !== `“${say}”`) $('say').textContent = `“${say}”`; }).observe($('say'), { childList: true, characterData: true, subtree: true });
      $('say').textContent = `“${say}”`;
      $('show').textContent = '미리 피워 보기';
      $('tabs').children[1].click();
    },
    drawn: () => !studio().data().D.petal.eg,
    result() { // 사진은 화분 글씨를 빼고 찍는다
      if (!$('done').hidden) $('back').click();
      const drawing = studio().data(), bare = structuredClone(drawing);
      bare.D.pot.s = [];
      studio().load(bare, true); studio().photo();
      const gl = $('gl'), c = document.createElement('canvas'), n = Math.min(gl.width, gl.height); c.width = c.height = 600;
      c.getContext('2d').drawImage(gl, (gl.width - n) / 2, (gl.height - n) / 2, n, n, 0, 0, 600, 600);
      studio().load(drawing, true);
      let q = .86, photo; do photo = c.toDataURL('image/jpeg', q).split(',')[1]; while (photo.length > 138000 && (q -= .12) > .3);
      return { drawing, photo };
    },
    view(d) { studio().load(d, true); $('show').click(); },
  };
}
