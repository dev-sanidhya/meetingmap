const T=require('../mktest.js')(__dirname);const {ctx}=T;
let p=ctx.parse('keyword,volume,difficulty,intent\na,100,10,commercial\nbad line\nb,200,60');
T.eq('header skipped, rows kept',p.rows.length,2);T.eq('bad lines counted',p.bad,1);T.eq('default intent',p.rows[1].intent,'informational');
T.eq('ctr easy',ctx.ctrFor(10),0.25);T.eq('ctr medium',ctx.ctrFor(40),0.12);T.eq('ctr hard',ctx.ctrFor(60),0.05);T.eq('ctr very hard',ctx.ctrFor(90),0.02);
// hand-computed: 1000 volume, difficulty 20 -> 250 visits; transactional 4% -> 10 leads; 30% -> 3 meetings
const e=ctx.estimate([{keyword:'k',volume:1000,difficulty:20,intent:'transactional'}],{})[0];
T.near('visits',e.visits,250);T.near('leads',e.leads,10);T.near('meetings',e.meetings,3);
T.near('settings override the funnel',ctx.estimate([{keyword:'k',volume:1000,difficulty:20,intent:'transactional'}],{leadToMeeting:0.5})[0].meetings,5);
T.near('custom conversion rates',ctx.estimate([{keyword:'k',volume:1000,difficulty:20,intent:'x'}],{visitToLead:{x:0.1}})[0].leads,25);
T.near('unknown intent falls back to 0.5%',ctx.estimate([{keyword:'k',volume:1000,difficulty:20,intent:'weird'}],{})[0].leads,1.25);
// ranking
const rows=ctx.parse(ctx.SAMPLE_INPUTS[0]).rows,s=JSON.parse(ctx.SAMPLE_INPUTS[1]);
const est=ctx.estimate(rows,s);
T.eq('seven topics ranked',est.length,7);
T.truthy('ranked by meetings, high to low',est.every((x,i,a)=>i===0||a[i-1].meetings>=x.meetings));
T.eq('a low-volume transactional topic outranks a huge informational one',est.findIndex(x=>x.keyword==='missed call text back software')<est.findIndex(x=>x.keyword==='what is lead scoring'),true);
T.eq('top topic',est[0].keyword,'missed call text back software');
// plan
const pl=ctx.plan(rows,s);
T.near('total meetings is the sum',pl.total,est.reduce((a,r)=>a+r.meetings,0),1e-9);
T.eq('topics needed to reach the target',pl.topToTarget.length>0&&pl.topToTarget.length<=7,true);
T.truthy('top topics reach the target',pl.topToTarget.reduce((a,r)=>a+r.meetings,0)>=pl.target||!pl.reachable);
T.eq('needed visits',pl.needVisits,Math.ceil(5/(pl.total/pl.visits)));
T.eq('unreachable target is detected',ctx.plan(rows,{targetMeetings:1000}).reachable,false);
T.eq('default target',ctx.plan(rows,{}).target,10);
T.eq('no visits means no visits needed',ctx.plan([{keyword:'k',volume:0,difficulty:20,intent:'commercial'}],{}).needVisits,null);
// run
const out=ctx.run(ctx.SAMPLE_INPUTS);T.eq('five stats',out.stats.length,5);T.eq('table row per topic',out.table.rows.length,7);
T.eq('result item is a plan or a warning',['ok','high'].indexOf(out.items[0].sev)>-1,true);
T.eq('unreachable target is a warning',ctx.run([ctx.SAMPLE_INPUTS[0],JSON.stringify({targetMeetings:500})]).items[0].sev,'high');
T.truthy('bad settings',ctx.run([ctx.SAMPLE_INPUTS[0],'{x']).error.indexOf('valid JSON')>-1);T.truthy('no rows',ctx.run(['nothing','{}']).error.indexOf('keyword')>-1);
T.done();
