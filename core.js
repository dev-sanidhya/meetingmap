function parse(text) {
  var lines = String(text || '').split(/\r?\n/).filter(function (l) { return l.trim(); }), rows = [], bad = 0;
  lines.forEach(function (l, i) {
    var p = l.split(',').map(function (x) { return x.trim(); }), v = parseFloat(p[1]), d = parseFloat(p[2]);
    if (isNaN(v) || isNaN(d)) { if (i > 0) bad++; return; }
    rows.push({ keyword: p[0], volume: v, difficulty: d, intent: (p[3] || 'informational').toLowerCase() });
  });
  return { rows: rows, bad: bad };
}
function ctrFor(difficulty) { return difficulty < 30 ? 0.25 : difficulty < 50 ? 0.12 : difficulty < 70 ? 0.05 : 0.02; }
function estimate(rows, s) {
  var conv = s.visitToLead || { informational: 0.004, commercial: 0.02, transactional: 0.04, navigational: 0.01 }, l2m = s.leadToMeeting == null ? 0.3 : s.leadToMeeting;
  return rows.map(function (r) {
    var visits = r.volume * ctrFor(r.difficulty), leads = visits * (conv[r.intent] == null ? 0.005 : conv[r.intent]), meetings = leads * l2m;
    return { keyword: r.keyword, intent: r.intent, volume: r.volume, difficulty: r.difficulty, visits: visits, leads: leads, meetings: meetings };
  }).sort(function (a, b) { return b.meetings - a.meetings; });
}
function plan(rows, s) {
  var est = estimate(rows, s), total = est.reduce(function (a, r) { return a + r.meetings; }, 0), visits = est.reduce(function (a, r) { return a + r.visits; }, 0);
  var target = s.targetMeetings || 10, per = visits ? total / visits : 0, need = per ? Math.ceil(target / per) : null, cum = 0, top = [];
  for (var i = 0; i < est.length && cum < target; i++) { top.push(est[i]); cum += est[i].meetings; }
  return { est: est, total: total, visits: visits, target: target, needVisits: need, topToTarget: top, reachable: total >= target };
}
function run(inputs) {
  var s; try { s = JSON.parse(inputs[1] || '{}'); } catch (e) { return { error: 'Settings must be valid JSON: ' + e.message }; }
  var p = parse(inputs[0]); if (!p.rows.length) return { error: 'Use: keyword, volume, difficulty, intent' };
  var r = plan(p.rows, s), f1 = function (n) { return n < 10 ? n.toFixed(2) : Math.round(n).toLocaleString('en-US'); };
  return {
    stats: [['meetings per month if all won', f1(r.total)], ['visits per month', f1(r.visits)], ['target meetings', r.target], ['visits needed for target', r.needVisits == null ? '-' : r.needVisits.toLocaleString('en-US')], ['topics to target', r.reachable ? r.topToTarget.length : 'not enough']],
    table: { head: ['Topic', 'Intent', 'Volume', 'Difficulty', 'Est. visits', 'Est. meetings'], rows: r.est.map(function (e) { return [e.keyword, e.intent, e.volume, e.difficulty, f1(e.visits), f1(e.meetings)]; }) },
    items: [{ sev: r.reachable ? 'ok' : 'high', title: r.reachable ? 'Start with these ' + r.topToTarget.length + ' topics' : 'This keyword list cannot reach ' + r.target + ' meetings a month', text: r.reachable ? r.topToTarget.map(function (t) { return t.keyword; }).join('\n') : 'Add higher-intent topics or lower-difficulty variations.' }]
  };
}
var SAMPLE_INPUTS = ['keyword,volume,difficulty,intent\nai receptionist for dental clinics,320,22,commercial\nbest crm for small agencies,2400,68,commercial\nwhat is lead scoring,5400,55,informational\nhubspot implementation partner india,210,18,transactional\nhow to automate follow ups,1900,35,informational\nmissed call text back software,480,28,transactional\nsales automation agency pricing,140,15,transactional', JSON.stringify({ targetMeetings: 5, leadToMeeting: 0.3 }, null, 1)];
