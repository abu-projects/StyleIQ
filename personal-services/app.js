const $ = selector => document.querySelector(selector);
const phone = $('#phone');
const pages = [
  ['closet','Closet grid','Closet Concierge','A $50 home visit includes photography and upload. You can still add pieces yourself.','Select How it works for the visit details, + for photography, or Livia for personal styling.'],
  ['concierge','How it works','Closet Concierge','The team photographs the clothes and adds them to the customer’s digital Closet.','Select Request a $50 visit to share preferences. No payment is collected.'],
  ['photos','Add to Closet','In-home photo session','Offer photography before the customer chooses photos to upload.','Select How it works below the photo controls.'],
  ['photography','Session details','In-home photo session','A photographer visits the customer at home. The customer uploads the finished photos later.','Request a photographer and review the details before asking for a quote.'],
  ['livia','Ask Livia','Personal styling','Customers who prefer a personal stylist can explore this option alongside Livia’s AI suggestions.','Select Explore stylists to open Discover.'],
  ['discover','Discover · People','Personal styling','The existing People tab is the destination. The two profiles here are examples.','Open either stylist’s profile to explore their work and request a session.']
];
const details = {
  concierge: {
    parent:'closet', label:'STYLEIQ CONCIERGE', title:'Closet setup for $50',
    intro:'Would you like a hand getting your wardrobe into StyleIQ? Here’s what the service includes.',
    steps:[
      ['house','An in-home visit','A member of the StyleIQ team comes to you.'],
      ['camera','Photos of your clothes','We photograph each piece so you don’t have to.'],
      ['shirt','Your digital Closet','We upload the photos to your Closet, ready for you to style.']
    ], key:'concierge'
  },
  photography:{
    parent:'photos', label:'PROFESSIONAL PHOTOGRAPHY', title:'In-home photo session',
    intro:'A professional photographer takes care of the photos. You decide what goes into your Closet.',
    steps:[
      ['shirt','Pick your pieces','Set aside the clothes you want to add to your Closet.'],
      ['camera','Have them photographed','A photographer comes to your home and takes a photo of each piece.'],
      ['upload','Upload when you’re ready','Once you receive the photos, tap “Choose photos” to add them yourself.']
    ], key:'photography'
  }
};
const icon = (name,size=20,color='currentColor') =>
  `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;
const statusBar = `<div class="status" aria-hidden="true">9:41<div class="row" style="gap:5px">
  <svg width="19" height="13" fill="currentColor">${[4,7,10,13].map((v,j)=>`<rect x="${j*5}" y="${13-v}" width="4" height="${v}" rx="1"/>`).join('')}</svg>
  ${icon('wifi',17)}<svg width="26" height="13"><rect x=".5" y=".5" width="22" height="12" rx="3" stroke="#999" fill="none"/><rect x="2" y="2" width="19" height="9" rx="2"/><path d="M24 4q4 2 0 5"/></svg>
