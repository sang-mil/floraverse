// 꽃 도감 100종: 그리기를 시작할 때 보여 줄 본보기.
// id|이름|꽃말|구조|송이 수|줄기 수|꽃잎(모양,폭,길이)|꽃잎 수|겹|피어난 정도|끝 말림|꽃잎색|결 색|꽃술(모양,크기,색)|잎(모양+장수)
// 구조: one 한 송이, few 여러 송이, ball 둥근 뭉치, spike 긴 꽃대, bells 휘어진 꽃대, branch 꽃가지, cloud 안개처럼, hang 늘어진 송이
// 잎: L 긴 타원, S 띠, H 하트, R 둥근, N 바늘, W 넓은, F 갈라진
self.FLOWERS = `
adonis_yellow|복수초|영원한 행복|few|3|1|round,.11,.62|14|2|80|0|#f7c81e|#e39a1c|dome,.2,#f0b030|F6
amaryllis_red|아마릴리스|눈부신 아름다움|few|3|1|lens,.2,.8|6|1|60|25|#d8343a|#f3a6a0|thread,.6,#f3e29a|S5
anemone_red|빨간 아네모네|그대를 사랑합니다|few|3|1|round,.25,.62|7|2|70|0|#dd2f36|#a81f2c|dome,.2,#2b2433|F5
anthurium_red|안스리움|불타는 마음|few|3|1|heart,.36,.7|1|1|75|10|#d62a35|#a81c2a|pole,.5,#f3cf55|H6
azalea_pink|진달래|사랑의 기쁨|branch|18|1|round,.2,.6|5|1|62|20|#ec8fc0|#d45fa0|thread,.5,#d45f9a|L4
babys_breath_white|안개꽃|맑은 마음|cloud|110|1|round,.2,.5|5|2|75|0|#ffffff|#e8ecf2|none,.1,#ffffff|N6
balloon_flower_white|하얀 도라지꽃|순수한 진심|few|4|1|lens,.27,.62|5|1|62|12|#ffffff|#c5cfe6|dome,.1,#f2e6a0|L6
bellflower_purple|도라지꽃|영원한 사랑|few|4|1|lens,.27,.62|5|1|62|12|#8a78d0|#5f4bb0|dome,.1,#f2f0ff|L6
bird_of_paradise_orange|극락조화|자유|few|3|1|lens,.09,.85|5|1|40|0|#f28a1e|#e06a10|pole,.55,#2f55c8|W5
bluebell_blue|블루벨|변치 않는 사랑|bells|18|3|lens,.17,.7|6|1|22|60|#5f78d6|#4358b8|none,.1,#ffffff|S7
bougainvillea_pink|부겐빌레아|당신밖에 보이지 않아요|branch|40|1|lens,.3,.62|3|1|55|0|#e0409a|#b82a7c|dome,.08,#fff3c0|L9
calla_white|카라|천년의 사랑|few|3|1|round,.36,.8|3|1|16|50|#ffffff|#e4e8d0|pole,.55,#f3c63a|W5
camellia_red|빨간 동백꽃|그 누구보다 당신을 사랑합니다|branch|7|1|round,.3,.6|6|2|52|0|#d42b3a|#a81f30|dome,.24,#f5c63c|W10
camellia_white|하얀 동백꽃|당신은 사랑스럽습니다|branch|7|1|round,.3,.6|6|2|52|0|#fffdf8|#e8e4d6|dome,.24,#f5c63c|W10
carnation_pink|분홍 카네이션|당신을 열렬히 사랑합니다|few|3|1|frill,.26,.62|8|4|58|0|#f29bb8|#dc6890|none,.1,#ffffff|S6
carnation_red|빨간 카네이션|감사|few|3|1|frill,.26,.62|8|4|58|0|#d6283a|#a51a2c|none,.1,#ffffff|S6
chamomile_white|카모마일|역경 속의 힘|few|7|1|strap,.08,.66|14|1|92|0|#ffffff|#e6dfc8|dome,.3,#f5bf2c|F6
cherry_blossom_pink|벚꽃|삶의 아름다움|branch|46|1|heart,.24,.58|5|1|85|0|#f9cfdc|#ee9fb8|thread,.35,#e88aa0|L0
christmas_rose_white|크리스마스로즈|나의 불안을 진정시켜 주세요|few|4|1|round,.3,.6|5|1|75|0|#fbfaf4|#cfdcb4|thread,.35,#f1d768|F6
chrysanthemum_white|하얀 국화|진실|few|3|1|strap,.07,.72|18|4|62|0|#ffffff|#e4e8d4|none,.1,#ffffff|F6
clematis_purple|클레마티스|마음의 아름다움|few|5|1|lens,.22,.8|6|1|95|0|#7a5cc4|#b39be6|thread,.35,#f0e6b8|L7
clover_white|토끼풀|행운|few|5|1|strap,.08,.45|18|4|66|0|#ffffff|#d5e4c8|none,.1,#ffffff|R10
cluster_amaryllis_red|꽃무릇|참사랑|few|3|1|strap,.035,.85|16|1|66|75|#dd2a35|#b01c28|thread,1.1,#e8505a|S0
cornflower_blue|수레국화|행복|few|4|1|frill,.12,.7|11|2|60|0|#3f66d0|#2c48a8|dome,.16,#5a3f9a|N8
cosmos_pink|분홍 코스모스|평화|few|5|1|frill,.19,.72|8|1|90|0|#f08fbd|#d4609a|dome,.14,#f5c12e|N9
cosmos_white|하얀 코스모스|맑은 조화|few|5|1|frill,.19,.72|8|1|90|0|#ffffff|#dfe3ea|dome,.14,#f5c12e|N9
crocus_purple|크로커스|청춘의 기쁨|few|4|1|round,.2,.7|6|1|22|0|#9a78d6|#6f4fb8|thread,.45,#f28a1e|S8
cyclamen_pink|시클라멘|따뜻한 진심|few|5|1|round,.2,.75|5|1|10|0|#ec6fa6|#c23f7c|none,.1,#ffffff|H9
daffodil_yellow|수선화|새로운 시작|few|3|1|lens,.2,.7|6|1|90|0|#fbd84a|#e9b92a|cup,.36,#f39a1e|S7
dahlia_pink|달리아|당신의 사랑이 나를 아름답게 합니다|one|1|1|lens,.13,.7|14|4|72|0|#f07fa8|#d14f82|none,.1,#ffffff|L6
daisy_white|데이지|희망|few|5|1|strap,.07,.66|18|1|92|0|#ffffff|#e2e2da|dome,.28,#f7c22c|R9
dandelion_yellow|민들레|내 사랑을 그대에게|few|4|1|strap,.045,.66|18|4|72|0|#f8c91c|#e9a414|none,.1,#ffffff|F9
delphinium_blue|델피니움|당신을 행복하게 해줄게요|spike|76|2|round,.27,.58|5|1|85|0|#5a86e0|#3c5fc0|dome,.16,#ffffff|F6
edelweiss_white|에델바이스|소중한 추억|few|5|1|lens,.11,.7|9|2|92|0|#f2f2ea|#d2d6c0|dome,.24,#e6d76a|S8
forget_me_not_blue|물망초|나를 잊지 마세요|cloud|44|1|round,.26,.55|5|1|95|0|#6fb0ee|#ffffff|dome,.16,#f6c02c|L8
forsythia_yellow|개나리|희망|branch|60|1|strap,.13,.66|4|1|65|10|#f9cf25|#e9ae17|none,.1,#ffffff|L0
foxglove_pink|디기탈리스|나는 애정을 숨길 수 없습니다|spike|28|1|round,.28,.85|5|1|5|50|#e580b4|#a83a74|none,.1,#ffffff|W7
freesia_yellow|노란 프리지어|당신의 시작을 응원합니다|few|5|1|lens,.18,.7|6|1|45|10|#f6c02c|#e8892b|thread,.3,#fff0b0|S7
gardenia_white|치자꽃|한없는 즐거움|branch|6|1|round,.24,.66|6|3|70|0|#fffdf2|#e8e0bc|none,.1,#ffffff|W11
gerbera_orange|거베라|밝은 희망|few|3|1|strap,.075,.78|18|2|90|0|#f07f35|#c94f1c|dome,.2,#7a4a35|W6
gladiolus_coral|글라디올러스|견고한 마음|spike|14|1|round,.24,.75|6|1|55|20|#f4805f|#fbd0b0|thread,.35,#fff0d8|S6
gujeolcho_white|구절초|밝고 맑은 마음|few|6|1|strap,.075,.7|16|1|93|0|#ffffff|#e2d6ec|dome,.22,#f2c332|F8
hibiscus_coral|히비스커스|항상 새로운 사랑|few|3|1|frill,.36,.78|5|1|78|15|#f57a62|#c93a44|pole,.5,#f7d46a|W8
hibiscus_syriacus_pink|무궁화|영원히 피고 또 피는 꽃|branch|9|1|round,.33,.7|5|1|82|0|#f3b3d0|#c42f5e|pole,.35,#fff6d8|L12
hyacinth_blue|파란 히아신스|변치 않는 믿음|spike|80|1|strap,.12,.7|6|1|70|50|#5a78e0|#3f56b8|none,.1,#ffffff|S7
hyacinth_pink|분홍 히아신스|기분 좋은 설렘|spike|80|1|strap,.12,.7|6|1|70|50|#f08fb4|#d45c8c|none,.1,#ffffff|S7
hydrangea_blue|파란 수국|진심|ball|72|1|round,.3,.55|4|1|95|0|#5c93e8|#a9c8f6|dome,.12,#dfeaff|W7
hydrangea_pink|분홍 수국|진심 어린 사랑|ball|72|1|round,.3,.55|4|1|95|0|#f093b8|#f9cfe0|dome,.12,#fff0f6|W7
hydrangea_white|하얀 수국|변덕 없는 진심|ball|72|1|round,.3,.55|4|1|95|0|#ffffff|#dfe8d8|dome,.12,#e9f0c8|W7
iris_purple|붓꽃|좋은 소식|few|3|1|round,.24,.8|3|2|60|70|#6a4fc0|#f2c53a|none,.1,#ffffff|S7
jasmine_white|재스민|사랑스러움|cloud|36|1|lens,.17,.7|6|1|92|0|#ffffff|#e4e8dc|none,.1,#ffffff|L14
lavender_purple|라벤더|마음의 평온|spike|126|7|round,.3,.6|4|1|30|0|#8d6cc9|#6a4aa8|none,.1,#ffffff|N14
lavender_white|화이트 라벤더|순수한 평온|spike|126|7|round,.3,.6|4|1|30|0|#fbfaff|#d9d4ea|none,.1,#ffffff|N14
lilac_purple|라일락|첫사랑|spike|120|3|round,.26,.55|4|1|90|0|#b79be0|#8f6cc4|none,.1,#ffffff|H9
lily_pink|분홍 백합|꿈을 향한 열정|few|3|1|lens,.2,.85|6|1|72|45|#f087a8|#c93a68|thread,.8,#c9642a|S8
lily_white|하얀 백합|변함없는 사랑|few|3|1|lens,.2,.85|6|1|58|45|#ffffff|#d4e0b8|thread,.8,#e0982a|S8
lisianthus_purple|리시안셔스|변치 않는 사랑|few|4|1|round,.32,.72|5|2|40|0|#9a74cf|#d5c0ee|dome,.1,#d9d36a|L8
lotus_pink|연꽃|당신은 마음까지 아름답습니다|one|1|1|lens,.2,.8|8|3|58|0|#f5a3c0|#e0608f|dome,.22,#f0cf4a|R6
lupine_purple|루핀|언제나 행복|spike|100|2|round,.3,.6|3|1|25|0|#7a5bc8|#e6dcf8|none,.1,#ffffff|F9
magnolia_white|백목련|고귀함|branch|9|1|round,.24,.85|6|2|22|0|#fffaf4|#f0b9cb|none,.1,#ffffff|L0
marigold_orange|금잔화|반드시 오고야 말 행복|few|3|1|frill,.15,.6|14|4|60|0|#f58a1f|#d8601a|none,.1,#ffffff|F8
marigold_yellow|노란 메리골드|밝은 희망|few|3|1|frill,.15,.6|14|4|60|0|#f8c822|#e59a18|none,.1,#ffffff|F8
morning_glory_blue|나팔꽃|기쁜 소식|few|4|1|round,.42,.72|5|1|40|50|#4a6fe0|#ffffff|dome,.06,#fff6c8|H10
morning_star_white|은방울꽃|틀림없이 행복해집니다|bells|16|2|round,.3,.6|6|1|2|45|#ffffff|#dfe6d6|none,.1,#ffffff|W4
muhly_pink|핑크뮬리|가을의 설렘|cloud|150|1|lens,.16,.9|5|2|45|0|#f0a3c8|#d8709f|none,.1,#ffffff|N16
nemophila_blue|네모필라|어디서나 성공|few|7|1|round,.32,.6|5|1|82|0|#5fa4ea|#ffffff|dome,.12,#ffffff|F9
orchid_pink|분홍 호접란|행복이 날아온다|bells|7|1|round,.34,.62|5|1|95|0|#ec7fb6|#c23f86|dome,.16,#b8306f|W5
orchid_white|호접란|순수한 사랑|bells|7|1|round,.34,.62|5|1|95|0|#ffffff|#ecc8dc|dome,.16,#f3c63a|W5
osmanthus_orange|금목서|당신의 마음을 끌다|branch|60|1|round,.25,.5|4|1|80|0|#f59a2a|#e07a18|none,.1,#ffffff|L16
pansy_purple|팬지|나를 생각해 주세요|few|5|1|round,.36,.6|5|1|93|0|#6a45b0|#2a1c44|dome,.1,#f7c52c|L9
pasqueflower_purple|할미꽃|공경|few|4|1|lens,.2,.75|6|1|25|10|#6a3f78|#a57fb6|thread,.4,#f3c93a|F7
peony_pink|분홍 작약|수줍은 고백|one|1|1|round,.3,.66|8|4|55|0|#f3a3bf|#dd6f98|none,.1,#ffffff|L8
peony_white|하얀 작약|행복한 약속|one|1|1|round,.3,.66|8|4|55|0|#fffaf6|#f0d8d8|none,.1,#ffffff|L8
plum_blossom_pink|홍매화|고결한 마음|branch|30|1|round,.3,.55|5|1|80|0|#e8447c|#b8285c|thread,.4,#f9d98a|L0
plumeria_white|플루메리아|당신을 만난 건 행운입니다|few|6|1|round,.24,.72|5|1|80|0|#fffaf0|#f7c63a|none,.1,#ffffff|W7
poinsettia_red|포인세티아|축복합니다|few|3|1|lens,.2,.85|8|2|92|0|#d8232f|#a81824|dome,.1,#f3cf3a|L9
poppy_red|양귀비|위로|few|4|1|frill,.42,.66|4|1|52|0|#e8372c|#2b1c22|dome,.16,#2b2b33|F6
primrose_pink|앵초|행복의 열쇠|few|7|1|heart,.27,.58|5|1|93|0|#f08fc0|#f7d24a|dome,.1,#f7d24a|R9
ranunculus_coral|라넌큘러스|당신은 매력적입니다|few|3|1|round,.3,.55|9|4|40|0|#f5876a|#d9583f|none,.1,#ffffff|F7
rose_blue|파란 장미|불가능을 넘어서|few|3|1|round,.31,.62|5|4|44|0|#4a72d8|#2f4fae|none,.1,#ffffff|L9
rose_orange|주황 장미|열정과 응원|few|3|1|round,.31,.62|5|4|44|0|#f58a3c|#d9601e|none,.1,#ffffff|L9
rose_pink|분홍 장미|감사|few|3|1|round,.31,.62|5|4|44|0|#f0a0b8|#d9607f|none,.1,#ffffff|L9
rose_red|빨간 장미|열정적인 사랑|few|3|1|round,.31,.62|5|4|44|0|#cf2436|#9c1628|none,.1,#ffffff|L9
rose_white|하얀 장미|존경|few|3|1|round,.31,.62|5|4|44|0|#fffdf8|#e6e0d0|none,.1,#ffffff|L9
rose_yellow|노란 장미|우정|few|3|1|round,.31,.62|5|4|44|0|#f8cd3a|#e2a41e|none,.1,#ffffff|L9
rosemary_blue|로즈마리|변치 않는 우정|spike|66|6|round,.2,.6|3|1|45|0|#9db8ee|#6f8fd8|none,.1,#ffffff|N16
snowdrop_white|설강화|희망|bells|5|5|lens,.22,.75|3|2|12|0|#ffffff|#8cc27a|none,.1,#ffffff|S8
star_of_bethlehem_white|베들레헴의 별|희망의 길잡이|few|7|1|lens,.14,.75|6|1|92|0|#ffffff|#c2d8ac|dome,.16,#a9c86a|S9
sunflower_teddy|테디베어 해바라기|포근한 응원|one|1|1|strap,.08,.55|18|4|62|0|#f9c526|#e8a01a|none,.1,#ffffff|H6
sunflower_yellow|해바라기|당신만을 바라봅니다|one|1|1|lens,.1,.8|18|2|90|0|#f9c21a|#e8961a|dome,.44,#5a3a22|H6
sweet_alyssum_white|알리섬|아름다움을 넘어선 가치|cloud|120|1|round,.28,.5|4|1|92|0|#ffffff|#e6ebda|dome,.12,#f0e6a0|N12
sweet_pea_pink|스위트피|나를 기억해 주세요|few|6|1|frill,.4,.62|3|2|50|0|#f3a0c4|#d9649a|none,.1,#ffffff|L9
tulip_pink|분홍 튤립|사랑의 시작|few|3|1|round,.3,.8|3|2|10|0|#f29ab6|#dc6c92|none,.1,#ffffff|T6
tulip_purple|보라 튤립|영원한 사랑|few|3|1|round,.3,.8|3|2|10|0|#8a5cbe|#64389a|none,.1,#ffffff|T6
tulip_red|빨간 튤립|사랑의 고백|few|3|1|round,.3,.8|3|2|10|0|#dc2f34|#a81e28|none,.1,#ffffff|T6
tulip_white|하얀 튤립|새로운 시작|few|3|1|round,.3,.8|3|2|10|0|#ffffff|#dfe6d2|none,.1,#ffffff|T6
tulip_yellow|노란 튤립|햇살 같은 사랑|few|3|1|round,.3,.8|3|2|10|0|#f9cf30|#e6a71e|none,.1,#ffffff|T6
verbena_purple|버베나|당신의 소원이 이루어지길|ball|78|3|heart,.25,.55|5|1|95|0|#8f5fd0|#e6d6fa|none,.1,#ffffff|F9
violet_purple|제비꽃|진실한 사랑|few|6|1|round,.24,.6|5|1|80|0|#7048b8|#3a2470|dome,.09,#f6d04a|H9
wisteria_purple|등나무꽃|환영|hang|120|1|round,.3,.6|3|1|40|0|#a98be0|#e9defa|none,.1,#ffffff|L12
`.trim().split('\n').map(r => {
  const [id, name, say, form, m, k, petal, n, l, o, c, col, vein, eye, leaf] = r.split('|');
  const [pk, pw, ph] = petal.split(','), [ek, es, ec] = eye.split(',');
  return { id, name, say, col, vein, petal: [pk, +pw, +ph], eye: [ek, +es, ec], leaf: [leaf[0], +leaf.slice(1)],
    F: { form, m: +m, k: +k, n: +n, l: +l, o: o / 100, c: +c, e: ek, es: +es, lf: +leaf.slice(1) } };
});
