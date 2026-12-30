/* All 17 screen templates. No framework and no network calls. */
(function(root,factory){
  if(typeof module==='object'&&module.exports)module.exports=factory(require('./core.js'));
  else root.UxiaViews=factory(root.UxiaCore);
})(typeof globalThis==='object'?globalThis:this,function(C){
  'use strict';
  const e=C.escapeHtml;
  const href=route=>'#/'+route;
  const current=(route,active)=>route===active?' aria-current="page"':'';
  const link=(text,route,style='',attrs='')=>`<a class="btn ${style}" href="${href(route)}" ${attrs}>${text}</a>`;
  const button=(text,action,style='',attrs='')=>`<button type="button" class="btn ${style}" data-action="${action}" ${attrs}>${text}</button>`;
  const paragraph=text=>`<p>${text}</p>`;
  const notice=(title,text,style='')=>`<aside class="notice ${style}"><h3>${title}</h3><p>${text}</p></aside>`;
  const intro=(route,text)=>`<div class="page-intro"><h1 id="page-title" tabindex="-1">${C.TITLES[route]}</h1><p>${text}</p></div>`;
  const card=(title,body,style='')=>`<section class="card ${style}"><h2>${title}</h2>${body}</section>`;
  const grid=(items,style='two')=>`<div class="grid ${style}">${items.join('')}</div>`;
  const stack=items=>`<div class="stack">${items.join('')}</div>`;
  const actions=(...items)=>`<div class="actions">${items.join('')}</div>`;
  const dataList=items=>`<dl class="data-list">${items.map(([a,b,cls=''])=>`<div class="${cls}"><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`;
  const field=(id,label,value='',attrs='')=>`<div class="field"><label for="${id}">${label}</label><input id="${id}" name="${id}" value="${e(value)}" ${attrs}></div>`;
  const select=(id,label,options,selected='',attrs='')=>`<div class="field"><label for="${id}">${label}</label><select id="${id}" name="${id}" ${attrs}>${options.map(o=>`<option value="${e(o)}"${o===selected?' selected':''}>${e(o)}</option>`).join('')}</select></div>`;
  const errorBox=()=>`<div id="form-errors" class="notice error" role="alert" hidden><h3>Check your study details</h3><p></p></div>`;
  const sampleLabel='Demo only. No real AI runs, participant recruitment or payments.';
  const publicNav=[
    ['home','Home'],['research-tools','Research tools'],['pricing','Pricing'],['resources','Resources &amp; help'],
    ['about','About &amp; trust'],['sign-in','Sign in'],['sign-up','Sign up']
  ];
  const workspaceNav=[
    ['workspace/dashboard','Dashboard'],['workspace/method','New study'],['workspace/studies','My studies'],
    ['workspace/billing','Account &amp; billing'],['resources','Help &amp; resources'],['home','Public website']
  ];
  const wizard=['workspace/method','workspace/configure','workspace/participants','workspace/review'];
  function publicHeader(route){return `<header class="site-header"><div class="header-inner"><a class="brand" href="#/home">UXIA / Concept</a>
    <nav class="public-nav" aria-label="Public website navigation">
    ${publicNav.map(([r,label])=>`<a href="${href(r)}"${current(r,route)}>${label}</a>`).join('')}
    ${link('Try demo','workspace/dashboard','primary compact')}</nav></div></header>`;}
  function workspaceHeader(){return `<header class="site-header workspace-header"><div class="header-inner"><a class="brand" href="#/workspace/dashboard">UXIA / Concept</a><div class="header-end"><span>DEMO WORKSPACE</span>${link('Exit demo','home','compact')}</div></div></header>`;}
  function sidebar(route){
    const active=wizard.includes(route)||route==='workspace/execution'?'workspace/method':route==='workspace/results'?'workspace/studies':route;
    return `<aside class="sidebar"><div><h2>Workspace</h2><nav aria-label="Research workspace navigation">
      ${workspaceNav.map(([r,label])=>`<a href="${href(r)}"${r==='workspace/method'?' data-action="new-study"':''}${current(r,active)}>${label}</a>`).join('')}
      </nav></div>${notice('Demo only','No real AI runs or payments.')}</aside>`;
  }
  function stepper(route){const idx=wizard.indexOf(route);return `<ol class="stepper" aria-label="Study setup progress">${['Method','Configure','Participants','Review'].map((name,i)=>`<li${i===idx?' aria-current="step"':i<idx?' class="done"':''}>${i<idx?`<a href="${href(wizard[i])}">${i+1}. ${name}</a>`:`${i+1}. ${name}`}</li>`).join('')}</ol>`;}
  const headings={
    home:'Explore synthetic and human usability research, understand the cost, and try a guided demo.',
    'research-tools':'Compare approaches before setting up a study.',
    pricing:'Proposed pricing model for this redesign — illustrative GBP values, not official Uxia prices.',
    resources:'Practical guidance for beginners and experienced researchers.',
    about:'A proposed trust centre for the academic redesign.',
    'sign-in':'Use example details, or enter the demo without providing personal data.',
    'sign-up':'Choose your role. Organisation details are optional where applicable.',
    'workspace/dashboard':'Start a study, review your saved work or change the level of guidance.',
    'workspace/method':'Pick the approach that matches your goals.',
    'workspace/configure':'Define a website and task before selecting participants.',
    'workspace/participants':'Review a random shortlist of fictional participants and choose up to three.',
    'workspace/review':'Confirm the configuration, exact participants, costs and result access.',
    'workspace/execution':'The prototype demonstrates the execution stage using pre-defined sample data.',
    'workspace/results':'Illustrative findings from a simulated study, not research evidence.',
    'workspace/studies':'Review a sample completed study or start a new one.',
    'workspace/billing':'Manage your simulated account, guidance preferences and proposed GBP credit information.',
    'workspace/complete':'You have explored research setup, participant selection, costs and sample results.'
  };
  function methods(workspace,state){
    const synthetic=card('Synthetic UX testing',paragraph('AI-generated participants simulate task experiences. Useful for rapid exploratory feedback.')+
      `<p class="emphasis">${workspace?'Demo path available':'Limitations: not a substitute for human evidence.'}</p>`+
      link(workspace?'Configure synthetic study':'Explore synthetic demo',workspace?'workspace/configure':'workspace/method','block'),
      'method ai actions-bottom');
    const human=card('Human usability testing',paragraph('Recruit actual participants, observe tasks and gather feedback.')+
      `<p class="emphasis">${workspace?'Concept only • recruitment not active':'Requires ethical recruitment, consent and a quote.'}</p>`+
      button(workspace?'View human method information':'Explore human research','human-info','block',workspace?'aria-expanded="'+String(Boolean(state.humanInfo))+'"':''),
      'method human actions-bottom');
    return grid([synthetic,human]);
  }
  function home(){
    return stack([
      grid([
        `<section class="card hero"><h2>Test an interface. Understand the experience.</h2><p>Choose a research method, configure tasks and select participants before reviewing your study.</p>${actions(link('Explore research tools','research-tools','wide'),link('Try demo','workspace/dashboard','primary wide'))}</section>`,
        `<section class="card preview"><h2>Research preview</h2><div class="nested"><h3>Study setup</h3><p>Website or prototype • 3 sample participants</p></div><div class="nested"><h3>Research findings</h3><p>Clear summaries and evidence limitations</p></div></section>`
      ],'hero-grid'),
      grid([
        card('Compare methods',paragraph('AI-generated participants or recruited humans.')+link('Research tools','research-tools','block'),'home-tile actions-bottom'),
        card('See costs first',paragraph('Understand the GBP credit rate, study cost and report access.')+link('View pricing','pricing','block'),'home-tile actions-bottom'),
        card('Start with confidence',paragraph('Learn about privacy, guidance and accessibility.')+link('Resources &amp; help','resources','block'),'home-tile actions-bottom')
      ],'three')]);
  }
  function researchTools(state){return stack([methods(false,state),
    notice('Understand the difference','Synthetic feedback is model-generated. Human feedback reflects actual participant experiences. Choose based on the research question.'),
    actions(link('Compare pricing','pricing','wide'),link('Try demo','workspace/dashboard','primary wide'))]);}
  function pricing(){return stack([
    grid([
      card('Demo / free preview',paragraph('Explore the simulated workflow with 3 fictional AI participants.')+'<p class="price">£0.00 — no payment • sample summary</p>'+link('Try demo','workspace/dashboard','block'),'price-card method human actions-bottom'),
      card('Synthetic research',paragraph('20 credits per AI participant (£10.00), including summary and detailed results in the proposed paid study.')+'<p class="price">£0.50 per credit (illustrative)</p>'+link('Review example cost','workspace/review','block'),'price-card method ai actions-bottom'),
      card('Human research',paragraph('Real participant recruitment varies by sample, incentives and research scope.')+'<p class="price">Full GBP quote before commitment</p>'+link('Learn about recruitment','research-tools','block'),'price-card actions-bottom')
    ],'three'),
    `<section class="price-board"><h3>Transparent limits</h3><div class="rate-grid">${[1,20,60,100].map(credits=>`<div class="rate"><span>${credits} ${credits===1?'credit':'credits'}</span><strong>${C.pounds(credits*C.CREDIT_PRICE_PENCE)}</strong></div>`).join('')}</div><p>Illustrative all-in rates • Demo charge: £0.00. No credits are purchased.</p></section>`,
    notice('Results access','Free demo: sample summary only. Proposed paid synthetic study: summary and detailed results included. No separate report-unlock fee.')
  ]);}
  function resources(){return stack([
    grid([card('Getting started',paragraph('Follow a guided study setup and understand the research process.')+link('Open demo','workspace/dashboard','block'),'home-tile actions-bottom'),
      card('Research methods',paragraph('Learn when synthetic or human evidence is appropriate.')+link('Compare methods','research-tools','block'),'home-tile actions-bottom'),
      card('Credits and reports',paragraph('Understand what results can be accessed before committing.')+link('Pricing information','pricing','block'),'home-tile actions-bottom')],'three'),
    notice('Accessibility and support','Clear labels, keyboard navigation, consistent controls and optional step-by-step help are provided in this frontend prototype. A full WCAG audit is not claimed.')]);}
  function about(){return stack([grid([
    card('Our vision',paragraph('Make user research understandable and accessible.'),'home-tile'),
    card('Privacy',paragraph('This frontend demo does not submit or store personal information. Example study inputs remain in the current page session.'),'home-tile'),
    card('Security &amp; compliance',paragraph('The concept uses no backend, real account access, payment service or external AI service. No official security certification is implied.'),'home-tile')
  ],'three'),notice('Prototype boundary','This academic concept does not collect personal information or connect to live AI, recruitment or payments. Use fictional information only.'),
    actions(link('Back to home','home','wide'),link('Try demo','workspace/dashboard','primary wide'))]);}
  function signin(){return grid([
    `<section class="card form-card"><form id="sign-in-form" autocomplete="off">
    ${field('demo-email','Email','', 'type="email" placeholder="name@example.com" autocomplete="off"')}
    ${field('demo-password','Password','', 'type="password" placeholder="Use a fictional password only" autocomplete="new-password"')}
    <button class="btn primary block" type="submit">Continue to demo</button>
    <p class="small">Authentication is simulated. Do not enter real credentials. Example details are not submitted or saved.</p></form></section>`,
    card('New to Uxia?',paragraph('Create a role-based account or explore the demo without signing up.')+actions(link('Create account','sign-up','wide'),link('Try demo','workspace/dashboard','primary wide')),'account-note')]);}
  function signup(){return grid([
    `<section class="card form-card"><form id="sign-up-form" autocomplete="off">
    ${select('account-type','Account type',['Individual','Student','Freelancer','Organisation'],'Individual')}
    ${field('registration-email','Email address','','type="email" placeholder="name@example.com" autocomplete="off"')}
    ${field('organisation','Organisation (optional)','','placeholder="Example organisation" autocomplete="off"')}
    <button class="btn primary block" type="submit">Continue to demo</button><p class="small">No submission or personal data storage in this demo. Use fictional details only.</p></form></section>`,
    `<section class="card preview"><h2>Accessible onboarding</h2><div class="nested"><h3>Flexible registration</h3><p>Personal, academic and company email addresses are shown as eligible in the proposed design.</p></div><div class="nested"><h3>Choose your level of guidance</h3><p>Guided, Standard or Advanced. You can change this later.</p></div>${actions(link('Try demo instead','workspace/dashboard','wide'))}</section>`]);}
  function dashboard(state){return stack([
    grid([card('Create a new study',paragraph('Select a research method, configure tasks and choose participants.')+button('New study','new-study','block'),'dashboard-card actions-bottom'),
      card('Explore existing studies',paragraph('Review example and completed studies in one place.')+link('My studies','workspace/studies','block'),'dashboard-card actions-bottom')]),
    notice('Guidance preference',`Current preference: <strong>${e(state.guidance)}</strong>. Guided: step-by-step instructions. Standard: contextual hints. Advanced: compact workflow with optional help.`),
    grid([card('Credit transparency',paragraph('Review credit prices in GBP and plan restrictions before running a study.')+link('Account &amp; billing','workspace/billing','block'),'actions-bottom'),
      card('Get help',paragraph('Learn about methods, costs, privacy and using the workspace.')+link('Resources &amp; help','resources','block'),'actions-bottom')])
  ]);}
  function method(state){return stack([methods(true,state),
    state.humanInfo?notice('Human research information','Recruitment is not active in this concept. A real study would require informed consent, participant criteria, a complete GBP quote and ethical approval. You can continue with the synthetic demonstration.','warn'):'',
    notice('Guidance level','Choose Guided, Standard or Advanced during configuration; change it at any time in Account &amp; billing.'),
    actions(link('Back to dashboard','workspace/dashboard','wide'),link('Continue with synthetic','workspace/configure','primary wide'))
  ]);}
  function configure(state){
    const study=state.study, explanations={Guided:'A success condition should describe an observable task outcome, not a vague goal.',Standard:'Define a task and measurable success condition.',Advanced:'Contextual guidance is optional in Advanced mode.'};
    const hint=state.guidance==='Advanced'?'<details><summary>Show contextual help</summary><p class="small">'+explanations.Guided+'</p></details>':notice('Contextual help',explanations[state.guidance]);
    return stack([errorBox(),grid([
      `<section class="card form-card"><form id="study-form">
      ${field('study-name','Study name',study.name,'required maxlength="100" data-study="name"')}
      ${field('study-website','Website or prototype',study.website,'required maxlength="250" data-study="website"')}
      <div class="field"><label for="study-task">Task</label><textarea id="study-task" name="study-task" required maxlength="250" data-study="task">${e(study.task)}</textarea></div>
      ${field('study-success','Success condition',study.success,'required maxlength="200" data-study="success"')}
      </form></section>`,
      `<section class="card"><h2>Guidance level</h2><fieldset><legend>Select guidance</legend>${C.GUIDANCE.map(g=>`<label class="choice"><input type="radio" name="guidance" value="${g}" data-guidance="true"${state.guidance===g?' checked':''}><span>${g}</span></label>`).join('')}</fieldset>${hint}<p class="small">Demo fields are pre-filled. Use fictional project details only; no website is fetched.</p></section>`
    ],'split'),actions(link('Back','workspace/method','wide'),`<button type="submit" form="study-form" class="btn primary wide">Select participants</button>`)]);}
  function participants(state){
    const filtered=C.participantsFor(state.study.candidates).filter(p=>state.filterExperience==='All levels'||p.experience===state.filterExperience);
    const count=C.participantsFor(state.study.selected).length;
    return stack([errorBox(),
      `<section class="sample-toolbar" aria-label="Randomised participant shortlist"><div><h2>Random sample</h2><p class="small">6 of 15 fictional profiles • 2 per competence level. Randomising replaces the shortlist and selects one profile from each level.</p></div>${button('Randomise sample','refresh-sample')}</section>`,
      `<div class="filter-row">${select('country-filter','Country',['United Kingdom'],'United Kingdom')}${select('experience-filter','Digital competence',['All levels',...C.LEVELS],state.filterExperience,'data-filter="experience"')}<div class="field"><span class="field-label">Selection limit</span><div class="summary-counter" id="selection-counter" aria-live="polite">${count} of 3 selected • demo</div></div></div>`,
      `<div class="table-wrap" tabindex="0" role="region" aria-label="Sample participants"><table><thead><tr><th scope="col">Selected</th><th scope="col">Participant</th><th scope="col">Experience</th><th scope="col">Location</th></tr></thead><tbody>${filtered.map(p=>`<tr><td class="checkbox-cell"><label class="choice"><input type="checkbox" data-participant="${p.id}" aria-label="Select ${e(p.name)}"${state.study.selected.includes(p.id)?' checked':''}><span>${state.study.selected.includes(p.id)?'Yes':'No'}</span></label></td><th scope="row">${e(p.name)} (sample)</th><td>${p.experience}</td><td>${p.country}</td></tr>`).join('')}</tbody></table></div>`,
      notice('Selection confirmation','Only the selected fictional participants will appear in the review screen. You can change the three suggested selections; switching filters does not remove them. No real recruitment takes place.'),
      actions(link('Back','workspace/configure','wide'),button('Review selection','review-selection','primary wide'))
    ]);}
  function review(state){
    const study=state.study, cost=C.estimateCost(study.selected), errors=C.validateStudy(study);
    return stack([errorBox(),
      grid([card('Study details',dataList([['Method','Synthetic demo'],['Study',e(study.name)||'—'],['Website / prototype',e(study.website)||'—'],['Participants',C.participantsFor(study.selected).map(p=>e(p.name)+' (sample)').join(', ')||'None selected'],['Task',e(study.task)||'—'],['Success condition',e(study.success)||'—']])+actions(link('Edit participant selection','workspace/participants','wide'),link('Edit configuration','workspace/configure','wide'))),
      card('Study cost estimate',dataList([['Participants',`${cost.count} × 20 credits (${C.pounds(C.CREDITS_PER_PARTICIPANT*C.CREDIT_PRICE_PENCE)} each)`],['Estimated total',`${cost.credits} credits = ${C.pounds(cost.pence)}`,'total'],['Credit rate','£0.50 / credit (illustrative)'],['Actual charge','£0.00 — free demo','total']])+paragraph('Proposed rate, not official pricing. The proposed paid example includes detailed results; this demo shows a sample summary only.'),'cost-card')],'review-grid'),
      errors.length?notice('Review required',e(errors.join(' ')),'warn'):'',
      actions(link('Back','workspace/participants','wide'),button('Run simulated study','run-study','primary wide'))
    ]);}
  function execution(state){
    const record=state.studies.find(s=>s.id===state.executionId);
    if(!record)return stack([notice('No active demonstration','Run a simulated study from the review screen to see its execution status.'),actions(link('Return to review','workspace/review','primary wide'))]);
    const ps=C.participantsFor(record.study.selected);
    return stack([card('Execution status',`<div class="progress" role="progressbar" aria-label="Simulated study completion" aria-valuemin="0" aria-valuemax="100" aria-valuenow="100"><span></span></div><p class="completed-mark">${ps.length} of ${ps.length} sample participants completed</p>`+dataList(ps.map(p=>[e(p.name)+' (sample)','<span class="completed-mark">Completed</span>']))),
      notice('Simulation only','No AI service was called, no website was fetched, no actual participants were contacted and no credits were spent.'),
      actions(link('Return to review','workspace/review','wide'),link('View sample results','workspace/results','primary wide'))]);}
  function results(state){
    const rec=C.getResult(state), ps=rec?C.participantsFor(rec.study.selected):[];
    if(!rec)return notice('No sample results','Run a simulated study first.');
    const example=rec.isExample?'Example study':'Simulated study';
    const opinions=rec.opinions||[];
    const themes=[...new Set(opinions.map(o=>o.theme))];
    const feedback=opinions.map(o=>{
      const p=ps.find(p=>p.id===o.participantId);
      if(!p)return '';
      return `<article class="feedback-item"><div class="feedback-heading"><h3>${e(p.name)} (sample)</h3><span class="competence-tag">${e(p.experience)}</span></div><p class="feedback-theme">${e(o.theme)}</p><blockquote>${e(o.text)}</blockquote></article>`;
    }).join('');
    return stack([
      notice(example,`${e(rec.study.name)} • ${e(rec.study.task)}. The opinions below are pre-written, fictional GreenChargeUK example responses selected from competence-based pools. They are not generated by AI or derived from the entered study details.`),
      grid([card(`${ps.length} / ${ps.length}`,paragraph('Sample participants completed.'),'metric-card'),
        card(`${opinions.length} ${opinions.length===1?'response':'responses'}`,paragraph('Fictional participant opinions.'),'metric-card'),
        card(`${themes.length} ${themes.length===1?'theme':'themes'}`,paragraph('Illustrative feedback topics.'),'metric-card')],'three'),
      card('Participant feedback',feedback+`<p class="small">The sampled responses are saved with this study for the current session.</p>`,'feedback-list'),
      card('Feedback themes',`<ul class="theme-list">${themes.map(theme=>`<li>${e(theme)} <span class="small">(${opinions.filter(o=>o.theme===theme).length} ${opinions.filter(o=>o.theme===theme).length===1?'response':'responses'})</span></li>`).join('')}</ul><p class="small">These themes illustrate report presentation; they are not validated research findings.</p>`),
      notice('Report access','A summary and sample feedback are available in this prototype. No payment is required. These observations are not new research evidence.'),
      actions(link('My studies','workspace/studies','wide'),link('Finish demo','workspace/complete','primary wide'))
    ]);}
  function studies(state){return stack([
    `<div class="table-wrap" tabindex="0" role="region" aria-label="Demo studies"><table><thead><tr><th scope="col">Study</th><th scope="col">Method</th><th scope="col">Status</th><th scope="col">Action</th></tr></thead><tbody>${state.studies.map(rec=>`<tr><th scope="row">${e(rec.study.name)}${rec.isExample?' (example)':''}</th><td>Synthetic (demo)</td><td>Sample results</td><td>${button('View results','view-result','compact','data-result-id="'+e(rec.id)+'"')}</td></tr>`).join('')}</tbody></table></div>`,
    notice('Demo storage','Completed demonstrations are kept in memory only while this page remains open. Reloading the page or restarting the demonstration clears new studies.'),
    actions(link('Dashboard','workspace/dashboard','wide'),button('Create another study','new-study','primary wide'))
  ]);}
  function billing(state){return stack([
    grid([card('Account',`<div class="field"><span class="field-label">Account type</span><div class="summary-counter">Individual / Demo</div></div>`+select('billing-guidance','Guidance preference',C.GUIDANCE,state.guidance,'data-guidance="true"')+'<p class="small">No personal information is saved.</p>'),
      card('Plan and credits',dataList([['Plan','Demo preview'],['Credit rate','£0.50 / credit (illustrative)'],['Example credit pack','100 credits = £50.00'],['Actual payment','£0.00 — demo only','total']])+actions(link('View pricing','pricing','wide')))]),
    actions(link('Dashboard','workspace/dashboard','wide'),button('New study','new-study','primary wide'))
  ]);}
  function complete(){return stack([
    `<section class="card complete-panel"><h2>What would you like to do next?</h2><p>Restart the demonstration for a fresh walkthrough, create another study, or return to the sample results.</p>${actions(button('Restart demo','restart','primary wide'),button('Create another study','new-study','wide'),link('View sample results','workspace/results','wide'))}</section>`,
    notice('Restart behaviour','Restart demo returns to the public homepage and clears the simulated study state, guidance preference and new demo studies. Creating another study retains previous completed demonstrations.')
  ]);}
  const screens={home,'research-tools':researchTools,pricing,resources,about,'sign-in':signin,'sign-up':signup,
    'workspace/dashboard':dashboard,'workspace/method':method,'workspace/configure':configure,
    'workspace/participants':participants,'workspace/review':review,'workspace/execution':execution,
    'workspace/results':results,'workspace/studies':studies,'workspace/billing':billing,'workspace/complete':complete};
  function render(route,state){
    const r=C.ROUTES.includes(route)?route:'home', isWorkspace=r.startsWith('workspace/'),
      content=intro(r,headings[r])+(wizard.includes(r)?stepper(r):'')+screens[r](state);
    return (isWorkspace?workspaceHeader()+`<div class="workspace">${sidebar(r)}<main class="workspace-content" id="main-content" tabindex="-1">${content}</main></div>`:
      publicHeader(r)+`<main class="page" id="main-content" tabindex="-1">${content}</main>`)+`<footer class="site-footer"><p>UXIA / Concept • Academic UX redesign. ${sampleLabel}</p></footer>`;
  }
  return {render,headings};
});
