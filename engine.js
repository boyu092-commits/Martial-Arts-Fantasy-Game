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
    fl: {}, cl: [], ft: 0, fs: ''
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
    $('BD').appendChild(p);
    await TT(p, t);
    await wt(130);
    p.classList.add('on');
  }
}

function showMB() {
  if (!$('MB')) {
    var btn = document.createElement('button');
    btn.className = 'mbtn';
    btn.id = 'MB';
    btn.textContent = '记';
    btn.onclick = togMem;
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
        setTimeout(function() { b.classList.add('on'); }, i * 80);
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
  var fb = typeof c.f === 'function' ? c.f() : c.f;
  if (fb) await ST(fb.split('\n'));
  $('CH').style.display = 'none';
  await wt(800);
  $('CO').style.display = 'block';
  CB = nextStep;
}

// ============ FREE ACTIVITY ENGINE ============

async function startFree(season) {
  S.fs = season; S.ft = 0;
  await freeTurn();
}

async function freeTurn() {
  S.ft++;
  if (S.ft > 3) { nextStep(); return; }
  $('BD').innerHTML = '';
  $('CH').innerHTML = '';
  $('CH').style.display = 'none';
  $('CO').style.display = 'none';
  $('HD').innerHTML = '<div class="s">' + ({ spring: '春', summer: '夏', autumn: '秋', winter: '冬' })[S.fs] + ' · 自由活动</div>';
  showMB();
  await setArt(FArt[S.fs]);
  await ST(['—— 你有一点空闲时间 ——']);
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
      setTimeout(function() { b.classList.add('on'); }, i * 80);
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
    else txt = '郎中看了你好久。"你这孩子，犟。"他从怀里摸出一个小纸包给你。';
    await ST([txt]);
  } else {
    await ST([act.f]);
  }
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
      h += '<p class="mi">· ' + CLUE_MAP[k] + '</p>';
      found = true;
    }
  }
  if (!found) h += '<p class="mi">还没有发现什么线索。</p>';
  h += '<h3>身边的人</h3>';
  if (S.fl.metXm) {
    h += '<p class="mr">林小满：' + (S.fl.satXm ? '忌日那天她让你坐在旁边' : S.r.x >= 30 ? '算是朋友' : '认识') + '</p>';
  }
  h += '<p class="mr">陈大山（爹）：' + (S.r.f >= 60 ? '比以前亲近' : '相处平平') + '</p>';
  h += '<p class="mr">沈月娘（娘）：' + (S.fl.confront ? '你推开了那扇门' : S.r.m >= 60 ? '笑容多了些' : '病在加重') + '</p>';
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
  var ss = title.indexOf('春') > -1 ? 'spring' : title.indexOf('夏') > -1 ? 'summer' : title.indexOf('秋') > -1 ? 'autumn' : title.indexOf('冬') > -1 ? 'winter' : '';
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
  var ps = [['体魄', 'p'], ['悟性', 'w'], ['魅力', 'c'], ['意志', 'l']];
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
  inf.className = 'ni'; inf.style.cssText = 'color:var(--mt);font-size:.85rem';
  inf.textContent = '天赋：' + S.tl.map(function(t) { return t.n; }).join('、');
  $('BD').appendChild(inf);
  await wt(500);
  var bg = document.createElement('p');
  bg.className = 'ni ct'; bg.style.marginTop = '2rem';
  bg.textContent = '你的故事，即将开始。';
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
    '你在这个村子里长到了八岁。',
    '八年里你学会了走路、说话、认字——是娘教你的。',
    '你爹是种灵稻的。你娘也是。',
    '你见过仙宗的人来收灵稻——穿青色道袍，踩着剑从天上落下来。',
    '你也见过你爹的手臂。和你娘的脖子。蓝色的纹路。像树根，像藤蔓，在皮肤底下慢慢长。',
    '今天，你八岁了。春天刚刚来。灵稻田里的新苗冒出蓝色的嫩芽。',
    '你爹说，今年开始，你要学种灵稻了。'
  ]);
  await wt(600);
  $('CO').style.display = 'block';
  CB = function() { $('CO').style.display = 'none'; nextStep(); };
}

// ============ ENDING ============

async function showEnd() {
  var sc = SC['end_y1'];
  $('BD').innerHTML = '';
  $('CH').innerHTML = '';
  $('CH').style.display = 'none';
  $('CO').style.display = 'none';
  $('HD').innerHTML = '<div class="c">' + sc.ct + '</div><div class="s">' + sc.se + '</div>';
  showMB();
  await setArt('ending');
  await ST(sc.t);
  await wt(800);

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
  cl.className = 'ni'; cl.style.cssText = 'color:var(--mt);font-size:.82rem';
  cl.textContent = '线索：' + S.cl.length + ' 条';
  $('BD').appendChild(cl);

  await wt(500);

  var st = '逆天改命 \u00B7 第一章\n\u2014\n' + S.nm + '\n天赋：' + S.tl.map(function(t) { return t.n; }).join(' / ') + '\n\u2014';
  for (var k in ds) st += '\n' + ds[k][0] + '\uFF1A' + ds[k][1];
  st += '\n线索：' + S.cl.length + '\n\u2014\n\u201C你八岁。你知道了自己的命是什么样的。\u201D';

  var sb = document.createElement('div');
  sb.id = 'SH'; sb.textContent = st;
  sb.onclick = function() {
    if (navigator.clipboard) navigator.clipboard.writeText(st);
  };
  $('BD').appendChild(sb);

  await wt(600);

  var rb = document.createElement('button');
  rb.className = 'bt';
  rb.style.cssText = 'display:block;margin:2rem auto 0';
  rb.textContent = '重新开始';
  rb.onclick = function() { location.reload(); };
  $('BD').appendChild(rb);
  $('BD').scrollTop = $('BD').scrollHeight;
}

var _showSC = showSC;
showSC = async function(id) {
  if (id === 'end_y1') { await showEnd(); return; }
  await _showSC(id);
};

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
