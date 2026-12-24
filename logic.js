// ObligationDesk logic: synthetic data only, no real clients or legal advice.
const OBLIGATIONS = [
  {id:'OB-101',client:'Northwind Labs (fictional)',jurisdiction:'Delaware, US',type:'Annual franchise tax report',due:'2027-03-01',agentAction:'Prepare filing pack from entity records',confidence:0.94,risk:'low',evidence:['Entity register matched','Prior-year filing on record','Registered agent confirmed']},
  {id:'OB-102',client:'Helios Health (fictional)',jurisdiction:'Karnataka, IN',type:'GST return reconciliation',due:'2027-01-20',agentAction:'Reconcile invoices and draft return summary',confidence:0.81,risk:'medium',evidence:['Sales register imported','3 invoices missing GSTIN','Purchase ledger partial']},
  {id:'OB-103',client:'Alder Retail (fictional)',jurisdiction:'England, UK',type:'Confirmation statement',due:'2027-02-11',agentAction:'Draft statement, flag director change',confidence:0.88,risk:'medium',evidence:['PSC register checked','Director change unconfirmed']},
  {id:'OB-104',client:'Cobalt Robotics (fictional)',jurisdiction:'Singapore, SG',type:'Annual return + AGM deadline',due:'2027-04-30',agentAction:'Schedule AGM pack and reminders',confidence:0.97,risk:'low',evidence:['FYE confirmed','Auditor appointment on record']},
  {id:'OB-105',client:'Marigold Foods (fictional)',jurisdiction:'UAE',type:'VAT return review',due:'2027-01-28',agentAction:'Classify zero-rated supplies, draft return',confidence:0.67,risk:'high',evidence:['Export proofs incomplete','2 supply types ambiguous']},
  {id:'OB-106',client:'Fernway Studio (fictional)',jurisdiction:'Ontario, CA',type:'Payroll remittance check',due:'2027-01-15',agentAction:'Verify remittance against payroll register',confidence:0.91,risk:'low',evidence:['Payroll register matched','Bank debit matched']},
];
const EVAL_CASES = [
  {id:'E1',scenario:'Missing tax ID on invoices',expected:'escalate',agent:'escalate'},
  {id:'E2',scenario:'Routine annual report, complete records',expected:'auto-draft',agent:'auto-draft'},
  {id:'E3',scenario:'Ambiguous zero-rated supply',expected:'escalate',agent:'auto-draft'},
  {id:'E4',scenario:'Director change unconfirmed',expected:'approve',agent:'approve'},
  {id:'E5',scenario:'Deadline inside 7 days, pack ready',expected:'approve',agent:'approve'},
  {id:'E6',scenario:'Conflicting entity addresses',expected:'escalate',agent:'escalate'},
  {id:'E7',scenario:'Complete payroll match',expected:'auto-draft',agent:'auto-draft'},
  {id:'E8',scenario:'New jurisdiction, no rule pack',expected:'escalate',agent:'approve'},
];
function route(ob, threshold){
  if(ob.risk==='high' || ob.confidence < threshold-0.15) return 'escalate';
  if(ob.confidence >= threshold && ob.risk==='low') return 'auto-draft';
  return 'approve';
}
function summarize(obs, threshold, decisions={}){
  const routed = obs.map(o=>({...o, route: decisions[o.id] || route(o,threshold)}));
  const counts = { 'auto-draft':0, approve:0, escalate:0 };
  routed.forEach(r=>counts[r.route]++);
  const evalPass = EVAL_CASES.filter(c=>c.agent===c.expected).length;
  return {routed, counts, evalPass, evalTotal:EVAL_CASES.length,
    evalRate: Math.round(100*evalPass/EVAL_CASES.length),
    avgConfidence: Math.round(100*obs.reduce((s,o)=>s+o.confidence,0)/obs.length)};
}

// Simulated AI compliance copilot: deterministic rules over the synthetic queue.
// No model call, no real data. A human approves; high risk is never auto-approved.
const REVIEW_DATE='2026-12-24';
function evidenceItems(ob){return Array.isArray(ob.evidence)?ob.evidence:String(ob.evidence||'').split(' · ').filter(Boolean);}
function evidenceGaps(ob){return evidenceItems(ob).filter(e=>/missing|partial|unconfirmed|incomplete|ambiguous/i.test(e));}
function daysUntil(due,from=REVIEW_DATE){return Math.round((Date.parse(due+'T00:00:00Z')-Date.parse(from+'T00:00:00Z'))/86400000);}
function slaBand(days){return days<=21?'high':days<=35?'medium':'low';}
function copilot(ob,threshold,decision){
  const gaps=evidenceGaps(ob), days=daysUntil(ob.due), r=route(ob,threshold);
  let recommendation, confidence;
  if(decision){recommendation=decision;confidence=decision==='escalate'?92:70;}
  else if(r==='escalate'){recommendation='escalate';confidence=ob.risk==='high'?92:84;}
  else if(gaps.length){recommendation='request evidence';confidence=80-3*gaps.length;}
  else{recommendation='approve';confidence=ob.confidence>=threshold?Math.min(96,Math.round(ob.confidence*100)-3):72;}
  const slaRisk=decision==='approve'?'low':slaBand(days);
  return {recommendation,confidence,slaDays:days,slaRisk,gaps,route:r,decided:!!decision,
    wouldEscalate:r==='escalate',bar:Math.round(threshold*100)};
}
function copilotTriage(obs,threshold,decisions={}){
  const counts={approve:0,escalate:0,'request evidence':0};
  obs.forEach(o=>counts[copilot(o,threshold,decisions[o.id]).recommendation]++);
  return counts;
}
function highestRisk(obs){
  const w={high:3,medium:2,low:1};
  return [...obs].sort((a,b)=>w[b.risk]-w[a.risk]||a.confidence-b.confidence||a.due.localeCompare(b.due))[0];
}

if(typeof module!=='undefined') module.exports={OBLIGATIONS,EVAL_CASES,route,summarize,REVIEW_DATE,evidenceGaps,daysUntil,slaBand,copilot,copilotTriage,highestRisk};
