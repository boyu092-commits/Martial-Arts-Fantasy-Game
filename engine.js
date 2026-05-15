// ============ ENGINE ============

var S = {}, started = false, TP = false, SK = false, CB = null, flowIdx = 0;

function $(x) { return document.getElementById(x); }
function wt(m) { return new Promise(function(r) { setTimeout(r, m); }); }
function R(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
function rSh(a) { for (var i = a.length - 1; i > 0; i--) { var j = R(0, i); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

function iS() {
  S = {
    nm: '', tl: [],
    a: { p: 50, w: 50, c: 50, l: 50 },
    r: { f: 50, m: 50, x: 0, fc: 20 },
    fl: {}, cl: [], ft: 0, fs: '',
    linggen: 0
  };
}

function aD(v) {
  return v >= 80 ? '罕见' : v >= 70 ? '出众' : v >= 60 ? '高于常人' : v >= 45 ? '普通' : v >= 35 ? '略弱' : '很差';
}
function aT(v) {
  return v >= 70 ? '◆ ' : v >= 60 ? '◇ ' : v >= 40 ? '  ' : '● ';
}
function AE(e) {
  if (!e) return;
  if (e.a) for (var k in e.a) S.a[k] = Math.max(5, Math.min(100, S.a[k] + e.a[k]));
  if (e.r) for (var k in e.r) S.r[k] = Math.max(0, Math.min(100, S.r[k] + e.r[k]));
  if (e.fl) for (var k in e.fl) S.fl[k] = e.fl[k];
  if (e.c) e.c.forEach(function(x) { if (S.cl.indexOf(x) === -1) S.cl.push(x); });
}

// ============ ART ============

async function setArt(type) {
  var a = $('ART');
  a.classList.remove('show');
  await wt(400);
  a.innerHTML = '';
  a.className = 'art';
  if (type) {
    a.classList.add(type);
    void a.offsetHeight;
    a.classList.add('show');
    if (type === 'snow') mkSnow(a);
  }
}

function mkSnow(el) {
  for (var i = 0; i < 20; i++) {
    var p = document.createElement('div');
    p.className = 'sp';
    p.style.left = R(0, 100) + '%';
    p.style.animationDelay = R(0, 50) / 10 + 's';
    p.style.animationDuration = (3 + R(0, 40) / 10) + 's';
    p.style.width = p.style.height = R(1, 3) + 'px';
    el.appendChild(p);
  }
}

// ============ SCREEN EFFECTS ============

function sfx(type) {
  var el = $('SFX');
  el.className = 'sfx on ' + type;
  setTimeout(function() { el.className = 'sfx'; }, 600);
}

// ============ TEXT ENGINE ============

async function TT(el, txt) {
  return new Promise(function(res) {
    var i = 0; TP = true; SK = false; el.textContent = '';
    (function tk() {
      if (SK || i >= txt.length) { el.textContent = txt; TP = false; res(); return; }
      i++; el.textContent = txt.substring(0, i);
      $('BD').scrollTop = $('BD').scrollHeight;
      setTimeout(tk, 24);
    })();
  });
}

async function ST(ts) {
  for (var i = 0; i < ts.length; i++) {
    var t = ts[i];
    if (typeof t === 'object') {
      if (t.cond) {
        var c = t.cond;
        if (c.charAt(0) === '!') { if (S.fl[c.substring(1)]) continue; }
        else if (c !== 'default' && !S.fl[c]) continue;
      }
      if (Array.isArray(t.text)) { for (var j = 0; j < t.text.length; j++) await ST([t.text[j]]); continue; }
      t = t.text;
    }
    if (typeof t !== 'string') continue;
    if (t.indexOf('{nm}') !== -1) t = t.replace(/\{nm\}/g, S.nm);
    var p = document.createElement('p');
    // Highlight special dialogue lines
    if (t.charAt(0) === '"' || t.charAt(0) === '\u201C') p.classList.add('hl');
    $('BD').appendChild(p);
    await TT(p, t);
    await wt(130);
    p.classList.add('on');
  }
}

function showMB() {
  if (!$('MB')) {
    var btn = document.createElement('button');
    btn.className = 'mbtn'; btn.id = 'MB';
    btn.textContent = '记'; btn.onclick = togMem;
    btn.style.display = 'none';
    $('HD').appendChild(btn);
  }
  $('MB').style.display = 'block';
}

// ============ SCENE ENGINE ============

async function showSC(id) {
  var sc = SC[id];
  if (!sc) { nextStep(); return; }
  $('BD').innerHTML = '';
  $('CH').innerHTML = '';
  $('CH').style.display = 'none';
  $('CO').style.display = 'none';
  var h = '';
  if (sc.ct) h += '<div class="c">' + sc.ct + '</div>';
  if (sc.se) h += '<div class="s">' + sc.se + '</div>';
  $('HD').innerHTML = h;
  showMB();
  if (SA[id]) await setArt(SA[id]); else await setArt(null);
  if (sc.t) await ST(sc.t);
  if (sc.c && sc.c.length) {
    await wt(200);
    $('CH').style.display = 'block';
    for (var i = 0; i < sc.c.length; i++) {
      (function(i) {
        var c = sc.c[i];
        if (c.cnd && !S.fl[c.cnd]) return;
        var b = document.createElement('button');
        b.className = 'ch';
        b.textContent = c.t;
        b.onclick = function() { selCH(i, sc.c, b); };
        $('CH').appendChild(b);
        setTimeout(function() { b.classList.add('on'); }, i * 100);
      })(i);
    }
    $('BD').scrollTop = $('BD').scrollHeight;
  } else {
    await wt(500);
    $('CO').style.display = 'block';
    CB = nextStep;
  }
}

async function selCH(idx, chs, btn) {
  var c = chs[idx];
  var bs = $('CH').querySelectorAll('.ch');
  for (var i = 0; i < bs.length; i++) { if (bs[i] !== btn) bs[i].classList.add('off'); }
  btn.classList.add('sel');
  await wt(250);
  var ef = typeof c.e === 'function' ? c.e() : c.e;
  AE(ef);
  if (c.type === 'test') { calcLinggen(); await showTestResult(); return; }
  if (c.type === 'result') { calcLinggen(); await showTestResult(); return; }
  var fb = typeof c.f === 'function' ? c.f() : c.f;
  if (fb) await ST(fb.split('\n'));
  $('CH').style.display = 'none';
  await wt(800);
  $('CO').style.display = 'block';
  CB = nextStep;
}

// ============ FREE ACTIVITY ENGINE ============

var FREE_INTROS = {
  spring: [
    '你站在院子里，不知道该干什么。太阳已经升起来了。',
    '你做完了自己的事。太阳偏西了，但天还亮着。',
    '天快黑了。但你还有一点时间。'
  ],
  summer: [
    '娘说"去玩吧"。你走出家门。下午还很长。天很热，蝉在叫。',
    '太阳偏了，但还是很热。你还能再做一件事。',
    '天边有橙色的光了。得回家了。但还有一点时间。'
  ],
  autumn: [
    '中午歇工了。离下午开工还有一段时间。',
    '太阳偏西了。你还能做一件事。',
    '天快黑了。最后一点时间。'
  ],
  winter: [
    '娘说今天不用下田了。天太冷，灵稻田的土都冻上了。你有一点自己的时间。',
    '你做完了自己的事。天还亮着，但冷得厉害。',
    '天快黑了。得回家了。'
  ]
};

async function startFree(season) {
  S.fs = season; S.ft = 0;
  await freeTurn();
}

async function freeTurn() {
  S.ft++;
  var maxTurns = (S.fs === 'spring' || S.fs === 'winter') ? 3 : 2;
  if (S.ft > maxTurns) { nextStep(); return; }
  $('BD').innerHTML = '';
  $('CH').innerHTML = '';
  $('CH').style.display = 'none';
  $('CO').style.display = 'none';
  var seasonName = ({ spring: '春', summer: '夏', autumn: '秋', winter: '冬' })[S.fs];
  $('HD').innerHTML = '<div class="s">' + seasonName + '</div>';
  showMB();
  await setArt(FArt[S.fs]);
  // Narrative intro instead of "自由活动"
  var intros = FREE_INTROS[S.fs];
  var idx = Math.min(S.ft - 1, intros.length - 1);
  await ST([intros[idx]]);
  await wt(200);
  $('CH').style.display = 'block';
  var acts = FA[S.fs];
  for (var i = 0; i < acts.length; i++) {
    (function(i) {
      var a = acts[i];
      if (a.need && !S.fl[a.need]) return;
      var b = document.createElement('button');
      b.className = 'ch';
      b.textContent = a.t;
      b.onclick = function() { doFree(a, b); };
      $('CH').appendChild(b);
      setTimeout(function() { b.classList.add('on'); }, i * 100);
    })(i);
  }
  $('BD').scrollTop = $('BD').scrollHeight;
}

async function doFree(act, btn) {
  var bs = $('CH').querySelectorAll('.ch');
  for (var i = 0; i < bs.length; i++) { if (bs[i] !== btn) bs[i].classList.add('off'); }
  btn.classList.add('sel');
  await wt(250);
  AE(act.e);
  if (act.type === 'wander') {
    var ev = wPick(EV[S.fs]);
    if (ev.e) AE(ev.e);
    if (ev.c) ev.c.forEach(function(x) { if (S.cl.indexOf(x) === -1) S.cl.push(x); });
    await ST([ev.t]);
  } else if (act.type === 'doc') {
    var v = (S.fl.docV || 0);
    S.fl.docV = v + 1;
    var txt;
    if (v === 0) txt = '郎中蹲在门口碾药。"回去问你爹。"';
    else if (v === 1) txt = '"灵纹到了脖子，离心口就不远了。"\n\n"那怎么办？"\n\n"你爹比谁都清楚。"';
    else txt = '郎中看了你好久。"你这孩子，犟。"\n\n他从怀里摸出一个小纸包给你。';
    await ST([txt]);
  } else {
    await ST([act.f]);
  }
  // Show observation hint
  if (act.obs) {
    var om = document.createElement('p');
    om.className = 'hint obs';
    om.textContent = act.obs;
    $('BD').appendChild(om);
  }
  // Show effect hint
  if (act.hint && !act.type) {
    var hm = document.createElement('p');
    hm.className = 'hint ' + (act.ht || '');
    hm.textContent = act.hint;
    $('BD').appendChild(hm);
  }
  $('CH').style.display = 'none';
  await wt(800);
  $('CO').style.display = 'block';
  CB = freeTurn;
}

function wPick(arr) {
  var t = 0; for (var i = 0; i < arr.length; i++) t += arr[i].w;
  var r = Math.random() * t, a = 0;
  for (var i = 0; i < arr.length; i++) { a += arr[i].w; if (r < a) return arr[i]; }
  return arr[arr.length - 1];
}

// ============ LINGGEN CALCULATION ============

function calcLinggen() {
  var score = 0;
  // Base from attributes
  score += Math.floor(S.a.w * 0.4);
  score += Math.floor(S.a.l * 0.3);
  score += Math.floor(S.a.p * 0.1);
  // Talent bonus
  if (S.fl.sharpS) score += 8;  // 耳聪目明
  if (S.fl.stubborn) score += 5; // 犟种
  // Experience bonus
  if (S.fl.hardwork) score += 3; // 帮爹干活
  if (S.fl.riceWarm) score += 5; // 身体对灵气有反应
  if (S.fl.bodyReact) score += 5;
  if (S.fl.stare) score += 3; // 没向周鹏低头
  if (S.fl.yr2Look) score += 5; // 发现灵脉枯竭
  if (S.fl.yr2Save) score += 5; // 救了灵稻田
  if (S.fl.yr2Doc2) score += 3; // 从郎中那里学到知识
  // Determine grade
  if (score >= 55) S.linggen = 3;      // 上品
  else if (score >= 35) S.linggen = 2;  // 中品
  else if (score >= 20) S.linggen = 1;  // 下品
  else S.linggen = 0;                    // 无
}

async function showTestResult() {
  var endId;
  if (S.linggen >= 3) endId = 'end_good';
  else if (S.linggen >= 1) endId = 'end_mid';
  else endId = 'end_bad';

  var sc = SC[endId];
  $('BD').innerHTML = '';
  $('CH').innerHTML = '';
  $('CH').style.display = 'none';
  $('CO').style.display = 'none';
  $('HD').innerHTML = '<div class="c">' + (sc.ct || '') + '</div><div class="s">' + sc.se + '</div>';
  showMB();
  await setArt('ending');

  if (S.linggen >= 3) sfx('blue');
  await ST(sc.t);
  await wt(1000);

  // Show relationships
  var ds = {};
  var fm = { f: '陈大山', m: '沈月娘' };
  for (var k in fm) {
    var v = S.r[k], d = v >= 60 ? '亲近' : v >= 40 ? '平平' : '疏远';
    if (k === 'm' && S.fl.confront) d = '你推开了那扇门';
    if (k === 'f' && S.fl.hardwork) d = '一起流过汗';
    ds[k] = [fm[k], d];
  }
  if (S.fl.metXm) {
    ds.x = ['林小满', S.fl.satXm ? '忌日那天她让你坐在旁边' : S.r.x >= 30 ? '算是朋友' : '认识'];
  }

  var sd = document.createElement('div');
  sd.className = 'at'; sd.style.margin = '1.5rem 0';
  for (var k in ds) {
    var r = document.createElement('div');
    r.className = 'es';
    r.innerHTML = '<span class="l">' + ds[k][0] + '</span><span class="v">' + ds[k][1] + '</span>';
    sd.appendChild(r);
  }
  $('BD').appendChild(sd);

  var cl = document.createElement('p');
  cl.className = 'ni'; cl.style.cssText = 'color:var(--mt);font-size:.85rem';
  cl.textContent = '线索：' + S.cl.length + ' 条';
  $('BD').appendChild(cl);

  var lg = document.createElement('p');
  lg.className = 'ni'; lg.style.cssText = 'color:var(--mt);font-size:.85rem';
  lg.textContent = '灵根：' + (S.linggen >= 3 ? '上品' : S.linggen >= 2 ? '中品' : S.linggen >= 1 ? '下品' : '无');
  $('BD').appendChild(lg);

  await wt(500);

  // Save data string
  var st = '逆天改命 \u00B7 第一章\n\u2014\n' + S.nm + '\n天赋：' + S.tl.map(function(t) { return t.n; }).join(' / ') + '\n灵根：' + (S.linggen >= 3 ? '上品' : S.linggen >= 2 ? '中品' : S.linggen >= 1 ? '下品' : '无') + '\n\u2014';
  for (var k in ds) st += '\n' + ds[k][0] + '\uFF1A' + ds[k][1];
  st += '\n线索：' + S.cl.length + '\n\u2014';
  if (S.linggen >= 3) st += '\n\u201C你十岁。你有上品灵根。你要进仙宗了。\u201D';
  else if (S.linggen >= 1) st += '\n\u201C你有灵根。不是最好的。但够了。\u201D';
  else st += '\n\u201C你没有灵根。你没有别的路了。\u201D';

  var sb = document.createElement('div');
  sb.id = 'SH'; sb.textContent = st;
  sb.onclick = function() {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(st);
      sb.style.background = 'rgba(184,146,74,.12)';
      setTimeout(function() { sb.style.background = ''; }, 1000);
    }
  };
  $('BD').appendChild(sb);

  var ht = document.createElement('p');
  ht.className = 'ni ct'; ht.style.cssText = 'color:var(--mt);font-size:.75rem;margin-top:.3rem';
  ht.textContent = '点击上方文字复制';
  $('BD').appendChild(ht);

  await wt(600);

  var rb = document.createElement('button');
  rb.className = 'bt'; rb.style.cssText = 'display:block;margin:2rem auto 0';
  rb.textContent = '重新开始';
  rb.onclick = function() { location.reload(); };
  $('BD').appendChild(rb);

  if (S.linggen >= 1) {
    await wt(400);
    var te = document.createElement('p');
    te.className = 'ni ct'; te.style.cssText = 'color:var(--ac);font-size:.85rem;margin-top:2rem;letter-spacing:.2em;opacity:0';
    te.textContent = '第二章 \u00B7 入道 敬请期待';
    $('BD').appendChild(te);
    setTimeout(function() { te.style.opacity = '1'; }, 100);
  }

  $('BD').scrollTop = $('BD').scrollHeight;
}

// ============ MEMORIES PANEL ============

function togMem() {
  var m = $('MEM');
  if (m.classList.contains('show')) { m.classList.remove('show'); return; }
  buildMem();
  m.classList.add('show');
}

function buildMem() {
  var h = '<h3>线索</h3>';
  var found = false;
  for (var k in CLUE_MAP) {
    if (S.cl.indexOf(k) !== -1 || S.fl[k]) {
      h += '<p class="mi">\u00B7 ' + CLUE_MAP[k] + '</p>';
      found = true;
    }
  }
  if (!found) h += '<p class="mi">还没有发现什么线索。</p>';

  h += '<h3>身边的人</h3>';
  if (S.fl.metXm) {
    h += '<p class="mr">林小满：' + (S.fl.satXm ? '忌日那天她让你坐在旁边' : S.r.x >= 30 ? '算是朋友' : '认识') + '</p>';
  }
  h += '<p class="mr">陈大山（爹）：' + (S.r.f >= 60 ? '比以前亲近' : '相处平平') + '</p>';
  h += '<p class="mr">沈月娘（娘）：' + (S.fl.confront ? '你推开了那扇门' : S.fl.maKnow ? '你知道了她的病' : S.r.m >= 60 ? '笑容多了些' : '病在加重') + '</p>';

  if (S.linggen > 0) {
    h += '<h3>灵根</h3>';
    h += '<p class="mr">' + (S.linggen >= 3 ? '上品' : S.linggen >= 2 ? '中品' : '下品') + '</p>';
  }

  $('MEM_IN').innerHTML = h;
}

// ============ FLOW ENGINE ============

function nextStep() {
  if (flowIdx >= FLOW.length) return;
  var s = FLOW[flowIdx++];
  if (s.tp === 'card') showCard(s.title, nextStep);
  else if (s.tp === 'sc') showSC(s.id);
  else if (s.tp === 'free') startFree(s.s);
}

async function showCard(title, cb) {
  $('CT').innerHTML = title.replace(/\n/g, '<br>');
  var ss = title.indexOf('\u6625') > -1 ? 'spring' : title.indexOf('\u590F') > -1 ? 'summer' : title.indexOf('\u79CB') > -1 ? 'autumn' : title.indexOf('\u51AC') > -1 ? 'winter' : '';
  $('CR').className = 'show' + (ss ? ' ' + ss : '');
  await setArt(null);
  await wt(2000);
  $('CR').className = '';
  await wt(800);
  if (cb) cb();
}

// ============ START ============

async function go() {
  if (started) return;
  started = true;
  $('TI').classList.add('gone');
  await wt(1200);
  $('TI').style.display = 'none';
  iS();
  $('PL').style.display = 'flex';
  $('PL').classList.add('show');
  await setArt('rice');
  await ST([
    '凡人种灵稻，活不过五十岁。',
    '灵稻的稻穗是蓝色的。越蓝品质越好，越蓝侵蚀越深。',
    '仙宗知道。但从不提起。因为灵稻是修士的口粮。',
    '作为回报，仙宗保护凡人不受妖兽侵扰。听起来很公平。只是种灵稻的人，没有一个活到过头发变白。',
    '这一年，稻香村里，一个孩子出生了。'
  ]);
  await wt(600);
  $('NB').style.display = 'block';
  $('NI').focus();
}

function cn() {
  var n = $('NI').value.trim();
  if (n.length < 1 || n.length > 4) return;
  S.nm = n;
  $('NB').style.display = 'none';
  doTL();
}

async function doTL() {
  var pos = PT.slice(), neg = NT.slice();
  rSh(pos); rSh(neg);
  var np = R(1, 2);
  S.tl = [];
  for (var i = 0; i < np; i++) { S.tl.push(pos[i]); AE(pos[i].e); }
  S.tl.push(neg[0]); AE(neg[0].e);
  await setArt(null);
  await ST(['命运的齿轮开始转动……']);
  await wt(500);
  var p1 = document.createElement('p');
  p1.className = 'ni ct'; p1.style.color = 'var(--gd)';
  p1.textContent = '你天生——';
  $('BD').appendChild(p1); p1.classList.add('on');
  await wt(400);
  for (var i = 0; i < np; i++) {
    var t = S.tl[i], c = document.createElement('div');
    c.className = 'tl'; c.style.animationDelay = (i * .3) + 's';
    c.innerHTML = '<div class="tn">\u2726 ' + t.n + '</div><div class="td">' + t.d + '</div>';
    $('BD').appendChild(c); $('BD').scrollTop = $('BD').scrollHeight;
    await wt(600);
  }
  await wt(300);
  var p2 = document.createElement('p');
  p2.className = 'ni ct'; p2.style.color = 'var(--rd)';
  p2.textContent = '\u2014\u2014\u4F46\u4E5F\u2014\u2014';
  $('BD').appendChild(p2); p2.classList.add('on');
  await wt(400);
  var nt = S.tl[np], nc = document.createElement('div');
  nc.className = 'tl neg';
  nc.innerHTML = '<div class="tn">\u2727 ' + nt.n + '</div><div class="td">' + nt.d + '</div>';
  $('BD').appendChild(nc); $('BD').scrollTop = $('BD').scrollHeight;
  await wt(1000);
  $('CO').style.display = 'block';
  CB = doAP;
}

async function doAP() {
  $('BD').innerHTML = ''; $('HD').innerHTML = '';
  showMB();
  var ps = [['\u4F53\u9B44', 'p'], ['\u609F\u6027', 'w'], ['\u9B45\u529B', 'c'], ['\u610F\u5FD7', 'l']];
  var ap = document.createElement('div'); ap.className = 'at';
  ps.forEach(function(x) {
    var v = S.a[x[1]], r = document.createElement('div');
    r.className = 'r';
    r.innerHTML = '<span class="n">' + x[0] + '</span><span class="v">' + aT(v) + aD(v) + '</span>';
    ap.appendChild(r);
  });
  $('BD').appendChild(ap);
  await wt(300);
  var inf = document.createElement('p');
  inf.className = 'ni'; inf.style.cssText = 'color:var(--mt);font-size:.88rem';
  inf.textContent = '\u5929\u8D4B\uFF1A' + S.tl.map(function(t) { return t.n; }).join('\u3001');
  $('BD').appendChild(inf);
  await wt(500);
  var bg = document.createElement('p');
  bg.className = 'ni ct'; bg.style.marginTop = '2rem';
  bg.textContent = '\u4F60\u7684\u6545\u4E8B\uFF0C\u5373\u5C06\u5F00\u59CB\u3002';
  $('BD').appendChild(bg); bg.classList.add('on');
  await wt(800);
  $('CO').style.display = 'block';
  CB = doBackstory;
}

async function doBackstory() {
  $('BD').innerHTML = ''; $('HD').innerHTML = '';
  $('CO').style.display = 'none';
  showMB();
  await setArt('home');
  await ST([
    '\u4F60\u5728\u8FD9\u4E2A\u6751\u5B50\u91CC\u957F\u5230\u4E86\u516B\u5C81\u3002',
    '\u516B\u5E74\u91CC\u4F60\u5B66\u4F1A\u4E86\u8D70\u8DEF\u3001\u8BF4\u8BDD\u3001\u8BA4\u5B57\u2014\u2014\u662F\u5A18\u6559\u4F60\u7684\u3002',
    '\u4F60\u7239\u662F\u79CD\u7075\u7A3B\u7684\u3002\u4F60\u5A18\u4E5F\u662F\u3002',
    '\u4F60\u89C1\u8FC7\u4ED9\u5B97\u7684\u4EBA\u6765\u6536\u7075\u7A3B\u2014\u2014\u7A7F\u9752\u8272\u9053\u888D\uFF0C\u8E29\u7740\u5251\u4ECE\u5929\u4E0A\u843D\u4E0B\u6765\u3002',
    '\u4F60\u4E5F\u89C1\u8FC7\u4F60\u7239\u7684\u624B\u81C2\u3002\u548C\u4F60\u5A18\u7684\u8116\u5B50\u3002\u84DD\u8272\u7684\u7EB9\u8DEF\u3002\u50CF\u6811\u6839\uFF0C\u50CF\u85E4\u8513\uFF0C\u5728\u76AE\u80A4\u5E95\u4E0B\u6162\u6162\u957F\u3002',
    '\u4ECA\u5929\uFF0C\u4F60\u516B\u5C81\u4E86\u3002\u6625\u5929\u521A\u521A\u6765\u3002\u7075\u7A3B\u7530\u91CC\u7684\u65B0\u82D7\u5192\u51FA\u84DD\u8272\u7684\u5AE9\u82BD\u3002',
    '\u4F60\u7239\u8BF4\uFF0C\u4ECA\u5E74\u5F00\u59CB\uFF0C\u4F60\u8981\u5B66\u79CD\u7075\u7A3B\u4E86\u3002'
  ]);
  await wt(600);
  $('CO').style.display = 'block';
  CB = function() { $('CO').style.display = 'none'; nextStep(); };
}

// ============ EVENTS ============

document.addEventListener('click', function(e) {
  if (e.target.classList.contains('ch') || e.target.tagName === 'BUTTON') return;
  if (TP) SK = true;
});
document.addEventListener('touchstart', function(e) {
  if (!e.target.classList.contains('ch') && e.target.tagName !== 'BUTTON' && TP) SK = true;
}, { passive: true });
document.addEventListener('keydown', function(e) {
  if (e.key === 'Enter' && $('NB').style.display !== 'none') cn();
});
