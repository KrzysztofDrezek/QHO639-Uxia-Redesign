/* UXIA academic prototype: pure, testable state and cost calculations. */
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.UxiaCore=api;
})(typeof globalThis==='object'?globalThis:this,function(){
  'use strict';
  const CREDIT_PRICE_PENCE=50, CREDITS_PER_PARTICIPANT=20, PARTICIPANT_LIMIT=3;
  const LEVELS=Object.freeze(['Beginner','Intermediate','Advanced']);
  const SHORTLIST_PER_LEVEL=2;
  const PARTICIPANTS=Object.freeze([
    ['hannah','Hannah P.','Beginner'],['alice','Alice T.','Beginner'],['michael','Michael D.','Beginner'],
    ['sophie','Sophie L.','Beginner'],['daniel','Daniel W.','Beginner'],
    ['carmen','Carmen R.','Intermediate'],['amelia','Amelia B.','Intermediate'],['joshua','Joshua M.','Intermediate'],
    ['nadia','Nadia S.','Intermediate'],['ethan','Ethan C.','Intermediate'],
    ['oliver','Oliver K.','Advanced'],['maya','Maya N.','Advanced'],['liam','Liam H.','Advanced'],
    ['isabella','Isabella F.','Advanced'],['alex','Alex G.','Advanced']
  ].map(([id,name,experience])=>Object.freeze({id,name,experience,country:'United Kingdom'})));
  // Fictional, authored GreenChargeUK scenario feedback. Never present these as real research.
  const OPINIONS=Object.freeze(Object.fromEntries(LEVELS.map((level,index)=>[level,Object.freeze([
    [
      ['B1','Navigation','The search box was easy to spot, but I was not sure which filter would show chargers open to everyone. A short explanation next to Public would help.'],
      ['B2','Guidance','I found a charger in Leeds, but the access labels were new to me. I would feel more confident with a simple explanation before choosing one.'],
      ['B3','Price transparency','I could follow the map and open a charger, but I would want to know what it might cost before planning the journey.']
    ],
    [
      ['I1','Filtering','Searching for Leeds and switching to public-access chargers made sense. I would prefer the map-area search option to explain what it changes.'],
      ['I2','Availability','The charger details were straightforward. I would still check a live source before travelling because the availability shown is not live.'],
      ['I3','Price transparency','The reservation preview was useful, but a clearer estimate of the full charging cost would help me compare operators.']
    ],
    [
      ['A1','Data reliability','The search and filters felt efficient, but I would want a timestamp and source for availability data so I could judge how current the information is.'],
      ['A2','Accessibility','The information hierarchy was clear. I would test keyboard access and focus order on the map filters and charger detail controls before relying on the interface.'],
      ['A3','Reservation clarity','The reservation preview makes the flow understandable. I would distinguish simulated booking from live booking more prominently and show the total before confirmation.']
    ]
  ][index].map(([id,theme,text])=>Object.freeze({id,theme,text}))) ])));
  const GUIDANCE=['Guided','Standard','Advanced'];
  const ROUTES=['home','research-tools','pricing','resources','about','sign-in','sign-up',
    'workspace/dashboard','workspace/method','workspace/configure','workspace/participants',
    'workspace/review','workspace/execution','workspace/results','workspace/studies',
    'workspace/billing','workspace/complete'];
  const TITLES={
    home:'Make better research decisions','research-tools':'Choose the right research method',
    pricing:'Know what is included before you start',resources:'Find help at the right moment',
    about:'Research with clarity and trust','sign-in':'Sign in','sign-up':'Create an account that fits your needs',
    'workspace/dashboard':'Your research workspace','workspace/method':'Select a research method',
    'workspace/configure':'Configure your study','workspace/participants':'Choose your participants',
    'workspace/review':'Review your study before launch','workspace/execution':'Simulated study completed',
    'workspace/results':'Research results','workspace/studies':'My studies','workspace/billing':'Account & billing',
    'workspace/complete':'Demo complete'
  };
  // Fisher–Yates selection supports deterministic testing via an injected random source.
  function shuffle(items,rng=Math.random){
    const copy=[...items];
    for(let i=copy.length-1;i>0;i--){
      const j=Math.floor(rng()*(i+1));
      [copy[i],copy[j]]=[copy[j],copy[i]];
    }
    return copy;
  }
  function randomSample(rng=Math.random,previous=[],previousSelected=[]){
    const groups=LEVELS.map(level=>shuffle(PARTICIPANTS.filter(p=>p.experience===level),rng));
    let candidates=groups.flatMap(group=>group.slice(0,SHORTLIST_PER_LEVEL).map(p=>p.id));
    // A repeat is statistically valid, but avoid the identical shortlist on an explicit refresh.
    if(previous.length===candidates.length&&candidates.every(id=>previous.includes(id))){
      candidates[0]=groups[0][SHORTLIST_PER_LEVEL].id;
    }
    const selected=LEVELS.map((_,i)=>candidates[i*SHORTLIST_PER_LEVEL]);
    if(previousSelected.length===selected.length&&selected.every(id=>previousSelected.includes(id)))selected[0]=candidates[1];
    return {candidates,selected};
  }
  function freshStudy(rng=Math.random,previous=[],previousSelected=[]){
    return {name:'GreenChargeUK usability demo',website:'https://greenchargeuk.example',task:'Find an accessible public EV charger in Leeds',success:'Open a relevant charger detail view',method:'synthetic',...randomSample(rng,previous,previousSelected)};
  }
  function participantsFor(ids){return PARTICIPANTS.filter(p=>Array.isArray(ids)&&ids.includes(p.id));}
  function estimateCost(ids){
    const count=participantsFor(ids).length;
    return {count,credits:count*CREDITS_PER_PARTICIPANT,pence:count*CREDITS_PER_PARTICIPANT*CREDIT_PRICE_PENCE,actualPence:0};
  }
  function pounds(pence){return new Intl.NumberFormat('en-GB',{style:'currency',currency:'GBP'}).format(pence/100);}
  function drawOpinions(ids,rng=Math.random){
    const pools=Object.fromEntries(LEVELS.map(level=>[level,shuffle(OPINIONS[level],rng)]));
    // A participant receives exactly one opinion from their own competence pool.
    // Avoid reusing the same opinion within one study when levels repeat.
    return participantsFor(ids).map(p=>{
      const opinion=pools[p.experience].pop();
      return {participantId:p.id,opinionId:opinion.id,theme:opinion.theme,text:opinion.text};
    });
  }
  function makeRecord(id,study,isExample=false,rng=Math.random){
    return {id,isExample,study:{...study,candidates:[...study.candidates],selected:[...study.selected]},cost:{...estimateCost(study.selected)},opinions:drawOpinions(study.selected,rng)};
  }
  function createInitialState(rng=Math.random){
    const example={...freshStudy(rng),candidates:['hannah','alice','carmen','amelia','oliver','maya'],selected:['hannah','carmen','oliver']};
    // Keep the built-in illustration consistent; real demo runs are randomised.
    return {study:freshStudy(rng),guidance:'Guided',humanInfo:false,filterExperience:'All levels',
      studies:[makeRecord('example',example,true,()=>0.5)],activeResult:'example',nextStudyId:1,executionId:null};
  }
  function normaliseRoute(hash){
    const route=String(hash||'').replace(/^#\/?/,'').replace(/\/$/,'');
    return ROUTES.includes(route)?route:'home';
  }
  function setSelected(state,id,enabled){
    if(!state.study.candidates.includes(id)||!PARTICIPANTS.some(p=>p.id===id))return false;
    const ids=new Set(state.study.selected);
    if(enabled&&ids.size>=PARTICIPANT_LIMIT&&!ids.has(id))return false;
    enabled?ids.add(id):ids.delete(id);
    state.study.selected=PARTICIPANTS.filter(p=>ids.has(p.id)).map(p=>p.id);return true;
  }
  function validateStudy(study,requireParticipants=true){
    const errors=[];
    if(study.method!=='synthetic')errors.push('Only synthetic testing is available in this demo.');
    if(!String(study.name||'').trim())errors.push('Enter a study name.');
    if(!String(study.website||'').trim())errors.push('Enter a website or prototype.');
    if(!String(study.task||'').trim())errors.push('Enter a research task.');
    if(!String(study.success||'').trim())errors.push('Enter a success condition.');
    if(requireParticipants){
      const ids=study.selected||[];
      if(!participantsFor(ids).length)errors.push('Select at least one sample participant.');
      if(ids.length>PARTICIPANT_LIMIT||new Set(ids).size!==ids.length||ids.some(id=>!study.candidates.includes(id)||!PARTICIPANTS.some(p=>p.id===id)))errors.push('Select up to three valid shortlisted participants.');
    }
    return errors;
  }
  function refreshSample(state,rng=Math.random){
    Object.assign(state.study,randomSample(rng,state.study.candidates,state.study.selected));
    state.filterExperience='All levels';return state;
  }
  function startNewStudy(state,rng=Math.random){
    state.study=freshStudy(rng,state.study.candidates,state.study.selected);state.humanInfo=false;state.filterExperience='All levels';state.executionId=null;return state;
  }
  function completeStudy(state,rng=Math.random){
    const errors=validateStudy(state.study);
    if(errors.length)return {ok:false,errors};
    const id='demo-'+state.nextStudyId++;
    const record=makeRecord(id,state.study,false,rng);
    state.studies=[record,...state.studies];state.activeResult=id;state.executionId=id;
    return {ok:true,record};
  }
  function getResult(state,id=state.activeResult){return state.studies.find(s=>s.id===id)||state.studies[0]||null;}
  function escapeHtml(input){return String(input??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));}
  return {CREDIT_PRICE_PENCE,CREDITS_PER_PARTICIPANT,PARTICIPANT_LIMIT,PARTICIPANTS,LEVELS,SHORTLIST_PER_LEVEL,OPINIONS,GUIDANCE,ROUTES,TITLES,
    freshStudy,randomSample,drawOpinions,participantsFor,estimateCost,pounds,createInitialState,normaliseRoute,setSelected,
    validateStudy,refreshSample,startNewStudy,completeStudy,getResult,escapeHtml};
});
