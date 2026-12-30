const {test}=require('node:test');
const assert=require('node:assert/strict');
const C=require('./core.js');
const V=require('./views.js');
test('there are exactly 17 unique approved view routes',()=>{
  assert.equal(C.ROUTES.length,17);
  assert.equal(new Set(C.ROUTES).size,17);
  assert.equal(Object.keys(C.TITLES).length,17);
});
test('all screens render and point only to valid prototype routes',()=>{
  const state=C.createInitialState();
  C.completeStudy(state);
  for(const route of C.ROUTES){
    const html=V.render(route,state);
    assert.ok(html.includes('id="main-content"'),route);
    assert.ok(html.includes(C.TITLES[route]),route);
    assert.equal((html.match(/<h1 /g)||[]).length,1,route);
    for(const [,target] of html.matchAll(/href="#\/([^"]+)"/g))assert.ok(C.ROUTES.includes(target),`${route}: ${target}`);
  }
});
test('cost calculator: 3 participants, 60 credits, £30.00 illustration and £0.00 actual charge',()=>{
  const c=C.estimateCost(['carmen','hannah','oliver']);
  assert.deepEqual(c,{count:3,credits:60,pence:3000,actualPence:0});
  assert.equal(C.pounds(c.pence),'£30.00');
  assert.equal(C.pounds(c.actualPence),'£0.00');
});
test('cost responds to participant changes and rejects unknown duplicate IDs',()=>{
  const s=C.createInitialState();
  C.setSelected(s,s.study.selected[0],false);
  assert.equal(C.estimateCost(s.study.selected).credits,40);
  assert.equal(C.estimateCost(s.study.selected).pence,2000);
  assert.deepEqual(C.estimateCost(['carmen','unknown','carmen']),{count:1,credits:20,pence:1000,actualPence:0});
});
test('zero participants prevents execution and no record is added',()=>{
  const state=C.createInitialState();
  state.study.selected=[];
  assert.equal(C.completeStudy(state).ok,false);
  assert.equal(state.studies.length,1);
});
test('blank study information prevents execution',()=>{
  const state=C.createInitialState();
  state.study.task='   ';
  assert.equal(C.completeStudy(state).ok,false);
  assert.ok(C.validateStudy(state.study).includes('Enter a research task.'));
});
test('human recruitment cannot be executed in this demo',()=>{
  const state=C.createInitialState();state.study.method='human';
  assert.equal(C.completeStudy(state).ok,false);
});
test('each executed study adds a simulated saved record, with independent data',()=>{
  const state=C.createInitialState();
  const result=C.completeStudy(state);
  assert.ok(result.ok);
  state.study.name='Another study';
  assert.equal(result.record.study.name,'GreenChargeUK usability demo');
  assert.equal(state.studies.length,2);
  assert.equal(state.activeResult,result.record.id);
  assert.equal(state.executionId,result.record.id);
  assert.ok(V.render('workspace/execution',state).includes('3 of 3 sample participants completed'));
});
test('new study preserves history, restart clears newly created references',()=>{
  const state=C.createInitialState();
  C.completeStudy(state);state.guidance='Advanced';
  C.startNewStudy(state);
  assert.equal(state.studies.length,2);
  assert.equal(state.executionId,null);
  assert.equal(state.guidance,'Advanced');
  const restarted=C.createInitialState();
  assert.equal(restarted.studies.length,1);
  assert.equal(restarted.guidance,'Guided');
  assert.equal(restarted.activeResult,'example');
});
test('untrusted form values are escaped in review and results',()=>{
  const state=C.createInitialState();
  state.study.name='<img src=x onerror=alert(1)>';
  assert.ok(!V.render('workspace/review',state).includes('<img src=x'));
  assert.ok(V.render('workspace/review',state).includes('&lt;img'));
  C.completeStudy(state);
  assert.ok(!V.render('workspace/results',state).includes('<img src=x'));
});
test('configuration and participant selections are carried into cost review',()=>{
  const state=C.createInitialState();
  state.study.name='Mobile accessibility demo';
  const chosen=C.participantsFor(state.study.selected).find(p=>p.experience==='Advanced');
  state.study.selected=[chosen.id];
  const markup=V.render('workspace/review',state);
  assert.ok(markup.includes('Mobile accessibility demo'));
  assert.ok(markup.includes(chosen.name+' (sample)'));
  assert.ok(markup.includes('20 credits = £10.00'));
  assert.ok(!C.participantsFor(state.study.candidates).filter(p=>p.id!==chosen.id).some(p=>markup.includes(p.name+' (sample)')));
});
test('filters affect visible rows, not state or selected participant pricing',()=>{
  const state=C.createInitialState();state.filterExperience='Beginner';
  const markup=V.render('workspace/participants',state);
  const shortlisted=C.participantsFor(state.study.candidates);
  assert.equal((markup.match(/data-participant="/g)||[]).length,2);
  assert.ok(shortlisted.filter(p=>p.experience==='Beginner').every(p=>markup.includes(p.name+' (sample)')));
  assert.ok(shortlisted.filter(p=>p.experience!=='Beginner').every(p=>!markup.includes(p.name+' (sample)')));
  assert.equal(C.estimateCost(state.study.selected).count,3);
});
test('invalid route falls back to Home; hash routes are recognised',()=>{
  assert.equal(C.normaliseRoute('#/invalid'),'home');
  assert.equal(C.normaliseRoute('#/workspace/results'),'workspace/results');
});
test('pricing includes all agreed sample values and no extra unlock fee',()=>{
  const markup=V.render('pricing',C.createInitialState());
  for(const s of ['£0.50','£10.00','£30.00','£50.00','£0.00','No separate report-unlock fee'])assert.ok(markup.includes(s),s);
});
test('advanced guidance still provides optional help',()=>{
  const s=C.createInitialState();s.guidance='Advanced';
  assert.ok(V.render('workspace/configure',s).includes('Show contextual help'));
});

// Seeded source keeps the randomisation tests deterministic and reproducible.
function seeded(seed){
  let x=seed>>>0;
  return ()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296;};
}
test('participant and opinion banks contain five distinct profiles and three distinct opinions per level',()=>{
  assert.equal(C.PARTICIPANTS.length,15);
  assert.equal(new Set(C.PARTICIPANTS.map(p=>p.id)).size,15);
  for(const level of C.LEVELS){
    assert.equal(C.PARTICIPANTS.filter(p=>p.experience===level).length,5);
    assert.equal(C.OPINIONS[level].length,3);
    assert.equal(new Set(C.OPINIONS[level].map(o=>o.id)).size,3);
  }
});
test('balanced shortlists contain six unique profiles and select one per level over repeated draws',()=>{
  const rng=seeded(42), seen=new Set(), candidatesSeen=new Set();
  for(let i=0;i<200;i++){
    const sample=C.randomSample(rng);
    assert.equal(new Set(sample.candidates).size,6);
    assert.equal(sample.selected.length,3);
    for(const level of C.LEVELS){
      assert.equal(C.participantsFor(sample.candidates).filter(p=>p.experience===level).length,2);
      assert.equal(C.participantsFor(sample.selected).filter(p=>p.experience===level).length,1);
    }
    assert.ok(sample.selected.every(id=>sample.candidates.includes(id)));
    seen.add([...sample.selected].sort().join(','));
    sample.candidates.forEach(id=>candidatesSeen.add(id));
  }
  assert.ok(seen.size>50);
  assert.equal(candidatesSeen.size,15);
});
test('refresh changes shortlist and default selection even with an identical random sequence',()=>{
  const s=C.createInitialState(()=>0.5);
  s.study.name='Keep this name';s.guidance='Advanced';s.filterExperience='Beginner';
  const previous=[...s.study.candidates], selected=[...s.study.selected];
  C.refreshSample(s,()=>0.5);
  assert.notDeepEqual([...s.study.candidates].sort(),previous.sort());
  assert.notDeepEqual([...s.study.selected].sort(),selected.sort());
  assert.equal(s.study.name,'Keep this name');
  assert.equal(s.guidance,'Advanced');
  assert.equal(s.filterExperience,'All levels');
  assert.equal(C.estimateCost(s.study.selected).pence,3000);
  assert.ok(V.render('workspace/participants',s).includes('data-action="refresh-sample"'));
});
test('actual selectable profiles must come from the current shortlist and obey the limit',()=>{
  const s=C.createInitialState(seeded(5));
  const unknown=C.PARTICIPANTS.find(p=>!s.study.candidates.includes(p.id));
  const spare=s.study.candidates.find(id=>!s.study.selected.includes(id));
  assert.equal(C.setSelected(s,unknown.id,true),false);
  assert.equal(C.setSelected(s,spare,true),false);
  C.setSelected(s,s.study.selected[0],false);
  assert.ok(C.setSelected(s,spare,true));
  assert.equal(C.estimateCost(s.study.selected).count,3);
});
test('randomly allocated opinions always match selected participants and their competence levels',()=>{
  const rng=seeded(127), s=C.createInitialState(rng);
  const seen=new Set();
  for(let i=0;i<200;i++){
    const rec=C.completeStudy(s,rng).record;
    assert.equal(rec.opinions.length,3);
    for(const o of rec.opinions){
      const p=C.PARTICIPANTS.find(p=>p.id===o.participantId);
      assert.ok(rec.study.selected.includes(p.id));
      assert.ok(C.OPINIONS[p.experience].some(sample=>sample.id===o.opinionId&&sample.text===o.text&&sample.theme===o.theme));
      seen.add(o.opinionId);
    }
  }
  assert.equal(seen.size,9);
});
test('same-level participants receive different opinions within a study; a single participant gets only one',()=>{
  const s=C.createInitialState(seeded(19));
  const same=C.participantsFor(s.study.candidates).filter(p=>p.experience==='Beginner');
  s.study.selected=same.map(p=>p.id);
  const rec=C.completeStudy(s,seeded(20)).record;
  assert.equal(rec.opinions.length,2);
  assert.equal(new Set(rec.opinions.map(o=>o.opinionId)).size,2);
  assert.equal(rec.cost.pence,2000);
  s.study.selected=[same[0].id];
  const single=C.completeStudy(s,seeded(21)).record;
  assert.equal(single.opinions.length,1);
  assert.ok(V.render('workspace/results',s).includes('1 response'));
  assert.ok(!V.render('workspace/results',s).includes(same[1].name+' (sample)'));
});
test('saved opinions remain stable after re-render, refresh and creation of another study',()=>{
  const rng=seeded(999), s=C.createInitialState(rng);
  const first=C.completeStudy(s,rng).record;
  const snapshot=JSON.stringify(first);
  const firstHtml=V.render('workspace/results',s);
  assert.equal(V.render('workspace/results',s),firstHtml);
  for(const o of first.opinions)assert.ok(firstHtml.includes(C.escapeHtml(o.text)));
  C.refreshSample(s,rng);
  C.startNewStudy(s,rng);
  C.completeStudy(s,rng);
  s.activeResult=first.id;
  assert.equal(JSON.stringify(C.getResult(s)),snapshot);
  assert.equal(V.render('workspace/results',s),firstHtml);
  assert.ok(firstHtml.includes('pre-written, fictional'));
});
test('invalid or duplicate selected IDs cannot be used to create simulated results',()=>{
  const s=C.createInitialState(seeded(3));
  const id=s.study.selected[0];
  s.study.selected=[id,id];
  assert.equal(C.completeStudy(s).ok,false);
  s.study.selected=[C.PARTICIPANTS.find(p=>!s.study.candidates.includes(p.id)).id];
  assert.equal(C.completeStudy(s).ok,false);
});
