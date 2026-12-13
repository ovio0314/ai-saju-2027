/* AI 역술가 사주 계산기 — 계산 엔진 (unse2027/tools/saju8.py와 같은 규칙)
 * 모든 계산은 이 기기(브라우저) 안에서만 합니다. 입력값은 저장 · 전송하지 않습니다.
 * 한국 만세력 보정: 출생지 경도 보정(표준 자오선 135°, 1954-03-21~1961-08-09는 127.5°) · 1987/88 서머타임 · 23시대 학파 차이 안내
 */
(function (root) {
  var L = root.Solar ? root : (typeof require !== "undefined" ? require("./lunar.js") : null);
  var Solar = L.Solar, Lunar = L.Lunar;

  var STEMS = "甲乙丙丁戊己庚辛壬癸", BR = "子丑寅卯辰巳午未申酉戌亥";
  var STEM_KO = { 甲: "갑", 乙: "을", 丙: "병", 丁: "정", 戊: "무", 己: "기", 庚: "경", 辛: "신", 壬: "임", 癸: "계" };
  var BR_KO = { 子: "자", 丑: "축", 寅: "인", 卯: "묘", 辰: "진", 巳: "사", 午: "오", 未: "미", 申: "신", 酉: "유", 戌: "술", 亥: "해" };
  // 쉬운 말 오행: 나무 · 불 · 흙 · 쇠 · 물
  var EL = { 甲: "나무", 乙: "나무", 丙: "불", 丁: "불", 戊: "흙", 己: "흙", 庚: "쇠", 辛: "쇠", 壬: "물", 癸: "물",
    寅: "나무", 卯: "나무", 巳: "불", 午: "불", 辰: "흙", 戌: "흙", 丑: "흙", 未: "흙", 申: "쇠", 酉: "쇠", 亥: "물", 子: "물" };
  var ANIMAL = { 子: "쥐", 丑: "소", 寅: "호랑이", 卯: "토끼", 辰: "용", 巳: "뱀", 午: "말", 未: "양", 申: "원숭이", 酉: "닭", 戌: "개", 亥: "돼지" };
  var DST = [[Date.UTC(1987, 4, 10, 2), Date.UTC(1987, 9, 11, 3)], [Date.UTC(1988, 4, 8, 2), Date.UTC(1988, 9, 9, 3)]];
  // 태어난 곳 경도 (시청 · 군청 기준, 동경 °). 시간 보정 = (경도 - 135) × 4분
  var REGIONS = [["서울", [["서울", 126.98]]],
    ["부산", [["부산", 129.08],
    ["기장군", 129.22]]],
    ["대구", [["대구", 128.6],
    ["달성군", 128.43],
    ["군위군", 128.57]]],
    ["인천", [["인천", 126.71],
    ["강화군", 126.49],
    ["옹진군(영흥 · 덕적 등)", 126.25],
    ["옹진군(백령 · 대청 · 연평)", 124.95]]],
    ["광주", [["광주", 126.85]]],
    ["대전", [["대전", 127.38]]],
    ["울산", [["울산", 129.31],
    ["울주군", 129.24]]],
    ["세종", [["세종 (옛 연기군)", 127.29]]],
    ["경기", [["수원", 127.03],
    ["성남", 127.13],
    ["고양", 126.83],
    ["용인", 127.18],
    ["부천", 126.77],
    ["안산", 126.83],
    ["안양", 126.95],
    ["남양주", 127.22],
    ["화성", 126.83],
    ["평택", 127.11],
    ["의정부", 127.03],
    ["시흥", 126.8],
    ["파주", 126.78],
    ["김포", 126.72],
    ["광명", 126.86],
    ["광주(경기)", 127.26],
    ["군포", 126.94],
    ["하남", 127.21],
    ["오산", 127.08],
    ["이천", 127.44],
    ["안성", 127.28],
    ["의왕", 126.97],
    ["양주", 127.05],
    ["구리", 127.13],
    ["포천", 127.2],
    ["여주", 127.64],
    ["동두천", 127.06],
    ["과천", 126.99],
    ["연천군", 127.07],
    ["가평군", 127.51],
    ["양평군", 127.49]]],
    ["강원", [["춘천", 127.73],
    ["원주", 127.92],
    ["강릉", 128.88],
    ["동해", 129.11],
    ["태백", 128.99],
    ["속초", 128.59],
    ["삼척", 129.17],
    ["홍천군", 127.89],
    ["횡성군", 127.98],
    ["영월군", 128.46],
    ["평창군", 128.39],
    ["정선군", 128.66],
    ["철원군", 127.31],
    ["화천군", 127.71],
    ["양구군", 127.99],
    ["인제군", 128.17],
    ["고성군(강원)", 128.47],
    ["양양군", 128.62]]],
    ["충북", [["청주 (청원 포함)", 127.49],
    ["충주", 127.93],
    ["제천", 128.19],
    ["보은군", 127.73],
    ["옥천군", 127.57],
    ["영동군", 127.78],
    ["증평군", 127.58],
    ["진천군", 127.44],
    ["괴산군", 127.79],
    ["음성군", 127.69],
    ["단양군", 128.37]]],
    ["충남", [["천안", 127.11],
    ["공주", 127.12],
    ["보령 (옛 대천)", 126.61],
    ["아산 (옛 온양)", 127.0],
    ["서산", 126.45],
    ["논산", 127.1],
    ["계룡", 127.25],
    ["당진", 126.65],
    ["금산군", 127.49],
    ["부여군", 126.91],
    ["서천군", 126.69],
    ["청양군", 126.8],
    ["홍성군", 126.66],
    ["예산군", 126.85],
    ["태안군", 126.3]]],
    ["전북", [["전주", 127.15],
    ["군산", 126.74],
    ["익산 (옛 이리)", 126.96],
    ["정읍", 126.86],
    ["남원", 127.39],
    ["김제", 126.88],
    ["완주군", 127.16],
    ["진안군", 127.43],
    ["무주군", 127.66],
    ["장수군", 127.52],
    ["임실군", 127.28],
    ["순창군", 127.14],
    ["고창군", 126.7],
    ["부안군", 126.73]]],
    ["전남", [["목포", 126.39],
    ["여수 (여천 포함)", 127.66],
    ["순천", 127.49],
    ["나주", 126.71],
    ["광양", 127.7],
    ["담양군", 126.99],
    ["곡성군", 127.29],
    ["구례군", 127.46],
    ["고흥군", 127.28],
    ["보성군", 127.08],
    ["화순군", 126.99],
    ["장흥군", 126.91],
    ["강진군", 126.77],
    ["해남군", 126.6],
    ["영암군", 126.7],
    ["무안군", 126.48],
    ["함평군", 126.52],
    ["영광군", 126.51],
    ["장성군", 126.78],
    ["완도군", 126.76],
    ["진도군", 126.26],
    ["신안군", 126.35],
    ["신안군(흑산 · 가거도)", 125.4]]],
    ["경북", [["포항", 129.37],
    ["경주", 129.22],
    ["김천", 128.11],
    ["안동", 128.73],
    ["구미", 128.34],
    ["영주", 128.62],
    ["영천", 128.94],
    ["상주", 128.16],
    ["문경 (옛 점촌)", 128.19],
    ["경산", 128.74],
    ["의성군", 128.7],
    ["청송군", 129.06],
    ["영양군", 129.11],
    ["영덕군", 129.37],
    ["청도군", 128.73],
    ["고령군", 128.26],
    ["성주군", 128.28],
    ["칠곡군", 128.4],
    ["예천군", 128.45],
    ["봉화군", 128.73],
    ["울진군", 129.4],
    ["울릉군 (독도)", 130.91]]],
    ["경남", [["창원 (마산 · 진해 포함)", 128.68],
    ["진주", 128.11],
    ["통영 (옛 충무)", 128.43],
    ["사천 (옛 삼천포)", 128.06],
    ["김해", 128.89],
    ["밀양", 128.75],
    ["거제 (옛 장승포)", 128.62],
    ["양산", 129.04],
    ["의령군", 128.26],
    ["함안군", 128.41],
    ["창녕군", 128.49],
    ["고성군(경남)", 128.32],
    ["남해군", 127.89],
    ["하동군", 127.75],
    ["산청군", 127.87],
    ["함양군", 127.73],
    ["거창군", 127.91],
    ["합천군", 128.17]]],
    ["제주", [["제주시 (북제주 포함)", 126.53],
    ["서귀포 (남제주 포함)", 126.56]]],
    ["북한", [["평양", 125.75],
    ["남포", 125.41],
    ["개성", 126.55],
    ["신의주", 124.4],
    ["해주", 125.72],
    ["사리원", 125.76],
    ["원산", 127.44],
    ["함흥", 127.54],
    ["청진", 129.78],
    ["김책", 129.2],
    ["혜산", 128.18],
    ["강계", 126.6],
    ["평성", 125.91],
    ["나선", 130.3]]],
    ["해외 · 모름", [["해외에서 태어남 · 모름", 126.98]]]];
  var CITIES = {};
  REGIONS.forEach(function (r) { r[1].forEach(function (c) { CITIES[r[0] + " " + c[0]] = c[1]; }); });

  // 2027 정미년: 해의 글자 丁(불)이 태어난 날 글자(나)에게 무엇인지 → 쉬운 말 풀이
  var Y2027 = {
    나무: { title: "재능이 드러나는 해", body: "나무가 불을 키우듯, 내 안의 재능 · 말 · 손재주가 밖으로 나와요. 일 · 표현 · 부업에서 반응이 오는 해예요." },
    불: { title: "사람이 몰리는 해", body: "같은 불이 하나 더 들어와요. 동료 · 친구 · 경쟁자가 늘어요. 함께하면 힘이 되지만 돈 나갈 일도 같이 늘어요." },
    흙: { title: "배우고 도움받는 해", body: "불이 흙을 만들듯, 나를 받쳐 주는 힘이 들어와요. 공부 · 자격증 · 도와주는 사람이 생기는 해예요." },
    쇠: { title: "직장 · 자리가 움직이는 해", body: "불이 쇠를 다듬듯, 일과 자리에서 시험과 기회가 같이 와요. 승진 · 책임이 커지는 해예요.", f: "여자는 연애운도 함께 들어와요." },
    물: { title: "돈이 들어오는 해", body: "물이 불을 다루듯, 내가 쥐고 굴릴 수 있는 돈과 기회가 들어와요.", m: "남자는 연애운도 함께 들어와요." },
  };
  var FIRE = [
    "사주에 불이 하나도 없어요. 2027년은 평생 없던 기운이 1년 내내 들어오는, 처음 겪는 해예요.",
    "사주에 불이 조금 있어요. 2027년엔 그 불이 커져서 평소보다 변화를 또렷하게 느낄 거예요.",
    "사주에 불이 적당히 있어요. 익숙한 기운이 더해지는 해라 하던 일을 키우기 좋아요.",
    "사주에 불이 많아요. 2027년엔 불이 더 들어와 과열되기 쉬워요. 쉬어 가는 날을 꼭 챙기세요.",
  ];

  function shiftMin(t, min) { return t + min * 60000; }
  function parts(t) { var d = new Date(t); return [d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate(), d.getUTCHours(), d.getUTCMinutes()]; }

  // input: {cal:"solar"|"lunar", leap:bool, y,m,d, h (null=모름), mi, sex:"남"|"여"|"", lon}
  function chart(inp) {
    var y = inp.y, m = inp.m, d = inp.d, notes = [];
    if (inp.cal === "lunar") {
      var s0 = Lunar.fromYmd(y, inp.leap ? -m : m, d).getSolar();
      y = s0.getYear(); m = s0.getMonth(); d = s0.getDay();
      notes.push("음력 " + inp.y + "." + inp.m + "." + inp.d + (inp.leap ? "(윤달)" : "") + " = 양력 " + y + "." + m + "." + d);
    }
    var hasTime = inp.h !== null && inp.h !== undefined;
    var t = Date.UTC(y, m - 1, d, hasTime ? inp.h : 12, hasTime ? inp.mi || 0 : 0);
    if (hasTime) {
      for (var i = 0; i < DST.length; i++) if (t >= DST[i][0] && t < DST[i][1]) { t = shiftMin(t, -60); notes.push("서머타임 기간이라 1시간 뺐어요"); }
      if (y >= 1948 && y <= 1960) notes.push("1948~1960년생은 서머타임 여부를 한 번 더 확인하세요");
      var std = (t >= Date.UTC(1954, 2, 21) && t < Date.UTC(1961, 7, 10)) ? 127.5 : 135.0;
      var lon = inp.lon || 126.98, adj = Math.round((lon - std) * 4);
      t = shiftMin(t, adj);
      notes.push("태어난 곳 기준 시간 보정 " + (adj > 0 ? "+" : "") + adj + "분");
    } else notes.push("태어난 시를 몰라서 여섯 글자로 봤어요");
    var p = parts(t);
    var lu = Solar.fromYmdHms(p[0], p[1], p[2], p[3], p[4], 0).getLunar();
    var ec = lu.getEightChar(); ec.setSect(2);
    if (hasTime && p[3] === 23) {
      var ec1 = lu.getEightChar(); ec1.setSect(1);
      if (ec1.getDay() !== ec.getDay()) notes.push("밤 11시대 출생: 보는 방법에 따라 태어난 날 글자가 " + ec.getDayGan() + " 또는 " + ec1.getDayGan() + "(다음 날)일 수 있어요");
    }
    var cols = [["태어난 해", ec.getYearGan(), ec.getYearZhi()], ["태어난 달", ec.getMonthGan(), ec.getMonthZhi()], ["태어난 날", ec.getDayGan(), ec.getDayZhi()]];
    if (hasTime) cols.push(["태어난 시", ec.getTimeGan(), ec.getTimeZhi()]);
    var count = { 나무: 0, 불: 0, 흙: 0, 쇠: 0, 물: 0 };
    cols.forEach(function (c) { count[EL[c[1]]]++; count[EL[c[2]]]++; });
    var me = EL[ec.getDayGan()];
    var fire = count["불"];
    var animal = ANIMAL[ec.getYearZhi()];
    var y27 = Y2027[me];
    var extra = inp.sex === "여" ? y27.f : inp.sex === "남" ? y27.m : (y27.f || y27.m);
    var pillars = cols.map(function (c, i) { return { pos: ["년", "월", "일", "시"][i], g: c[1], z: c[2] }; });
    var dayun = [];
    if (inp.sex === "남" || inp.sex === "여") {
      ec.getYun(inp.sex === "남" ? 1 : 0).getDaYun().slice(1, 10).forEach(function (dy) { dayun.push({ age: dy.getStartAge(), year: dy.getStartYear(), gz: dy.getGanZhi() }); });
    }
    return {
      pillars: pillars, dayun: dayun, sex: inp.sex || "", hasTime: hasTime,
      notes: notes, cols: cols, count: count, me: me, meChar: ec.getDayGan(), fire: fire,
      fireText: FIRE[Math.min(fire, 3)],
      y2027: { title: y27.title, body: y27.body, extra: extra || "" },
      animal: animal, months: animalMonths(animal),
      fire6: cols.slice(0, 3).reduce(function (t, c) { return t + (EL[c[1]] === "불") + (EL[c[2]] === "불"); }, 0),
      year: (function () { var r = yearScore(ec.getYearGan() + ec.getYearZhi()); var t = table30(), sorted = t.map(function (x) { return x.score; });
        r.better = sorted.filter(function (v) { return v > r.score; }).length; r.of = t.length; return r; })(),
      samjae: samjae(ec.getYearZhi()),
      corrected: hasTime ? p : null,
    };
  }

  function animalMonths(a) {
    var sc = (root.BY2027 || {})[a] || [], M = root.MONTHS2027 || [];
    var bad = [], good = [], all = [];
    sc.forEach(function (c, i) {
      var m = { label: M[i].label, range: M[i].range, gz: M[i].gz, score: c.s, rel: c.r, grade: c.g };
      all.push(m); if (c.s <= -3) bad.push(m); if (c.s >= 2) good.push(m);
    });
    return { bad: bad, good: good, all: all };
  }

  // ── 4편 생년 점수 (unse2027/tools/table.py와 같은 규칙) · 3편 삼재 ──
  var pairIn = function (a, b, list) { return list.some(function (p) { return (p[0] === a && p[1] === b) || (p[0] === b && p[1] === a); }); };
  var STEM_CLASH = ["甲庚", "乙辛", "丙壬", "丁癸"], STEM_UNION = ["甲己", "乙庚", "丙辛", "丁壬", "戊癸"];
  var CHUNG = ["子午", "丑未", "寅申", "卯酉", "辰戌", "巳亥"], HYUNG = ["丑戌", "戌未", "未丑", "寅巳", "巳申", "寅申", "子卯"];
  var PA = ["子酉", "丑辰", "寅亥", "卯午", "巳申", "戌未"], WONJIN = ["子未", "丑午", "寅酉", "卯申", "辰亥", "巳戌"];
  var HAE = ["子未", "丑午", "寅巳", "卯辰", "申亥", "酉戌"], YUKHAP = ["子丑", "寅亥", "卯戌", "辰酉", "巳申", "午未"];
  var SAMHAP = ["申子辰", "亥卯未", "寅午戌", "巳酉丑"];
  var SAMJAE = { 申子辰: "寅卯辰", 亥卯未: "巳午未", 寅午戌: "申酉戌", 巳酉丑: "亥子丑" };
  var W = { 충: -3, 천간충: -2, 형: -2, 파: -1, 원진: -1, 해: -1, 본명년: -1, 날삼재: -1, 삼재: -1, 육합: 2, 천간합: 2, 삼합: 1 };
  var TS = "丁", TB = "未";
  function yearScore(gz) {
    var s = gz[0], b = gz[1], rel = [];
    if (pairIn(s, TS, STEM_CLASH)) rel.push("천간충");
    if (pairIn(s, TS, STEM_UNION)) rel.push("천간합");
    if (b === TB) rel.push("본명년"); else if (pairIn(b, TB, CHUNG)) rel.push("충");
    if (b !== TB && pairIn(b, TB, HYUNG)) rel.push("형");
    if (pairIn(b, TB, PA)) rel.push("파");
    if (pairIn(b, TB, WONJIN)) rel.push("원진");
    if (pairIn(b, TB, HAE)) rel.push("해");
    if (pairIn(b, TB, YUKHAP)) rel.push("육합");
    var grp = SAMHAP.filter(function (g) { return g.indexOf(b) >= 0; })[0];
    if (grp.indexOf(TB) >= 0 && b !== TB) rel.push("삼합");
    if (SAMJAE[grp].indexOf(TB) >= 0) rel.push(SAMJAE[grp][2] === TB ? "날삼재" : "삼재");
    return { gz: gz, rel: rel, score: rel.reduce(function (t, r) { return t + (W[r] || 0); }, 0) };
  }
  var yearGz = function (y) { return Solar.fromYmdHms(y, 6, 1, 12, 0, 0).getLunar().getYearInGanZhiExact(); };
  var TABLE30 = null;
  function table30() {
    if (TABLE30) return TABLE30;
    TABLE30 = [];
    for (var y = 1980; y <= 2009; y++) { var r = yearScore(yearGz(y)); r.year = y; r.animal = ANIMAL[r.gz[1]]; TABLE30.push(r); }
    return TABLE30;
  }
  // 삼재: 내 띠 그룹이 삼재를 맞는 3년 (들 · 눌 · 날)
  function samjae(branch) {
    var grp = SAMHAP.filter(function (g) { return g.indexOf(branch) >= 0; })[0], sj = SAMJAE[grp];
    var cycle = [];
    for (var y = 2019; y <= 2045; y++) { var b = yearGz(y)[1], k = sj.indexOf(b); if (k >= 0) cycle.push({ year: y, kind: ["들삼재", "눌삼재", "날삼재"][k] }); }
    return { group: grp.split("").map(function (c) { return ANIMAL[c]; }), years: cycle, in2027: sj.indexOf(TB) >= 0 ? ["들삼재", "눌삼재", "날삼재"][sj.indexOf(TB)] : null };
  }

  var api = { chart: chart, table30: table30, yearScore: yearScore, EL: EL, STEM_KO: STEM_KO, BR_KO: BR_KO, CITIES: CITIES, REGIONS: REGIONS, ANIMAL: ANIMAL };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Saju = api;
})(typeof window !== "undefined" ? window : globalThis);
