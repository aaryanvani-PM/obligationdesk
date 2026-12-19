const assert=require('assert');
const {OBLIGATIONS,EVAL_CASES,route,summarize}=require('../logic.js');
assert.strictEqual(OBLIGATIONS.length,6);
assert.strictEqual(route(OBLIGATIONS[4],0.85),'escalate'); // high risk always escalates
assert.strictEqual(route(OBLIGATIONS[3],0.85),'auto-draft'); // 0.97 low risk
assert.strictEqual(route(OBLIGATIONS[1],0.85),'approve'); // medium, below threshold
assert.strictEqual(route(OBLIGATIONS[0],0.99),'approve'); // raising bar demotes auto-draft
const s=summarize(OBLIGATIONS,0.85);
assert.strictEqual(s.counts['auto-draft']+s.counts.approve+s.counts.escalate,6);
assert.strictEqual(s.evalTotal,8); assert.strictEqual(s.evalPass,6); assert.strictEqual(s.evalRate,75);
const s2=summarize(OBLIGATIONS,0.85,{'OB-105':'approve'});
assert.strictEqual(s2.routed.find(r=>r.id==='OB-105').route,'approve');
console.log('8 tests passed');
