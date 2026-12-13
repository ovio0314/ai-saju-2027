/* AI 역술가 상세 풀이 — 금전운 · 연애운 · 이직운 · 결혼운 · 자녀운 (2026-12-13)
 * 전통 명리 규칙(십신 · 신강/신약 · 도화/역마 · 배우자궁/자녀궁 · 대운 · 2027 丁未 세운 · 월운)으로 계산하고,
 * 풀이 문장은 AI 역술가(Claude)가 규칙마다 미리 써 둔 것을 조합합니다. 같은 입력이면 늘 같은 풀이.
 * 용어는 쉬운 말 먼저, 전문 용어는 괄호로만.
 */
(function (root) {
  var S = root.Saju || (typeof require !== "undefined" ? require("./saju.js") : null);
  var STEMS = "甲乙丙丁戊己庚辛壬癸";
  var EL5 = { 甲: "木", 乙: "木", 丙: "火", 丁: "火", 戊: "土", 己: "土", 庚: "金", 辛: "金", 壬: "水", 癸: "水" };
  var GEN = { 木: "火", 火: "土", 土: "金", 金: "水", 水: "木" }, CTRL = { 木: "土", 土: "水", 水: "火", 火: "金", 金: "木" };
  var MAIN = { 子: "癸", 丑: "己", 寅: "甲", 卯: "乙", 辰: "戊", 巳: "丙", 午: "丁", 未: "己", 申: "庚", 酉: "辛", 戌: "戊", 亥: "壬" };
  var GROUP = { 비견: "비겁", 겁재: "비겁", 식신: "식상", 상관: "식상", 정재: "재성", 편재: "재성", 정관: "관성", 편관: "관성", 정인: "인성", 편인: "인성" };
  var HELP = { 비견: 1, 겁재: 1, 정인: 1, 편인: 1 };
  var POS = { 년: "태어난 해", 월: "태어난 달", 일: "태어난 날", 시: "태어난 시" };

  function sipsin(me, o) {
    var same = STEMS.indexOf(me) % 2 === STEMS.indexOf(o) % 2, a = EL5[me], b = EL5[o];
    if (a === b) return same ? "비견" : "겁재";
    if (GEN[a] === b) return same ? "식신" : "상관";
    if (CTRL[a] === b) return same ? "편재" : "정재";
    if (CTRL[b] === a) return same ? "편관" : "정관";
    return same ? "편인" : "정인";
  }
  var pairIn = function (a, b, list) { return list.some(function (p) { return (p[0] === a && p[1] === b) || (p[0] === b && p[1] === a); }); };
  var CHUNG = ["子午", "丑未", "寅申", "卯酉", "辰戌", "巳亥"], YUKHAP = ["子丑", "寅亥", "卯戌", "辰酉", "巳申", "午未"];
  var HYUNG = ["丑戌", "戌未", "未丑", "寅巳", "巳申", "寅申", "子卯"], SAMHAP = ["申子辰", "亥卯未", "寅午戌", "巳酉丑"];
  var STEM_CLASH = ["甲庚", "乙辛", "丙壬", "丁癸"], STEM_UNION = ["甲己", "乙庚", "丙辛", "丁壬", "戊癸"];
  function rel(a, b) {
    if (a === b) return [];
    var r = [];
    if (pairIn(a, b, CHUNG)) r.push("충");
    if (pairIn(a, b, HYUNG)) r.push("형");
    if (pairIn(a, b, YUKHAP)) r.push("육합");
    if (SAMHAP.some(function (g) { return g.indexOf(a) >= 0 && g.indexOf(b) >= 0; })) r.push("삼합");
    return r;
  }
  var groupOf = function (b) { return SAMHAP.filter(function (g) { return g.indexOf(b) >= 0; })[0]; };
  var DOHWA = { 申子辰: "酉", 寅午戌: "卯", 巳酉丑: "午", 亥卯未: "子" };
  var YEOKMA = { 申子辰: "寅", 寅午戌: "申", 巳酉丑: "亥", 亥卯未: "巳" };
  var MONEY = { 정재: 2, 편재: 2, 식신: 1, 상관: 1, 겁재: -2, 비견: -1 };
  var WORK = { 정관: 2, 정인: 1, 편관: 1, 상관: -1 };
  var stars = function (v) { return v >= 3 ? 5 : v >= 2 ? 4 : v >= 0 ? 3 : v >= -2 ? 2 : 1; };

  // ── 사주 분석 (모든 운이 같이 씀) ──
  function analyze(r) {
    var P = r.pillars, me = P[2].g, items = [];
    P.forEach(function (p) {
      if (p.pos !== "일") items.push({ pos: p.pos, kind: "천간", ch: p.g, ss: sipsin(me, p.g) });
      items.push({ pos: p.pos, kind: "지지", ch: p.z, ss: sipsin(me, MAIN[p.z]) });
    });
    var cnt = { 비겁: 0, 식상: 0, 재성: 0, 관성: 0, 인성: 0 }, ss = {};
    items.forEach(function (it) { cnt[GROUP[it.ss]]++; ss[it.ss] = (ss[it.ss] || 0) + 1; });
    var month = items.filter(function (it) { return it.pos === "월" && it.kind === "지지"; })[0];
    var day = items.filter(function (it) { return it.pos === "일" && it.kind === "지지"; })[0];
    var helpN = items.filter(function (it) { return HELP[it.ss]; }).length;
    var sc = (HELP[month.ss] ? 1 : 0) + (HELP[day.ss] ? 1 : 0) + (helpN >= (r.hasTime ? 3 : 2) ? 1 : 0);
    var strong = sc >= 2;
    var branches = P.map(function (p) { return p.z; });
    var bases = [P[0].z, P[2].z];
    var dohwa = bases.some(function (b) { return branches.indexOf(DOHWA[groupOf(b)]) >= 0; });
    var yeokma = bases.some(function (b) { return branches.indexOf(YEOKMA[groupOf(b)]) >= 0; });
    var s27 = [sipsin(me, "丁"), sipsin(me, "己")];
    var rel27 = {};
    P.forEach(function (p) { var x = rel(p.z, "未"); if (x.length) rel27[p.pos] = x; });
    var stemU = pairIn(me, "丁", STEM_UNION), stemC = pairIn(me, "丁", STEM_CLASH);
    var M = root.MONTHS2027 || [];
    var months = M.map(function (m) {
      var a = [sipsin(me, m.gz[0]), sipsin(me, MAIN[m.gz[1]])];
      var cl = pairIn(me, m.gz[0], STEM_CLASH) ? 1 : 0, un = pairIn(me, m.gz[0], STEM_UNION) ? 1 : 0;
      var want = r.sex === "남" ? ["정재", "편재"] : ["정관", "편관"];
      var dayAdj = (pairIn(P[2].z, m.gz[1], YUKHAP) ? 1 : 0) - (pairIn(P[2].z, m.gz[1], CHUNG) ? 1 : 0);
      return { label: m.label, range: m.range, gz: m.gz, ss: a,
        money: a.reduce(function (t, s) { return t + (MONEY[s] || 0); }, 0) - cl,
        work: a.reduce(function (t, s) { return t + (WORK[s] || 0); }, 0) - cl,
        love: a.reduce(function (t, s) { return t + (want.indexOf(s) >= 0 ? 2 : 0); }, 0) + un - cl + dayAdj,
        child: a.reduce(function (t, s) { return t + ((r.sex === "남" ? ["정관", "편관"] : ["식신", "상관"]).indexOf(s) >= 0 ? 1 : 0); }, 0) };
    });
    var dayun = (r.dayun || []).map(function (d) { return { age: d.age, year: d.year, gz: d.gz, ss: [sipsin(me, d.gz[0]), sipsin(me, MAIN[d.gz[1]])], dayRel: rel(P[2].z, d.gz[1]) }; });
    return { me: me, items: items, cnt: cnt, ss: ss, strong: strong, month: month, day: day, dohwa: dohwa, yeokma: yeokma,
      s27: s27, rel27: rel27, stemU: stemU, stemC: stemC, months: months, dayun: dayun, sex: r.sex, hasTime: r.hasTime, P: P };
  }

  function best(months, k) { var mx = Math.max.apply(null, months.map(function (m) { return m[k]; })); return mx > 0 ? months.filter(function (m) { return m[k] === mx; }) : []; }
  function worst(months, k) { var mn = Math.min.apply(null, months.map(function (m) { return m[k]; })); return mn < 0 ? months.filter(function (m) { return m[k] === mn; }) : []; }
  var mtxt = function (list) { return list.slice(0, 3).map(function (m) { return m.label + "(" + m.range + ")"; }).join(" · "); };
  var has = function (a, list) { return list.some(function (s) { return a.ss[s]; }); };
  var n = function (a, s) { return a.ss[s] || 0; };

  // 2027 앞 글자 · 뒤 글자가 나에게 무엇인지 — 분야별 한 줄
  var Y27 = {
    money: { 정재: "월급 · 고정 수입처럼 확실한 돈", 편재: "부수입 · 거래 · 투자처럼 움직이는 돈", 식신: "재능 · 손재주가 돈으로 바뀌는 기운", 상관: "말 · 아이디어로 버는 기회(지출도 같이 늘어요)",
      비견: "들어온 만큼 같이 쓰는 사람", 겁재: "빌려주기 · 동업으로 새기 쉬운 기운", 정관: "돈보다 자리 · 책임(월급은 안정)", 편관: "갑자기 나갈 돈 · 책임의 압박", 정인: "공부 · 자격 · 계약서 쪽으로 쓰는 돈", 편인: "새로 배우는 데 쓰는 돈" },
    work: { 정관: "승진 · 인정", 편관: "책임 · 압박, 그리고 스카우트", 정인: "자격 · 합격 · 문서", 편인: "새 분야 공부 · 방향 전환", 식신: "내 일 · 부업 시작", 상관: "윗사람과 충돌 · 퇴사 충동",
      정재: "꾸준한 성과 · 연봉", 편재: "성과급 · 영업 성과", 비견: "경쟁자 · 동료가 늘어남", 겁재: "자리 경쟁 · 팀 갈등" },
  };
  var EL_KO = { 木: "나무", 火: "불", 土: "흙", 金: "쇠", 水: "물" };

  // ── 💰 금전운 ──
  function money(a) {
    var jae = a.cnt.재성, sik = a.cnt.식상, bi = a.cnt.비겁, jj = n(a, "정재"), pj = n(a, "편재");
    var type, head, base;
    if (jae === 0 && sik >= 1) { type = "재능형"; head = "재능이 돈이 되는 사람";
      base = ["사주에 돈 글자(재성)가 겉으로는 보이지 않아요. 그래서 '돈 욕심이 없어 보인다'는 말을 듣곤 하죠.",
        "하지만 재능 글자(식상)가 있어서, 내가 잘하는 걸 꾸준히 하면 그게 돈으로 바뀌는 구조예요. 돈을 쫓을 때보다 '이거 잘한다'는 말을 들을 때 수입이 따라와요.",
        "월급 하나에 머물기보다 내 이름이 걸린 결과물(작업물 · 콘텐츠 · 손기술)을 하나씩 쌓아 두면, 그게 나중에 가장 든든한 통장이 돼요."]; }
    else if (jae === 0) { type = "축적형"; head = "실력과 사람이 먼저 쌓이는 사람";
      base = ["사주에 돈 글자(재성)도 재능 글자(식상)도 겉으로 드러나 있지 않아요. 돈 얘기가 나오면 괜히 피곤하고, 계산보다 의리를 먼저 챙기는 편이죠.",
        "이런 사주는 한 번에 크게 벌기보다 자리 · 실력 · 사람이 먼저 쌓이고, 돈은 그 뒤에 따라와요. 조급해질수록 손해 보는 선택을 하기 쉬워요.",
        "자격 · 경력처럼 시간이 갈수록 값이 오르는 것에 투자하는 게 이 사주의 돈 버는 방식이에요."]; }
    else if (jae >= 3 && !a.strong) { type = "큰그릇 · 힘 기르기"; head = "돈 그릇은 큰데, 담을 힘을 길러야 하는 사람";
      base = ["돈 글자(재성)가 많은 사주예요. 돈 냄새를 잘 맡고 현실 감각이 좋아서 '어떻게 하면 돈이 되는지'가 금방 보여요.",
        "그런데 내 힘보다 돈 기운이 커서(재다신약), 벌어도 지키기 어렵거나 돈 때문에 몸과 마음이 먼저 지칠 수 있어요. 열심히 했는데 남는 게 없다는 느낌, 겪어 봤을 거예요.",
        "욕심을 한 번에 키우기보다 통장을 나눠 담고, 체력과 사람(나를 돕는 글자)을 먼저 챙기는 게 이 사주의 비결이에요."]; }
    else if (jae >= 3) { type = "큰그릇"; head = "큰돈을 다룰 그릇이 있는 사람";
      base = ["돈 글자(재성)가 많고 내 힘도 단단한 사주예요. 큰돈이 오가는 자리에서 오히려 침착해지고, 남들이 망설일 때 결정하는 편이죠.",
        "사업 · 영업 · 투자처럼 돈을 직접 다루는 일에서 그릇이 드러나요. 숫자 감각이 좋아서 손해 볼 자리를 먼저 알아보는 타입이에요.",
        "다만 잘될 때 자신감이 과해지는 순간을 조심해야 해요. 한 번에 다 거는 결정만 피하면 크게 남기는 사주예요."]; }
    else if (jj >= pj) { type = "저축형"; head = "차곡차곡 모아서 결국 남기는 사람";
      base = ["꼬박꼬박 들어오는 돈, 아껴서 모으는 돈과 인연이 깊어요(정재). 통장에 숫자가 쌓여야 마음이 편하고, 충동구매를 하고 나면 며칠은 마음이 쓰이죠.",
        "큰 한 방보다 월급 · 저축 · 적금처럼 계단식으로 늘리는 게 맞는 사람이에요. 남들이 보기엔 느려도 결국 가장 많이 남기는 타입이에요.",
        "남들 따라 급하게 투자했다가 마음고생한 적이 있다면, 그건 내 방식이 아니었기 때문이에요."]; }
    else { type = "흐름형"; head = "돈이 흐르는 길을 여러 개 만드는 사람";
      base = ["크게 들어오고 크게 나가는, 흐르는 돈과 인연이 있어요(편재). 지갑을 잘 열어서 '돈 잘 쓴다'는 말도 듣지만, 그만큼 사람과 기회가 모여요.",
        "월급 하나보다 부업 · 거래 · 사업처럼 돈이 오가는 통로가 여러 개일 때 힘이 나요. 한 군데 묶여 있으면 오히려 답답하죠.",
        "들어오는 길만큼 나가는 길도 넓은 사주라, '자동으로 빠져나가는 저축' 하나만 있어도 결과가 크게 달라져요."]; }

    var leaks = [];
    if (bi >= 3 || n(a, "겁재") >= 2) leaks.push(["사람 때문에 새는 돈", "부탁을 거절하기 어렵고, 밥값 · 경조사 · 빌려준 돈이 생각보다 커요. 동업이나 돈거래는 '종이에 적지 않으면 안 한다'를 원칙으로 두세요."]);
    if (n(a, "상관") >= 2) leaks.push(["기분 따라 새는 돈", "스트레스를 쇼핑 · 장비 · 자기계발로 푸는 편이에요. 장바구니에 담고 하루 묵히는 습관 하나로 꽤 많이 막아져요."]);
    if (a.cnt.인성 >= 3) leaks.push(["생각만 하다 새는 돈", "준비 · 공부에 돈을 쓰고 정작 실행할 타이밍을 놓치기 쉬워요. 공부 비용에 상한선을 정해 두세요."]);
    if (jae >= 3 && !a.strong) leaks.push(["욕심 때문에 새는 돈", "수익이 높아 보이는 제안에 약해요. 한 번에 몰지 말고, 잃어도 괜찮은 만큼만 나눠서 하세요."]);
    if (!leaks.length) leaks.push(["작게 쌓이는 돈", "큰 구멍은 없는 편이에요. 다만 구독료 · 자동결제처럼 작은 돈이 쌓이는 타입이라, 석 달에 한 번만 정리해도 충분해요."]);

    var v = a.s27.reduce(function (t, s) { return t + (MONEY[s] || 0); }, 0) - (a.stemC ? 1 : 0);
    var y = ["2027년 앞 글자 불(丁)은 나에게 " + Y27.money[a.s27[0]] + ", 뒤 글자 흙(未)은 " + Y27.money[a.s27[1]] + "이에요."];
    if (a.rel27["일"] && a.rel27["일"].indexOf("충") >= 0 || a.rel27["월"] && a.rel27["월"].indexOf("충") >= 0) { v -= 1; y.push("생활 기반과 2027년이 정면으로 부딪혀서(충) 이사 · 차 · 집처럼 큰 지출이 생기기 쉬워요. 큰돈 결정은 한 달 더 생각하고 하세요."); }
    else if (a.rel27["일"] || a.rel27["월"]) { v += 1; y.push("내 사주와 2027년이 손을 잡는 자리가 있어서(합), 돈 되는 사람 · 정보가 들어오는 해예요."); }
    var b = best(a.months, "money"), w = worst(a.months, "money");
    var tips = { 재능형: ["잘하는 것 하나를 '팔 수 있는 형태'(상품 · 강의 · 외주)로 만들어 보기", "수입 통로를 월급 + 1개로 늘리기", "작업물 기록을 남겨 두기 — 나중에 몸값이 돼요"],
      축적형: ["자격증 · 경력처럼 시간이 쌓일수록 오르는 것에 쓰기", "급한 투자 권유는 일단 거절하기", "1년에 한 번 '내 몸값 점검'하기"],
      "큰그릇 · 힘 기르기": ["통장을 생활비 · 저축 · 도전 3개로 나누기", "체력이 떨어진 달엔 큰돈 결정 미루기", "나를 도와줄 사람(멘토 · 전문가) 한 명 두기"],
      큰그릇: ["한 번에 다 거는 결정은 피하기", "잘될 때 미리 떼어 두는 비상금 만들기", "숫자 감각을 살릴 수 있는 일(사업 · 영업 · 투자 공부) 키우기"],
      저축형: ["자동이체 저축 비율을 조금씩 올리기", "남들 투자 소식에 흔들리지 않기 — 내 속도가 정답", "1년 단위 목표 금액을 정해 두기"],
      흐름형: ["월급날 바로 빠져나가는 자동 저축 하나 만들기", "부업 · 거래는 기록 남기기", "돈이 잘 돌 때 일부를 묶어 두기"] };
    return {
      key: "money", icon: "💰", title: "금전운", stars: stars(v), head: head, tag: type,
      preview: [base[0], base[1], b.length ? "<b class='green'>2027 돈 들어오는 달</b> " + mtxt(b) : "<b>2027 돈 흐름</b> 크게 튀는 달 없이 고른 해예요."],
      tease: w.length ? "조심할 달 ●월 · 돈이 새는 구멍 " + leaks.length + "가지" : "돈이 새는 구멍 " + leaks.length + "가지",
      sections: [
        { h: "나는 어떤 돈 그릇일까?", ps: base.slice(2) },
        { h: "내 돈은 어디로 샐까?", ps: leaks.map(function (l) { return "<b>" + l[0] + "</b> · " + l[1]; }) },
        { h: "2027년 돈은 어떻게 흐를까?", ps: y },
        { h: "들어오는 달 · 조심할 달은?", ps: [(b.length ? "<b class='green'>들어오는 달</b> " + mtxt(b) : "<b>들어오는 달</b> 크게 튀는 달 없이 고른 해"), (w.length ? "<b class='red'>조심할 달</b> " + mtxt(w) + " — 큰 지출 · 돈거래 미루기" : "<b>조심할 달</b> 크게 걸리는 달 없음")] },
        { h: "그래서 이렇게 해 보세요", list: tips[type] },
      ],
    };
  }

  // ── 💕 연애운 ──
  var DAYP = {
    비견: ["친구 같은 연애", "밀당보다 솔직한 사람이 편하고, 연인에게도 내 영역을 지키고 싶어 해요. 다투면 자존심 때문에 먼저 연락하기 어렵죠."],
    겁재: ["친구 같은 연애", "같이 놀고 같이 도전하는 사람에게 끌려요. 다만 지기 싫은 마음이 커서, 사소한 걸로 기싸움이 붙을 때가 있어요."],
    식신: ["챙겨 주는 연애", "맛있는 걸 먹이고 웃게 해 주는 데서 사랑을 느껴요. 편안하고 다정한 사람에게 마음이 가요."],
    상관: ["표현이 확실한 연애", "감정을 숨기지 못하고, 재치 있고 말이 통하는 사람에게 끌려요. 서운할 때 말이 날카로워지는 게 숙제예요."],
    정재: ["믿음이 쌓이는 연애", "약속 · 생활 습관이 맞아야 마음이 놓여요. 한 사람과 오래 가는 편이고, 현실적인 계획을 함께 세울 때 사랑을 느껴요."],
    편재: ["설렘이 중요한 연애", "활동적이고 시원시원한 사람에게 끌리고, 여러 사람에게 호감을 받는 편이에요. 지루해지면 마음이 식는 걸 조심하세요."],
    정관: ["반듯한 연애", "듬직하고 예의 있는 사람에게 끌려요. 가볍게 시작하는 관계는 어렵고, 선을 지켜 주는 사람에게 마음을 열어요."],
    편관: ["강하게 끌리는 연애", "카리스마 있거나 살짝 위험한 매력에 약해요. 한번 빠지면 깊게 가는 편이라, 상대가 나를 존중하는지 꼭 보세요."],
    정인: ["이해받는 연애", "내 이야기를 끝까지 들어 주는 사람에게 마음이 가요. 연인에게 기대고 싶은 마음이 커서, 서운함을 쌓아 두지 않는 게 중요해요."],
    편인: ["거리가 필요한 연애", "생각이 깊고 독특한 사람에게 끌려요. 너무 붙어 있으면 답답해서, 혼자만의 시간을 인정해 주는 사람이 잘 맞아요."],
  };
  function love(a) {
    if (!a.sex) return needSex("love", "💕", "연애운");
    var want = a.sex === "남" ? ["정재", "편재"] : ["정관", "편관"], cntL = n(a, want[0]) + n(a, want[1]);
    var dp = DAYP[a.day.ss];
    var star;
    if (cntL === 0) star = "인연 글자(" + (a.sex === "남" ? "재성" : "관성") + ")가 겉에 없어요. 연애를 '해야 할 일' 뒤로 미루다가, 누가 먼저 다가와야 시작되는 편이죠. 대신 한번 시작하면 한 사람에게 깊이 가요.";
    else if (cntL >= 2) star = "인연 글자가 여럿 있어요. 인기가 있고 다가오는 사람도 많지만, 그만큼 선택이 어려워요. '누가 나를 편하게 하는가'를 기준으로 고르면 후회가 적어요.";
    else if (n(a, want[0])) star = "안정적인 인연 글자가 하나 자리 잡고 있어요. 여러 사람보다 한 사람과 오래, 깊게 가는 연애가 맞아요.";
    else star = "강렬한 끌림으로 시작하는 인연 글자가 있어요. 첫눈에 반하는 연애가 많지만, 오래 가려면 설렘 다음의 '편안함'을 확인하세요.";
    var dh = a.dohwa ? "첫인상에서 눈길을 끄는 매력 글자(도화)가 있어요. 본인은 잘 모르는데, 주변은 이미 호감을 느끼고 있는 타입이에요." : "매력 글자(도화)는 없지만, 오래 볼수록 매력이 드러나는 타입이에요. 첫 만남보다 세 번째 만남에서 강해요.";
    var v = a.s27.filter(function (s) { return want.indexOf(s) >= 0; }).length * 2 + (a.stemU ? 1 : 0) - (a.stemC ? 1 : 0);
    var y = [];
    if (a.s27.some(function (s) { return want.indexOf(s) >= 0; })) y.push("2027년에 인연 글자가 직접 들어와요. 새로운 만남이 생기거나, 지금 관계가 한 단계 나아가기 좋은 해예요.");
    if (a.stemU) y.push("2027년 앞 글자 불(丁)이 나를 뜻하는 글자와 손을 잡아요(합). 인연이 붙는 해라, 소개 · 모임을 피하지 마세요.");
    var dr = a.rel27["일"] || [];
    if (dr.indexOf("충") >= 0) { v -= 1; y.push("연인 자리(태어난 날 아래 글자)와 2027년이 부딪혀요(충). 이사 · 거리 · 생활 변화로 관계에 변화가 오기 쉬워요. 큰 결정은 감정이 가라앉은 뒤에."); }
    else if (dr.length) { v += 1; y.push("연인 자리와 2027년이 손을 잡아요(합). 가까운 관계가 더 단단해지는 해예요."); }
    if (!y.length) y.push("2027년은 인연이 저절로 찾아오기보다 내가 먼저 움직여야 열리는 해예요. 좋아하는 활동을 사람 있는 곳에서 해 보세요.");
    var b = best(a.months, "love");
    return {
      key: "love", icon: "💕", title: "연애운", stars: stars(v), head: dp[0], tag: a.dohwa ? "매력 글자 있음" : "",
      preview: [dp[1]],
      sections: [
        { h: "나에게 인연은 어떤 사람?", ps: [star] },
        { h: "내 매력은 어디서 나올까?", ps: [dh] },
        { h: "2027년 연애는 어떨까?", ps: y },
        { h: "인연은 몇 월에 올까?", ps: [b.length ? "<b class='green'>" + mtxt(b) + "</b> — 약속 · 소개 · 고백 타이밍" : "크게 튀는 달 없이 고른 해예요."] },
        { h: "그래서 이렇게 해 보세요", list: ["서운한 건 그날 말하기 — 쌓아 두면 크게 터져요", a.dohwa ? "인기가 있을수록 한 사람에게 분명하게" : "첫 만남에서 판단하지 말고 세 번은 만나 보기", "나를 편하게 하는 사람인지, 설레게만 하는 사람인지 구분하기"] },
      ],
    };
  }

  // ── 💼 이직운 ──
  var JOB = {
    관성: ["조직형", "규칙과 직급이 있는 곳에서 인정받을 때 힘이 나요. 맡은 일을 책임지고 해내는 사람이라, 평가가 분명한 곳이 잘 맞아요."],
    식상: ["전문가 · 크리에이터형", "내 방식대로 결과물을 만들 때 빛나요. 시키는 일만 반복하면 금방 지치고, 아이디어를 낼 수 있는 자리가 맞아요."],
    인성: ["공부 · 자격형", "전문 지식과 자격증이 무기가 되는 일이 맞아요. 배우는 게 멈추면 일도 재미없어지는 타입이에요."],
    재성: ["성과형", "숫자로 결과가 보이는 일(영업 · 기획 · 운영)에서 힘이 나요. 노력한 만큼 보상이 분명해야 동기가 생겨요."],
    비겁: ["독립 · 리더형", "내 팀 · 내 사업처럼 주도권이 있을 때 일이 잘 풀려요. 남의 결정에 끌려다니면 답답함이 커져요."],
  };
  function job(a) {
    var order = ["관성", "식상", "인성", "재성", "비겁"], top = order.reduce(function (t, g) { return a.cnt[g] > a.cnt[t] ? g : t; }, "관성");
    var J = JOB[top];
    var extra = [];
    if (n(a, "상관") && n(a, "정관")) extra.push("윗사람과 부딪히면 확 그만두고 싶어지는 글자 조합(상관견관)이 있어요. 퇴사는 감정이 아니라, 다음 자리를 정한 뒤에 하세요.");
    if (a.yeokma) extra.push("움직이는 글자(역마)가 있어 이직 · 이사 · 출장이 잦은 편이에요. 한곳에 오래 있기보다 옮기면서 커지는 사주예요.");
    if (!extra.length) extra.push("한번 자리를 잡으면 오래 가는 편이에요. 옮길 때는 '도망'이 아니라 '더 나은 자리'인지 확인하세요.");
    var v = a.s27.reduce(function (t, s) { return t + (WORK[s] || 0); }, 0) - (a.stemC ? 1 : 0);
    var y = ["2027년 앞 글자 불(丁)은 일에서 " + Y27.work[a.s27[0]] + ", 뒤 글자 흙(未)은 " + Y27.work[a.s27[1]] + "을 뜻해요."];
    var mr = a.rel27["월"] || [];
    if (mr.indexOf("충") >= 0) y.push("일터 자리(태어난 달 아래 글자)와 2027년이 부딪혀요(충). 조직 개편 · 부서 이동 · 이직처럼 환경이 흔들리는 해라, 준비된 사람에겐 옮길 타이밍이에요.");
    else if (mr.length) y.push("일터 자리와 2027년이 손을 잡아요(합). 지금 자리에서 기회가 오는 해라, 섣불리 옮기기보다 인정받는 쪽이 유리해요.");
    var b = best(a.months, "work"), w = worst(a.months, "work");
    return {
      key: "job", icon: "💼", title: "이직운", stars: stars(v), head: J[0], tag: "",
      preview: [J[1]],
      sections: [
        { h: "일할 때 나는 어떤 사람?", ps: extra },
        { h: "2027년, 옮겨도 될까?", ps: y },
        { h: "움직일 달 · 버틸 달은?", ps: [(b.length ? "<b class='green'>움직이기 좋은 달</b> " + mtxt(b) + " — 면접 · 연봉 협상 · 제안 받기" : "<b>움직이기 좋은 달</b> 크게 튀는 달 없음"), (w.length ? "<b class='red'>버틸 달</b> " + mtxt(w) + " — 감정적 사표 금지" : "")] },
        { h: "그래서 이렇게 해 보세요", list: { 관성: ["평가 · 승진 기준이 분명한 곳 고르기", "이직은 직급 · 직책이 오르는 쪽으로"], 식상: ["포트폴리오를 늘 최신으로", "내 결과물이 이름으로 남는 자리 고르기"], 인성: ["자격증 · 학위 하나를 다음 무기로", "배울 게 남은 회사인지 보기"], 재성: ["성과급 · 인센티브 구조 확인", "숫자로 내 성과를 정리해 두기"], 비겁: ["작게라도 내가 결정하는 일 맡기", "동업은 역할 · 지분을 종이에"] }[top].concat(["옮기기 전 3개월치 생활비 준비하기"]) },
      ],
    };
  }

  // ── 💍 결혼운 ──
  function marriage(a, birthYear) {
    if (!a.sex) return needSex("marriage", "💍", "결혼운");
    var sp = a.sex === "남" ? ["정재", "편재"] : ["정관", "편관"];
    var where = a.items.filter(function (it) { return sp.indexOf(it.ss) >= 0; }).map(function (it) { return it.pos; });
    var dr = [];
    a.P.forEach(function (p) { if (p.pos !== "일") rel(a.P[2].z, p.z).forEach(function (x) { dr.push(x); }); });
    var seat;
    if (dr.indexOf("충") >= 0) seat = "배우자 자리(태어난 날 아래 글자)가 다른 글자와 부딪혀요(충). 가까울수록 부딪히기 쉬운 자리라, 각자의 시간 · 공간이 있어야 오래 가요. 맞벌이 · 주말 부부처럼 적당한 거리가 오히려 편할 수 있어요.";
    else if (dr.indexOf("육합") >= 0 || dr.indexOf("삼합") >= 0) seat = "배우자 자리가 다른 글자와 손을 잡고 있어요(합). 인연을 붙잡는 힘이 있어서, 한번 맺은 관계를 오래 지키는 사주예요.";
    else if (dr.indexOf("형") >= 0) seat = "배우자 자리가 다른 글자와 서로 깎아내는 관계(형)예요. 서로 바로잡으려다 상처가 나기 쉬워요. 말투 하나가 관계를 지켜요.";
    else seat = "배우자 자리가 조용하고 안정적이에요. 큰 굴곡보다 잔잔하게 이어지는 결혼 생활과 인연이 있어요.";
    var when;
    if (!where.length) when = "배우자 글자(" + (a.sex === "남" ? "재성" : "관성") + ")가 겉에 없어요. 결혼을 서두르기보다 내 삶이 안정될 때 자연스럽게 오는 인연이 더 잘 맞아요. 늦은 결혼이 오히려 편안한 사주예요.";
    else if (where.indexOf("년") >= 0 || where.indexOf("월") >= 0) when = "배우자 글자가 " + where.filter(function (p) { return p !== "일" && p !== "시"; }).map(function (p) { return POS[p]; }).join(" · ") + " 쪽에 있어요. 인연이 비교적 일찍 오거나, 가족 · 지인 소개로 만나기 쉬운 사주예요.";
    else when = "배우자 글자가 " + where.map(function (p) { return POS[p]; }).join(" · ") + " 쪽에 있어요. 서두르지 않고 늦게 만나는 인연이 더 잘 맞는 사주예요.";
    var dy = a.dayun.filter(function (d) { return d.year + 9 >= 2020 && (d.ss.some(function (s) { return sp.indexOf(s) >= 0; }) || d.dayRel.indexOf("육합") >= 0); });
    var dyTxt = dy.length ? "배우자 인연이 들어오는 10년(대운): " + dy.slice(0, 3).map(function (d) { return d.year + "~" + (d.year + 9) + "년"; }).join(" · ") : "10년 운(대운)으로 보면 특정 시기에 몰리지 않고 고르게 열려 있어요.";
    var cur = a.dayun.filter(function (d) { return 2027 >= d.year && 2027 <= d.year + 9; })[0] || null;
    var v = a.s27.filter(function (s) { return sp.indexOf(s) >= 0; }).length * 2 + (a.stemU ? 1 : 0);
    var y = [];
    var d27 = a.rel27["일"] || [];
    if (a.s27.some(function (s) { return sp.indexOf(s) >= 0; })) y.push("2027년에 배우자 글자가 들어와요. 결혼 이야기가 오가거나 관계가 공식화되기 좋은 해예요.");
    if (d27.indexOf("충") >= 0) { v -= 1; y.push("배우자 자리와 2027년이 부딪혀요(충). 이사 · 집 · 생활 방식 문제로 의견이 갈리기 쉬우니, 큰 결정은 충분히 이야기한 뒤에."); }
    else if (d27.length) { v += 1; y.push("배우자 자리와 2027년이 손을 잡아요(합). 함께 사는 문제 · 집 문제가 잘 풀리는 해예요."); }
    if (cur && dy.indexOf(cur) >= 0) y.push("지금(2027년)이 배우자 인연이 들어오는 10년 안에 있어요.");
    if (!y.length) y.push("2027년은 결혼 자체보다 '어떤 사람과 살고 싶은지'를 분명히 하는 해예요.");
    return {
      key: "marriage", icon: "💍", title: "결혼운", stars: stars(v), head: where.length ? "인연 자리가 분명한 사주" : "늦을수록 편안해지는 인연", tag: "",
      preview: [seat],
      sections: [
        { h: "결혼 인연은 언제 올까?", ps: [when, dyTxt] },
        { h: "2027년 결혼운은?", ps: y },
        { h: "그래서 이렇게 해 보세요", list: ["돈 · 집 · 가족 이야기는 결혼 전에 미리", "각자의 시간을 존중하는 규칙 하나 만들기", "다툰 날은 결론보다 '오늘은 여기까지' 정하기"] },
      ],
    };
  }

  // ── 👶 자녀운 ──
  function children(a) {
    if (!a.sex) return needSex("children", "👶", "자녀운");
    var cs = a.sex === "남" ? ["정관", "편관"] : ["식신", "상관"], c = n(a, cs[0]) + n(a, cs[1]);
    var head, star;
    if (c === 0) { head = "친구 같은 부모";
      star = "자녀 글자(" + (a.sex === "남" ? "관성" : "식상") + ")가 겉에 없어요. 자녀가 없다는 뜻이 아니라, 자녀에게 기대를 걸기보다 각자의 인생을 존중하는 부모가 된다는 뜻에 가까워요. 자녀와 친구처럼 지내는 경우가 많아요."; }
    else if (c >= 3) { head = "자녀에게 마음이 많이 가는 부모";
      star = "자녀 글자가 많아요. 아이를 좋아하고, 자녀 일에 마음이 많이 쓰이는 사주예요. 챙기는 만큼 걱정도 커서, 한 발 물러서서 지켜보는 연습이 필요해요."; }
    else { head = "자녀와 잘 통하는 부모";
      star = "자녀 글자가 자리 잡고 있어요. 자녀와의 인연이 분명하고, 자녀가 내 삶의 힘이 되는 사주예요."; }
    var seat = [];
    if (a.hasTime) {
      var t = a.P[3], tr = rel(a.P[2].z, t.z);
      seat.push("자녀 자리(태어난 시)는 '" + EL_KO[EL5[t.g]] + "' 기운이에요.");
      if (tr.indexOf("충") >= 0) seat.push("자녀 자리와 나의 자리가 부딪혀요(충). 성향이 달라 부딪힐 수 있지만, 그만큼 자녀가 나와 다른 길에서 크게 될 수 있어요. 존중이 답이에요.");
      else if (tr.length) seat.push("자녀 자리와 나의 자리가 손을 잡아요(합). 자녀와 말이 잘 통하고, 나이 들수록 의지가 되는 관계예요.");
      else seat.push("자녀 자리가 조용해요. 큰 갈등 없이 각자 잘 크는 관계예요.");
    } else seat.push("태어난 시를 넣으면 자녀 자리(시주)까지 볼 수 있어요.");
    var style = a.cnt.식상 >= 2 ? "같이 놀아 주는 부모 — 자녀의 재능을 잘 알아봐요." : a.cnt.인성 >= 2 ? "가르치고 챙기는 부모 — 공부 · 생활 습관을 잘 잡아 줘요." : a.cnt.관성 >= 2 ? "원칙 있는 부모 — 규칙을 분명히 하되, 칭찬도 분명히 해 주세요." : "믿고 맡기는 부모 — 자녀가 스스로 하게 두는 편이에요.";
    var v = a.s27.filter(function (s) { return cs.indexOf(s) >= 0; }).length * 2;
    var y = v ? "2027년에 자녀 글자가 들어와요. 아이 소식이나 자녀 일로 바빠지는 해예요." : "2027년은 자녀 일보다 내 일 · 우리 부부의 일에 집중하는 해예요.";
    return {
      key: "children", icon: "👶", title: "자녀운", stars: stars(v), head: head, tag: "",
      preview: [star],
      sections: [
        { h: "자녀와 나는 어떤 사이?", ps: seat },
        { h: "나는 어떤 부모일까?", ps: [style] },
        { h: "2027년 자녀운은?", ps: [y] },
      ],
      foot: "사주는 성향을 보는 재미용이에요. 임신 · 출산은 의학 상담이 먼저예요.",
    };
  }

  function needSex(key, icon, title) {
    return { key: key, icon: icon, title: title, stars: 0, head: "성별을 고르면 볼 수 있어요", tag: "", needSex: true, preview: ["연애 · 결혼 · 자녀 글자는 성별에 따라 달라져요. 위에서 성별을 고르고 다시 '내 사주 보기'를 눌러 주세요."], sections: [] };
  }

  function build(r, birthYear) {
    var a = analyze(r);
    var list = [money(a), love(a), job(a), marriage(a, birthYear), children(a)];
    var me = a.P[2].g, y27 = "2027 丁 = " + a.s27[0] + " · 未 = " + a.s27[1];
    var basis = { money: "돈 글자(재성) " + a.cnt.재성 + "개 · 재능 글자(식상) " + a.cnt.식상 + "개 · " + y27,
      love: "연인 자리 " + a.P[2].z + "(" + sipsin(me, MAIN[a.P[2].z]) + ")" + (a.dohwa ? " · 도화 있음" : "") + " · " + y27,
      job: "가장 많은 글자 무리 " + Object.keys(a.cnt).sort(function (x, y) { return a.cnt[y] - a.cnt[x]; })[0] + " · 일터 자리 " + a.P[1].z + (a.yeokma ? " · 역마 있음" : "") + " · " + y27,
      marriage: "배우자 자리 " + a.P[2].z + " · 대운 흐름 · " + y27,
      children: (a.hasTime ? "자녀 자리 " + a.P[3].g + a.P[3].z + " · " : "") + "식상 " + a.cnt.식상 + "개 · 관성 " + a.cnt.관성 + "개 · " + y27 };
    list.forEach(function (x) { x.basis = "근거: 나 " + me + "(" + EL_KO[EL5[me]] + ") · " + basis[x.key]; });
    return { a: a, list: list };
  }

  var api = { build: build, analyze: analyze, sipsin: sipsin };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Reading = api;
})(typeof window !== "undefined" ? window : globalThis);
