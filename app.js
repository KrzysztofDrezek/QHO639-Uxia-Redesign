/* UXIA frontend controller. All data remains in memory; no requests or storage. */
(function(){
  'use strict';
  const C=window.UxiaCore,V=window.UxiaViews,app=document.getElementById('app'),announcement=document.getElementById('announcement');
  let state=C.createInitialState(), route=C.normaliseRoute(window.location.hash);
  function announce(message){announcement.textContent='';announcement.textContent=message;}
  function render(options={}){
    app.innerHTML=V.render(route,state);
    document.title=C.TITLES[route]+' | UXIA / Concept';
    if(options.restore){
      const target=options.restore.id?document.getElementById(options.restore.id):
        options.restore.guidance?app.querySelector('input[data-guidance][value="'+options.restore.guidance+'"]'):
        options.restore.action?app.querySelector('[data-action="'+options.restore.action+'"]'):null;
      if(target)target.focus({preventScroll:true});
    }else if(options.focus){
      window.scrollTo(0,0);
      document.getElementById('page-title')?.focus({preventScroll:true});
    }
  }
  function navigate(next){
    const dest=C.ROUTES.includes(next)?next:'home';
    if(dest===route){
      if(window.location.hash!=='#/'+dest)window.location.hash='/'+dest;
      else render({focus:true});
    }else window.location.hash='/'+dest;
  }
  function onHashChange(){
    if(window.location.hash==='#main-content')return;
    route=C.normaliseRoute(window.location.hash);
    render({focus:true});
    announce(C.TITLES[route]);
  }
  function errors(messages){
    const node=document.getElementById('form-errors');
    if(!node){announce(messages.join(' '));return;}
    node.hidden=false;
    node.querySelector('p').textContent=messages.join(' ');
    node.setAttribute('tabindex','-1');node.focus();
    announce(messages.join(' '));
  }
  function syncForm(form){
    form.querySelectorAll('[data-study]').forEach(control=>{state.study[control.dataset.study]=control.value;});
  }
  function selectionCount(){
    const n=C.participantsFor(state.study.selected).length;
    const c=document.getElementById('selection-counter');
    if(c)c.textContent=n+' of '+C.PARTICIPANT_LIMIT+' selected • demo';
    const err=document.getElementById('form-errors');if(err)err.hidden=true;
    announce(n+' sample participant'+(n===1?'':'s')+' selected.');
  }
  document.querySelector('.skip-link').addEventListener('click',event=>{
    event.preventDefault();document.getElementById('main-content')?.focus();
  });
  app.addEventListener('click',event=>{
    const control=event.target.closest('[data-action]');
    if(!control||control.disabled)return;
    const action=control.dataset.action;
    switch(action){
      case 'new-study':
        event.preventDefault();C.startNewStudy(state);navigate('workspace/method');break;
      case 'refresh-sample':
        C.refreshSample(state);render({restore:{action:'refresh-sample'}});
        announce('New shortlist of six fictional profiles. One participant at each competence level is selected.');break;
      case 'human-info':
        if(route==='workspace/method'){
          state.humanInfo=!state.humanInfo;render({restore:{action:'human-info'}});
          announce(state.humanInfo?'Human research information expanded.':'Human research information collapsed.');
        }else{state.humanInfo=true;navigate('workspace/method');}
        break;
      case 'review-selection':
        if(!C.participantsFor(state.study.selected).length){errors(['Select at least one sample participant.']);return;}
        navigate('workspace/review');break;
      case 'run-study':{
        // Synchronous simulation; one record per explicit launch.
        control.disabled=true;
        const result=C.completeStudy(state);
        if(!result.ok){control.disabled=false;errors(result.errors);return;}
        navigate('workspace/execution');break;
      }
      case 'view-result':
        if(state.studies.some(s=>s.id===control.dataset.resultId)){
          state.activeResult=control.dataset.resultId;navigate('workspace/results');
        }
        break;
      case 'restart':
        state=C.createInitialState();
        navigate('home');announce('Demonstration restarted. New demo studies and preferences cleared.');
        break;
      default:break;
    }
  });
  app.addEventListener('input',event=>{
    const target=event.target;
    if(target.dataset.study)state.study[target.dataset.study]=target.value;
  });
  app.addEventListener('change',event=>{
    const target=event.target;
    if(target.dataset.guidance){
      if(C.GUIDANCE.includes(target.value)){
        state.guidance=target.value;
        const restore=target.type==='radio'?{guidance:target.value}:{id:target.id};
        render({restore});announce('Guidance preference set to '+state.guidance+'.');
      }
    }else if(target.dataset.filter==='experience'){
      state.filterExperience=target.value;render({restore:{id:target.id}});
      announce('Showing sample participants with '+state.filterExperience.toLowerCase()+'.');
    }else if(target.dataset.participant){
      if(!C.setSelected(state,target.dataset.participant,target.checked)){
        target.checked=!target.checked;errors(['A maximum of three sample participants can be selected.']);return;
      }
      const label=target.closest('label');if(label)label.querySelector('span').textContent=target.checked?'Yes':'No';
      selectionCount();
    }
  });
  app.addEventListener('submit',event=>{
    event.preventDefault();const form=event.target;
    if(form.id==='sign-in-form'||form.id==='sign-up-form'){
      // Values are intentionally never read, stored or sent to any service.
      form.reset();navigate('workspace/dashboard');announce('Entered the demo without creating a real account.');return;
    }
    if(form.id==='study-form'){
      syncForm(form);const issues=C.validateStudy(state.study,false);
      if(issues.length){errors(issues);return;}
      navigate('workspace/participants');
    }
  });
  window.addEventListener('hashchange',onHashChange);
  if(!window.location.hash||!C.ROUTES.includes(window.location.hash.replace(/^#\/?/,''))){
    // replaceState works when served over HTTP(S). Avoid navigating away from a local index.html.
    try{window.history.replaceState(null,'','#/'+route);}catch(_){window.location.hash='/'+route;}
  }
  render();
})();