</div></div>`;
function nav(active) {
  return '<footer>'+['Today','Closet','Lens','Planner','More'].map((name,j)=>{
    if(j===2) return `<div class="lens dark">${icon('camera',22)}<br>Lens</div>`;
    const inner=`<b class="${active===name?'dark':''}">${icon(['sun','shirt','','calendar-days','ellipsis'][j],22)}</b>${name}`;
    return j===1 ? `<button data-go="closet">${inner}</button>` : `<div>${inner}</div>`;
  }).join('')+'</footer>';
}
function tabs(labels,selected=0,action='') {
  return '<div class="tabs">'+labels.map((label,j)=>{
    const cls=j===selected?'on':'';
    return action ? `<button class="${cls}" data-${action}="${j}" aria-pressed="${j===selected}">${label}</button>` : `<span class="${cls}">${label}</span>`;
  }).join('')+'</div>';
}
function offer(route,style,label,title,copy,link='How it works'){
  return `<button class="offer ${style}" data-go="${route}">
    <div class="ey">${label}</div><h2>${title}</h2><p>${copy}</p>
    <div class="cta">${link} ${icon('arrow-right',16)}</div></button>`;
}
const pieces = [
  ['black-tailored-blazer',1],['ivory-silk-camisole',1],['cognac-tote',4],
  ['tan-pointed-pumps',3],['cream-wideleg-trousers',2],['black-ruched-dress',5],
  ['gold-hoops',6],['offwhite-trainers',3],['black-evening-clutch',4],
  ['black-knee-boots',3],['ivory-ribbed-tank',1],['black-straight-trousers',2],
  ['black-sport-duffel',4],['charcoal-training-top',1],['black-training-leggings',2]
];
let category=0;
function grid(){
  return pieces.filter(([,id])=>!category || category===id).map(([key])=>
    `<img src="assets/${key}.webp" alt="${key.replaceAll('-',' ')}">`).join('');
}
function closet(){
  return `<div class="screen with-nav"><div style="background:#f9f7f4">${statusBar}
    <header><h1>Closet</h1><button data-go="livia" class="pill" style="padding:0 15px">${icon('sparkles',19,'#9c713b')} Livia</button>
    <div class="pill">${icon('heart')}</div><button class="pill" data-go="photos" aria-label="Add to Closet">${icon('plus')}</button></header></div>
    <div class="pad">
      <div class="row iq"><div class="pill">✦</div><div style="flex:1;font-size:17px">Closet IQ<p>Explore your wardrobe insights</p></div>${icon('chevron-right')}</div>
      ${offer('concierge','concierge','STYLEIQ CONCIERGE','Short on time?','For <b>$50</b>, our team visits you to photograph and upload your clothes to StyleIQ.')}
      <div class="row" style="height:46px;color:#6f675f;font-size:12px;margin-top:6px">15 pieces　 Season ${icon('chevron-down',15)}</div>
      ${tabs(['All','Tops','Bottoms','Shoes','Bags','Dresses','Accessories'],category,'category')}
      <div class="grid">${grid()}</div>
    </div></div>${nav('Closet')}`;
}
function sideHeader(title,back){
  return `<div class="row spread pad" style="height:${back==='closet'?62:66}px">
    <button class="pill" style="border-radius:14px" aria-label="Back" data-go="${back}">${icon('chevron-left')}</button>
    <b style="font-size:${back==='closet'?17:16}px">${title}</b>
    ${back==='closet'?'<div style="width:44px"></div>':`<button data-go="livia" aria-label="Ask Livia">${icon('sparkles')}</button>`}</div>`;
}
function photos(){
  return `<div class="screen" style="padding-bottom:30px">${statusBar}${sideHeader('Add to Closet','closet')}
    <div class="pad">${tabs(['Photos','Search / URL','Receipts'].map((x,j)=>`<div class="row" style="gap:5px">${icon(['images','search','receipt'][j],16)}${x}</div>`))}
      <div class="scene"><img src="assets/knit.webp" alt="Rust knit top"><img src="assets/blazer.webp" alt="Tan blazer"></div>
      <h2 style="font-size:25px">Choose your photos</h2><p style="font-size:14px">We’ll find the clothing pieces.</p>
      <div class="btn row" style="display:flex;margin-top:17px;height:54px">${icon('upload')}<span style="flex:1;text-align:left">Choose photos</span>${icon('arrow-right')}</div>
      <div class="row" style="justify-content:center;height:66px;color:#6f675f;font-weight:500;font-size:13px">${icon('camera',18)} Use camera or Files ${icon('arrow-right',17)}</div>
      ${offer('photography','photo','IN-HOME PHOTO SESSION','Need photos first?','Hire a professional photographer to capture your clothes at home. You upload the photos later.')}
    </div></div>`;
}
function sheet(info){
  return `<div class="shade"><section class="sheet" role="dialog" aria-labelledby="sheet-title">
    <div class="grip"></div>
    <div class="row spread"><div><div class="ey">${info.label}</div><h2 id="sheet-title" style="font-size:${info.parent==='photos'?27:30}px">${info.title}</h2></div>
    <button class="pill" data-go="${info.parent}" aria-label="Close">${icon('x')}</button></div>
    <p style="font-size:15px;margin:13px 0 25px">${info.intro}</p>
    ${info.steps.map(([glyph,title,body])=>`<div class="row step"><div class="pill">${icon(glyph,22)}</div><div><b>${title}</b><p>${body}</p></div></div>`).join('')}
    <button class="btn" style="margin-top:28px" data-go="${info.key}-request">${saved[info.key]?"View request":services[info.key].action}</button>
  </section></div>`;
}
function livia(){
  return `<div class="screen warm" style="padding-bottom:130px"><div style="position:relative">
    <div class="hero"></div>${statusBar}
    <button class="pill" style="position:absolute;right:16px;top:58px" aria-label="Close Livia" data-go="closet">${icon('x')}</button>
    <div style="position:relative;text-align:center;margin:var(--intro-gap,225px) 0 20px"><h2 style="font-size:42px">Meet Livia</h2><p>Style ideas for your closet and plans.</p></div>
    <div class="pad" style="position:relative">
      <div class="tile">${icon('sun',21,'#a87738')}<div style="flex:1"><small>Styling from</small><div style="font-weight:600;margin:3px 0">Today’s look and weather</div><small>Closet · plans · weather</small></div>${icon('clock-arrow-left')}</div>
      ${offer('discover','stylist','PERSONAL STYLING','Prefer a human touch?','You can hire a StyleIQ personal stylist for one-on-one advice.','Explore stylists')}
      <div class="row" style="margin-top:16px">
        <div class="starter"><img src="assets/coffee.webp" alt=""><div>Style My Day</div></div>
        <div class="starter"><img src="assets/blazer.webp" style="object-fit:contain" alt=""><div>Build From My Closet</div></div>
      </div>
    </div>
  </div></div>
  <div class="row pad composer">${icon('image-plus')}<div style="flex:1;background:#f9f6f3;border:1px solid #e8ded2;border-radius:16px;padding:12px;color:#766c62;line-height:20px">Ask Livia anything about your style…</div>${icon('mic')}<div class="pill dark">${icon('arrow-up')}</div></div>`;
}
const people=[
  {key:'maya', name:'Maya Chen', direction:'Minimal tailoring · Neutral layering',
   bio:'Modern minimal tailoring with warm neutrals, fluid drape, and relaxed everyday proportions.',
   looks:['maya-work','maya-weekend','maya-dinner'], titles:['Soft Workday','Weekend Layers','Dinner Minimal']},
  {key:'noor', name:'Noor Haddad', direction:'Sculptural monochrome · Fluid evening',
   bio:'High-contrast silhouettes, statement drapery, and understated leather accents inspired by modern architecture.',
   looks:['noor-minimal','noor-fluid','noor-dinner'], titles:['Quiet Structure','Gallery Reception','Sculpted Evening']}
];
const follows=new Set();
let group=0, peopleQuery='', peopleScroll=0;
function followButton(id){
  return `<button class="follow" data-follow="${id}" aria-pressed="${follows.has(id)}">${follows.has(id)?'Following':'Follow'}</button>`;
}
function portrait(person){
  return `<img class="portrait ${person.key}" src="assets/${person.key}.webp" alt="">`;
}
function portfolio(person,labels=false){
  return `<div class="looks">${person.looks.map((key,i)=>`<figure><img src="assets/${key}.webp" alt="${person.titles[i]}">${labels?`<figcaption>${person.titles[i]}</figcaption>`:''}</figure>`).join('')}</div>`;
}
function profiles(){
  return people.map((person,id)=>{
    const {key,name,direction}=person;
    if(group===2 || (group===1 && !follows.has(id)) || !name.toLowerCase().includes(peopleQuery.trim().toLowerCase())) return '';
    return `<div class="person"><div class="row">
      <button class="identity row" data-go="${key}">${portrait(person)}<span><b>${name}</b><small>Personal stylist</small></span></button>
      ${followButton(id)}</div>
      <button class="portfolio" data-go="${key}">${portfolio(person)}
      <span class="row spread"><small>${direction}</small><strong>View profile ${icon('chevron-right',15)}</strong></span></button></div>`;
  }).join('') || '<p style="padding:24px 0;text-align:center">No people to show.</p>';
}
function discover(){
  return `<div class="screen warm with-nav">${statusBar}${sideHeader('Discover','livia')}
    <div class="pad">${tabs(['Looks','People','Items'],1)}
      <label class="tile" style="margin:16px 0;border-radius:14px;color:#8f867e">${icon('search',18)}
        <input type="search" id="people" style="width:100%;height:18px;color:#211d19" placeholder="Search People" aria-label="Search People"></label>
      ${tabs(['Suggested','Following','Followers'],group,'group')}
      <div id="results">${profiles()}</div>
    </div></div>${nav('More')}`;
}
function profile(person,id){
  const first=person.name.split(' ')[0];
  return `<div class="screen warm service">${statusBar}${sideHeader('Stylist profile','discover')}
    <div class="pad"><div class="profile">
      ${portrait(person)}<div class="ey">STYLEIQ PERSONAL STYLIST</div>
      <h2>${person.name}</h2><p>${person.direction}</p>
      <div class="row"><button class="btn" data-go="${person.key}-request">${saved[person.key]?'View request':'Hire '+first}</button>${followButton(id)}</div>
    </div>
    <h3>About ${first}</h3><p>${person.bio}</p>
    <h3>Featured looks</h3>${portfolio(person,true)}
    <p class="footnote">Demo profile · Availability and fees are confirmed after a request.</p></div></div>`;
}

const piecesQuestion=['How many pieces?', ['1–10','11–25','26–50','51+','Not sure yet']];
const services={
  concierge:{name:'Closet Concierge', home:'closet', action:'Request a $50 visit', glyph:'shirt',
    summary:'In-home photography and Closet upload', price:'$50',
    next:'The StyleIQ team would follow up to arrange your visit and confirm the address.'},
  photography:{name:'In-home photo session', home:'photos', action:'Request a photographer', glyph:'camera',
    summary:'Professional photos at home. You upload them.', price:'Quote requested',
    next:'A photographer would share a quote and available times before you decide.'}
};
for(const person of people){
  services[person.key]={name:person.name, home:person.key, person,
    summary:'One-on-one personal styling', price:'Quote requested',
    next:`${person.name} would reply with availability and a fee before you agree to a session.`};
}
const visitQuestions=[piecesQuestion,['Preferred days',['Weekdays','Weekends','Flexible']],['Preferred time',['Morning','Afternoon','Evening','Flexible']]];
const stylingQuestions=[
  ['What would you like help with?',['Everyday outfits','Workwear','An event','Closet refresh']],
  ['What should we work with?',['My Closet','New pieces','A mix of both']],
  ['When do you need advice?',['This week','Next week','Flexible']]
];
const questions=key=>services[key].person?stylingQuestions:visitQuestions;
const drafts={}, saved={};
const storageKey='styleiq-personal-services-v1';
// Only store preset option indices in this tab. Never send a request or collect contact details.
function complete(key,values){
  return Array.isArray(values) && values.length===questions(key).length &&
    questions(key).every(([,choices],i)=>Number.isInteger(values[i]) && choices[values[i]]!==undefined);
}
try{
  const data=JSON.parse(sessionStorage.getItem(storageKey)||'{}');
  for(const key of Object.keys(services)) if(complete(key,data[key])) saved[key]=data[key];
}catch{ /* Local file storage may be unavailable. Keep this preview in memory. */ }
function persist(){
  try{ sessionStorage.setItem(storageKey,JSON.stringify(saved)); }catch{}
}
function summary(key){
  const s=services[key];
  return `<div class="service-card row">${s.person?portrait(s.person):`<span class="pill">${icon(s.glyph)}</span>`}
    <div><b>${s.name}</b><p>${s.summary}</p></div></div>`;
}
function requestView(key,stage){
  const service=services[key], route=key+'-request';
  const pending=!!saved[key];
  const values=drafts[key]??=saved[key]?.slice()||[];
  // A direct link or reload must never bypass the review step.
  if((stage==='review' && !complete(key,values)) || (stage==='cancel' && !pending)){
    stage='edit';
    history.replaceState(null,'','#'+route+'/edit');
  }
  const review=stage==='review';
  const status=pending && !review && stage!=='edit';
  const cancel=status && stage==='cancel';
  const back=cancel?route:review?route+'/edit':status?service.home:pending?route:key;
  const title=cancel?'Cancel this request?':status?'Request saved':review?'Review your request':service.person?'Your styling brief':'Plan your visit';
  const caption=status?'AWAITING REPLY':review?'STEP 2 OF 2':'STEP 1 OF 2';
  const fields=questions(key).map(([label,options],i)=>{
    if(status||review) return `<div><dt>${label}</dt><dd>${options[(status?saved[key]:values)[i]]}</dd></div>`;
    return `<fieldset><legend>${label}</legend>${options.map((text,j)=>
      `<label><input type="radio" name="q${i}" value="${j}" ${values[i]===j?'checked':''} required><span>${text}</span></label>`).join('')}</fieldset>`;
  }).join('');
  const intro=cancel?'This will remove the saved request from this preview.':status?service.next:
    review?'Check your preferences. This is a request, not a confirmed booking.':
    service.person?'Tell '+service.name.split(' ')[0]+' what you have in mind.':'Choose your preferences. The exact time and address can be agreed later.';
  const action=cancel?'Cancel request':status?(service.person?'Back to profile':service.home==='photos'?'Back to Add to Closet':'Back to Closet'):
    review?(pending?'Save changes':'Submit request'):'Review request';
  return `<div class="screen warm service">${statusBar}
    <div class="row spread pad task-head"><button class="pill" data-go="${back}" aria-label="Back">${icon('chevron-left')}</button>
    <b>${service.person?'Personal styling':'Home visit'}</b><button class="pill" data-go="${service.home}" aria-label="Close">${icon('x')}</button></div>
    <div class="pad request">
      <div class="ey">${cancel?'MANAGE REQUEST':caption}</div><h2>${title}</h2><p>${intro}</p>
      ${summary(key)}
      <form id="preferences" data-action="${cancel?'cancel':status?'view':review?'save':'review'}">
      ${review||status?`<dl>${fields}<div><dt>Service fee</dt><dd>${service.price}</dd></div><div><dt>Reply via</dt><dd>StyleIQ</dd></div></dl>`:fields}
      <p id="error" role="alert"></p>
      <p class="footnote">${status?'Preview only · No message was sent or appointment booked.':review?'Preview only · Nothing will be sent or charged.':'Replies via StyleIQ · No payment required to request.'}</p>
      <button class="btn ${cancel?'danger':''}" ${status&&!cancel?`type="button" data-go="${service.home}"`:'type="submit"'}>${action}</button>
      </form>
      ${cancel?`<button class="minor" data-go="${route}">Keep request</button>`:
        status?`<div class="row"><button class="minor" data-go="${route}/edit">Edit request</button><button class="minor" data-go="${route}/cancel">Cancel request</button></div>`:
        review?`<button class="minor" data-go="${route}/edit">Edit details</button>`:
        pending?`<button class="minor" data-discard>Discard changes</button>`:''}
    </div></div>`;
}
const views={closet,photos,livia,discover};
const requests={};
for(const [id,person] of people.entries()){
  views[person.key]=()=>profile(person,id);
  pages.push([person.key,person.name,'Personal styling',person.direction,'Select Hire to request a session. Following a stylist is optional.']);
}
for(const [key,service] of Object.entries(services)){
  const route=key+'-request';
  requests[route]=key;
  views[route]=stage=>requestView(key,stage);
  const idx=pages.findIndex(([id])=>id===key);
  pages.splice(idx+1,0,[route,service.person?'Hire '+service.name.split(' ')[0]:'Request a visit',pages[idx][2],
    service.summary+'.','Choose preferences, review and submit. Reopen a saved request to edit or cancel it. This preview never contacts anyone.']);
}
let current=-1;
const jump=$('#jump');
const find=$('#find');
const number=i=>String(i+1).padStart(2,'0');
jump.innerHTML=pages.map(([route,title],i)=>`<option value="${route}">${number(i)} · ${title}</option>`).join('');
function renderIndex(){
  const query=find.value.toLowerCase().trim();
  let previous='';
  $('#index').innerHTML=pages.map(([route,title,section],i)=>{
    if(![title,route,section,number(i)].join(' ').toLowerCase().includes(query)) return '';
    const heading=section===previous?'':`<h3>${section}</h3>`;
    previous=section;
    return heading+`<button data-go="${route}" ${i===current?'aria-current="page"':''}><small>${number(i)}</small>${title}</button>`;
  }).join('') || '<p>No screens found.</p>';
}
function fit(){
  const mobile=matchMedia('(max-width:700px)').matches;
  const width=mobile?402:422;
  const height=mobile?$('main').clientHeight-$('.compact').offsetHeight:894;
  const scale=mobile?Math.min(innerWidth/width,1.1):Math.min(1,($('main').clientHeight-42)/height);
  const displayHeight=mobile?height:height*scale;
  phone.classList.toggle("short",mobile && height/scale<815);
  phone.classList.toggle("tiny",mobile && height/scale<735);
  $('#frame').style.cssText=`width:${width*scale}px;height:${displayHeight}px`;
  phone.style.cssText=`height:${displayHeight/scale}px;transform:scale(${scale})`;
}
function render(){
  const previous=pages[current]?.[0];
  const [name,stage]=location.hash.slice(1).split('/');
  current=Math.max(0,pages.findIndex(([route])=>route===name));
  const [route,title,section,description,hint]=pages[current];
  const info=Object.hasOwn(details,route)?details[route]:null;
  const base=info?.parent || route;
  // Keep the scroll position of the underlying screen while a sheet is open.
  const retained=phone.dataset.base===base && !requests[route];
  if(previous==='discover' && !retained && phone.dataset.base) peopleScroll=$('.screen').scrollTop;
  if(!retained){
    phone.innerHTML=views[base](stage)+'<div class="home"></div>';
    phone.dataset.base=base;
    if(base==='discover'){
      $('#people').value=peopleQuery;
      $('.screen').scrollTop=peopleScroll;
    }
  }
  phone.querySelector('.shade')?.remove();
  for(const child of phone.children) child.inert=!!info;
  if(info){
    phone.insertAdjacentHTML('beforeend',sheet(info));
    $('.sheet button').focus({preventScroll:true});
  } else if(retained && previous){
    phone.querySelector(`[data-go="${previous}"]`)?.focus({preventScroll:true});
  } else phone.focus({preventScroll:true});
  jump.value=route;
  $('#count').textContent=`${current+1} / ${pages.length}`;
  $('#bar').style.width=(current+1)*100/pages.length+'%';
  $('#description').innerHTML=`<div class="ey">${section.toUpperCase()}</div><h2>${title}</h2><p>${description}</p><div class="hint">${hint}</div>`;
  document.title='StyleIQ — '+title;
  renderIndex();
  $('#index [aria-current]')?.scrollIntoView({block:'nearest'});
  fit();
}
function go(route){
  if(route===location.hash.slice(1)) return;
  if(route==='discover' && pages[current][0]==='livia'){
    group=peopleScroll=0;
    peopleQuery='';
  }
  if(route===details[pages[current][0]]?.parent && history.state?.from===route){
    history.back();
    return;
  }
  history.pushState({from:pages[current][0]},'', '#'+route);
  render();
}
function move(n){go(pages[(current+n+pages.length)%pages.length][0])}
function updateResults(){
  peopleQuery=$('#people').value;
  $('#results').innerHTML=profiles();
}
function activeKey(){return requests[pages[current][0]]}
document.addEventListener('invalid',e=>{
  if(e.target.form?.id!=='preferences') return;
  e.preventDefault();
  const first=$('#preferences fieldset:has(:invalid)');
  $('#error').textContent='Choose an option for each question to continue.';
  first?.scrollIntoView({block:'nearest'});
  first?.querySelector('input').focus({preventScroll:true});
},true);
document.addEventListener('change',e=>{
  if(e.target.form?.id!=='preferences') return;
  const key=activeKey();
  drafts[key][Number(e.target.name.slice(1))]=Number(e.target.value);
  if(complete(key,drafts[key])) $('#error').textContent='';
});
document.addEventListener('submit',e=>{
  if(e.target.id!=='preferences') return;
  e.preventDefault();
  const key=activeKey(), route=key+'-request';
  const action=e.target.dataset.action;
  if(action==='cancel' && saved[key]){
    delete saved[key];
    delete drafts[key];
    persist();
    go(services[key].home);
    return;
  }
  if(!complete(key,drafts[key])) return;
  if(action==='review') return go(route+'/review');
  if(action!=='save') return;
  saved[key]=drafts[key].slice();
  persist();
  history.replaceState(null,'','#'+route);
  render();
});
document.addEventListener('click',event=>{
  const button=event.target.closest('button');
  if(event.target.matches('.shade')) return go(details[pages[current][0]].parent);
  if(!button) return;
  const data=button.dataset;
  if('discard' in data){
    delete drafts[activeKey()];
    return go(pages[current][0]);
  }
  if('restart' in data){
    follows.clear();
    for(const key of Object.keys(services)){delete saved[key];delete drafts[key]}
    persist();
    category=group=peopleScroll=0;
    find.value=peopleQuery='';
    phone.dataset.base='';
    return location.hash==='#closet'?render():go('closet');
  }
  if(data.go) return go(data.go);
  if(data.move) return move(Number(data.move));
  if('follow' in data){
    const id=Number(data.follow);
    if(follows.has(id)) follows.delete(id); else follows.add(id);
    if($('#results')) updateResults();
    else button.outerHTML=followButton(id);
    $(`[data-follow="${id}"]`)?.focus({preventScroll:true});
  }
  if('category' in data || 'group' in data){
    for(const tab of button.parentElement.children){
      tab.classList.toggle('on',tab===button);
      tab.setAttribute('aria-pressed',String(tab===button));
    }
    if('category' in data){
      category=Number(data.category);
      $('.grid').innerHTML=grid();
    } else {
      group=Number(data.group);
      updateResults();
    }
  }
});
document.addEventListener('input',e=>{
  if(e.target===find) renderIndex();
  if(e.target.id==='people') updateResults();
});
jump.onchange=()=>go(jump.value);
document.addEventListener('keydown',e=>{
  if((e.target.matches('input, select') && e.key!=='Escape')||e.altKey||e.ctrlKey||e.metaKey) return;
  if(e.key==='ArrowRight') move(1);
  if(e.key==='ArrowLeft') move(-1);
  if(e.key==='Escape' && !e.target.matches('input[type=search]')) go(details[pages[current][0]]?.parent || phone.querySelector('[aria-label="Back"]')?.dataset.go || 'closet');
});
window.addEventListener('resize',fit);
window.addEventListener('hashchange',render);
render();
