{
const $=s=>document.querySelector(s),all=s=>document.querySelectorAll(s),aud=n=>'$'+Math.round(n).toLocaleString('en-AU');
const PREVIEW=!!$('[data-view]'); // the claude.ai preview can't send forms; the hosted site can
// Menu
const mb=$('#mb'),menu=$('#menu'),top_=$('.top');
function head(){const h=[...all('.hero')].some(e=>e.offsetParent!==null);top_.classList.toggle('clear',h&&scrollY<60&&!menu.classList.contains('on'));top_.classList.toggle('menu',menu.classList.contains('on'))}
addEventListener('scroll',head,{passive:true});
function setMenu(v){menu.classList.toggle('on',v);menu.inert=!v;mb.setAttribute('aria-expanded',v);document.body.style.overflow=v?'hidden':'';head()}
mb.onclick=()=>setMenu(!menu.classList.contains('on'));addEventListener('keydown',e=>{if(e.key=='Escape')setMenu(false)});menu.onclick=e=>{if(e.target.closest('a'))setMenu(false)};
if(PREVIEW){const route=()=>{let v=location.hash.slice(1)||'home';if(![...all('[data-view]')].some(e=>e.dataset.view==v))v='home';all('[data-view]').forEach(e=>e.hidden=e.dataset.view!=v);setMenu(false);scrollTo(0,0);head()};addEventListener('hashchange',route);route()}
head();
// Slider
const tr=$('.track');if(tr){const n=tr.children.length,go=d=>tr.scrollTo({left:(Math.round(tr.scrollLeft/tr.clientWidth)+d+n)%n*tr.clientWidth,behavior:'smooth'});all('.arr').forEach(b=>b.onclick=()=>go(b.classList.contains('b')?-1:1));tr.onkeydown=e=>{if(/^Arrow(Left|Right)$/.test(e.key)){e.preventDefault();go(e.key=='ArrowLeft'?-1:1)}}}
// Queensland transfer duty, checked against Queensland Revenue Office 27 Dec 2026
const per=(p,o)=>Math.ceil((p-o)/100),
std=p=>p<=5e3?0:p<=75e3?per(p,5e3)*1.5:p<=54e4?1050+per(p,75e3)*3.5:p<=1e6?17325+per(p,54e4)*4.5:38025+per(p,1e6)*5.75,
home=p=>p<=35e4?per(p,0):p<=54e4?3500+per(p,35e4)*3.5:p<=1e6?10150+per(p,54e4)*4.5:30850+per(p,1e6)*5.75,
est1=p=>Math.max(0,home(p)-(p<71e4?17350:p<8e5?17350-1735*(Math.floor((p-71e4)/1e4)+1):0));
if($('#price')){const calc=()=>{const p=+$('#price').value,w=$('input[name=who]:checked').value,f=w=='first',gr=f&&p<75e4?3e4:0,e=f?est1(p):w=='next'?home(p):std(p),n=f?0:e;
 $('#priceOut').textContent=aud(p);$('#save').textContent=aud(f?e-n+gr:n);
 $('#why').textContent=f?(gr?'potential saving on a new home, for buyers eligible for the grant and the duty concession.':'potential duty saving on a new home, for eligible buyers. The $30,000 grant applies only under $750,000.'):'estimated stamp duty for a new or established home. New home concessions apply to first home buyers only.';
 $('#rows').innerHTML=[['Stamp duty, new',n],['Stamp duty, established',e],...(f?[['Grant, new',gr]]:[]),['10% deposit',p/10]].map(r=>`<div class="rw"><span>${r[0]}</span><b>${aud(r[1])}</b></div>`).join('')};
 all('#price,input[name=who]').forEach(e=>e.addEventListener('input',calc));calc()}
// Marketplace filters
if($('#m-area')){const f=()=>{let n=0;all('.pc').forEach(c=>{const d=c.dataset,mx=+$('#m-max').value,ok=(!$('#m-area').value||d.area==$('#m-area').value)&&(!$('#m-type').value||d.type==$('#m-type').value)&&(!mx||(mx==750000?+d.from<mx:+d.from<=mx))&&(!$('#m-firb').checked||d.firb=='1');c.hidden=!ok;n+=ok});$('#m-n').textContent=n?n+(n==1?' project':' projects'):'No projects match. Try a wider search.'};all('#m-area,#m-type,#m-max,#m-firb').forEach(e=>e.addEventListener('input',f));f()}
// Investment calculator
function invest(o){const loan=o.price*(1-o.dep/100),duty=std(o.price),buy=3000,cash=o.price-loan+duty+buy,rent=o.rent*(52-o.vac),mg=rent*o.mg/100,int=loan*o.rate/100,net=rent-mg-o.bc-o.oth-int,taxable=net-o.depn,tax=taxable>0?-taxable*o.tax/100:o.isNew?-taxable*o.tax/100:0,after=net+tax;
 const sc=[-2,0,3,5].map(g=>{const sale=o.price*Math.pow(1+g/100,o.years),profit=sale*.975-loan-cash+after*o.years,put=cash+Math.max(0,-after)*o.years;return{g,sale,profit,roi:profit/put*100}});
 const need=(o.price-loan+duty+buy-after*o.years+loan)/.975,be=(Math.pow(need/o.price,1/o.years)-1)*100;
 return{loan,duty,cash,rent,mg,int,net,tax,after,gross:o.rent*52/o.price*100,nety:(rent-mg-o.bc-o.oth)/o.price*100,sc,be}}
if($('#roi')){const V=i=>{const e=$('#r-'+i),n=parseFloat(e.value);return Math.min(+e.max||1e9,Math.max(+e.min||0,isNaN(n)?0:n))},sg=n=>(n<0?'-':'')+aud(Math.abs(n));
 const f=()=>{if(!(parseFloat($('#r-price').value)>=5e4)){$('#r-wk').textContent='';$('#r-wkt').textContent='Enter a purchase price of $50,000 or more to see your figures.';['rows','sc','be'].forEach(k=>$('#r-'+k).innerHTML='');return}const o={};['price','dep','rate','years','rent','vac','bc','oth','mg','depn'].forEach(k=>o[k]=V(k));o.price=Math.max(5e4,o.price);o.years=Math.max(1,Math.round(o.years));o.tax=+$('#r-tax').value;o.isNew=$('#r-n1').checked;const r=invest(o),w=r.after/52;
  $('#r-wk').textContent=aud(Math.abs(w));$('#r-wkt').textContent=w<0?'a week from your own pocket, after tax':'a week left over, after tax';
  $('#r-rows').innerHTML=[['Cash needed to buy',aud(r.cash)],['Stamp duty, included above',aud(r.duty)],['Rent received a year',aud(r.rent)],['Loan interest a year',aud(r.int)],['Other costs a year',aud(r.mg+o.bc+o.oth)],['Before tax, a year',sg(r.net)],[r.tax<0?'Tax to pay a year':'Tax saved a year',aud(Math.abs(r.tax))],['Gross rental yield',r.gross.toFixed(1)+'%'],['Yield after running costs',r.nety.toFixed(1)+'%']].map(x=>`<div class="rw"><span>${x[0]}</span><b>${x[1]}</b></div>`).join('');
  $('#r-h').textContent='Your possible return after '+o.years+(o.years==1?' year':' years');
  $('#r-sc').innerHTML=r.sc.map(x=>`<tr><th scope="row">${x.g<0?'Fall 2% a year':x.g?'Rise '+x.g+'% a year':'Do not change'}</th><td>${aud(x.sale)}</td><td>${sg(x.profit)}</td><td>${Math.round(x.roi)}%</td></tr>`).join('');
  $('#r-be').innerHTML=r.be>0?'<b>To break even, prices would need to rise about '+r.be.toFixed(1)+'% every year.</b>':'<b>On these figures you would break even without any price growth.</b>'};
 all('#roi input,#roi select').forEach(e=>e.addEventListener('input',f));f()}
// Overseas buyer charges: 8% extra duty (QRO) and 2026-27 ATO application fee for new homes
const firb=p=>p<75e3?4600:p<=1e6?15600:p<=2e6?31300:p<=3e6?62600:p<=4e6?93900:125200;
if($('#op')){const f=()=>{const p=+$('#op').value,a=std(p),b=p*.08,c=firb(p);$('#opOut').textContent=aud(p);$('#opTot').textContent=aud(a+b+c);$('#opRows').innerHTML=[['Stamp duty',a],['Extra foreign buyer duty, 8%',b],['ATO application fee',c]].map(r=>`<div class="rw"><span>${r[0]}</span><b>${aud(r[1])}</b></div>`).join('')};$('#op').addEventListener('input',f);f()}
// Forms
function problem(box){const x=[...box.querySelectorAll('input,select,textarea')].find(x=>!x.checkValidity());if(!x)return'';x.focus();if(x.type=='checkbox')return'Please tick the box to give permission.';if(x.minLength>0&&x.value)return'Please add a little more detail.';const l=x.labels[0].firstChild.textContent.trim();return x.type=='tel'&&x.value?'Please enter a full mobile number, such as 0412 345 678. For overseas numbers, start with + and the country code.':x.type=='email'&&x.value?'Please enter a valid email address.':x.type=='number'&&x.value?l+': please enter a whole dollar amount between '+aud(x.min)+' and '+aud(x.max)+'.':'Please complete: '+l}
async function send(f){const d=new FormData(f);if(d.get('website'))return true;d.delete('website');if(PREVIEW)return true;
 try{const r=await fetch('/',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(d).toString()});return r.ok}catch{return false}}
all('form.simple').forEach(f=>f.addEventListener('submit',async e=>{e.preventDefault();const m=f.querySelector('.msg'),b=f.querySelector('button'),p=problem(f);if(p){m.textContent=p;return}b.disabled=true;m.textContent='Sending…';const ok=await send(f);b.disabled=false;
 m.textContent=!ok?'Your details could not be sent. Please try again shortly.':PREVIEW?'Preview only: nothing was sent.':'Thank you. We will be in touch shortly.';if(ok)f.reset()}));
// Details carry between the guide and the plan for this visit, so nobody types them twice
const keep=(k,v)=>{try{sessionStorage.setItem(k,v)}catch{}},got=k=>{try{return sessionStorage.getItem(k)||''}catch{return''}};
const fill=()=>{for(const[k,ids]of[['area',['g-area','f-area']],['name',['g-name','f-name']],['email',['g-email','f-email']],['mob',['g-mob','f-mob']]]){const v=got(k);if(v)ids.forEach(i=>{const e=document.getElementById(i);if(e)e.value=v})}
 const by=got('buying');if(by)all('input[name=Buying]').forEach(e=>e.checked=e.value==by);if(got('news'))all('#f-news').forEach(e=>e.checked=true)};
all('[data-area]').forEach(e=>e.addEventListener('click',()=>{keep('area',e.dataset.area);fill()}));fill();
// Quick guide sign-up. MAILERLITE is the form address that triggers the automatic email.
const qf=$('#quick');if(qf)qf.addEventListener('submit',async e=>{e.preventDefault();const m=qf.querySelector('.msg'),b=qf.querySelector('button'),p=problem(qf);if(p){m.textContent=p;return}
 const d=Object.fromEntries(new FormData(qf));b.disabled=true;m.textContent='One moment…';const ok=await send(qf);b.disabled=false;if(!ok){m.textContent='Your details could not be sent. Please try again shortly.';return}
 let mailed=false;if(!PREVIEW&&window.MAILERLITE&&!d.website){try{await fetch(window.MAILERLITE,{method:'POST',mode:'no-cors',body:new URLSearchParams({'fields[email]':d.email,'fields[name]':d['First name'],'fields[buying]':d.Buying,'fields[area]':d.Area,'fields[new_releases]':d['Send new releases']||'No','ml-submit':'1','anticsrf':'true'})});mailed=true}catch{}}
 keep('name',d['First name']);keep('email',d.email);keep('mob',d.Mobile||'');keep('area',d.Area);keep('buying',d.Buying);keep('news',d['Send new releases']||'');fill();
 $('#gHi').textContent='Thank you, '+d['First name'];$('#gMsg').textContent=PREVIEW?'Preview only: nothing was sent. On the live site the guide opens here.':mailed?'Your guide is ready. We are also sending a copy to '+d.email+'.':'Your guide is ready.';$('#gLink').hidden=PREVIEW;$('#gForm').hidden=true;$('#gDone').hidden=false;m.textContent='';$('#gHi').focus({preventScroll:true});scrollTo(0,0)});
// Buyer plan
const pf=$('#plan');if(pf){const st=[...pf.querySelectorAll('fieldset[data-step]')],m=pf.querySelector('.msg'),bk=$('#back'),nx=$('#next');let i=0;pf.noValidate=true;$('.prog').hidden=false;
 const show=()=>{st.forEach((s,k)=>s.hidden=k!=i);bk.hidden=!i;nx.textContent=i==st.length-1?'View my plan':'Next';$('.prog i').style.width=(i+1)/st.length*100+'%';m.textContent=''};show();
 bk.onclick=()=>{i--;show();pf.scrollIntoView({block:'start'})};
 pf.addEventListener('submit',async e=>{e.preventDefault();const p=problem(st[i]);if(p){m.textContent=p;return}if(i<st.length-1){i++;show();pf.scrollIntoView({block:'start'});st[i].querySelector('input,select').focus({preventScroll:true});return}
  nx.disabled=true;m.textContent='Preparing your plan…';const ok=await send(pf);nx.disabled=false;if(!ok){m.textContent='Your details could not be sent. Please try again shortly.';return}
  build(Object.fromEntries(new FormData(pf)));m.textContent='';$('#planForm').hidden=true;$('#planOut').hidden=false;scrollTo(0,0)});
 $('#again').onclick=()=>{i=0;show();$('#planForm').hidden=false;$('#planOut').hidden=true;scrollTo(0,0)};
 $('#print').hidden=PREVIEW;$('#print').onclick=()=>print();
 $('#copy').onclick=async e=>{try{await navigator.clipboard.writeText($('#planBody').innerText);e.target.textContent='Copied'}catch{e.target.textContent='Select the text to copy it'}}}
function build(d){const p=+d['Top price'],s=+d['Savings'],ent=/Company/.test(d['Buying with']||''),first=d['Buying']=='First home'&&!ent,inv=d['Buying']=='Investment'||ent,nz=d['Residency']=='New Zealand citizen',os=/visa|overseas/.test(d['Residency']),res=!nz&&!os,ap=d['Home type']=='Apartment',hl=d['Home type']=='House and land',cash=d['Loan']=='Paying cash',soon=/3 months/.test(d['When']);
 const duty=os?std(p)+p*.08:first?0:inv?std(p):home(p),grant=first&&res&&p<75e4,dep=p*.1,loan=Math.max(0,p+duty-s),lvr=loan/p*100,can=[],watch=[],next=[];
 if(nz)watch.push('Duty rates, grants and approval rules depend on your visa status, so duty has not been estimated. Consult a Queensland solicitor before paying a deposit.');
 else if(os){can.push('<b>New and off the plan homes.</b> These are open to foreign buyers, subject to approval.');can.push('<b>Developer certificates.</b> Ask each developer whether their exemption certificate covers the property, as you may not need to apply individually.');watch.push('Your duty estimate includes the 8% additional foreign acquirer duty, about '+aud(p*.08)+'. First home grants and duty concessions are not available.');watch.push('If an individual application is required, the ATO fee is '+(p<=5e6?aud(firb(p)):'based on price')+'. The contract should be conditional on approval.')}
 else if(first){(grant?can:watch).push(grant?'<b>First Home Owner Grant: $30,000.</b> Your maximum price is within the $750,000 limit. Contract variations count towards that limit, leaving a margin of '+aud(75e4-p)+'.':'<b>First Home Owner Grant not available at this price.</b> The grant applies to new homes valued under $750,000.');
  can.push('<b>New home duty concession: $0 stamp duty.</b> Duty on an established home at the same price would be about '+aud(est1(p))+'.');
  const min=d['Single parent']?.02:.05;if(!cash&&s<p*min)watch.push('The 5% Deposit Scheme requires at least '+aud(p*min)+' at this price, which is '+aud(p*min-s)+' more than your savings, before costs.');
  if(!cash){if(s>=p*min&&p<=1e6)can.push(d['Single parent']?'<b>5% Deposit Scheme, from 2% deposit.</b> For eligible single parents and guardians.':'<b>5% Deposit Scheme.</b> Purchase with a 5% deposit and no lenders mortgage insurance.');
   watch.push(p>1e6?'Your maximum price exceeds the $1,000,000 cap for the 5% Deposit Scheme.':'Your maximum price is within the $1,000,000 cap for the 5% Deposit Scheme in Brisbane and on the Gold Coast.')}}
 else can.push(inv?'Grants and duty concessions apply to owner-occupiers only. Allow for full duty of about <b>'+aud(duty)+'</b>.':'The home concession rate applies if you will live in the property. Estimated duty is <b>'+aud(duty)+'</b> instead of '+aud(std(p))+'.');
 if(ent)watch.push('First home and owner-occupier benefits are generally not available to companies, trusts or super funds, so this estimate uses full duty. Obtain tax and legal advice on the ownership structure.');
 if(s<dep)watch.push('A 10% deposit is '+aud(dep)+', which is '+aud(dep-s)+' more than your savings. Some sellers accept a 5% deposit or a deposit bond.');
 else if(!nz&&s<dep+duty)watch.push('Your savings cover a 10% deposit but not the additional stamp duty. The shortfall is '+aud(dep+duty-s)+'.');
 if(!cash&&!nz&&lvr>80)watch.push('Your loan would be about '+Math.round(lvr)+'% of the price. Lenders usually require mortgage insurance above 80% unless a government scheme applies.'+(lvr>95?' Most lenders do not lend above 95%.':''));
 if(!cash)watch.push('A valuation 5% below the contract price at settlement would represent a '+aud(p*.05)+' difference. Consider holding funds in reserve.');
 if(d['Selling first']=='Yes')watch.push('Completion dates can change. Allow for a gap between the sale of your current property and settlement.');
 if(!cash)next.push({'Not started':'Speak with a lender or mortgage broker to confirm your borrowing capacity and which schemes apply to off the plan purchases.','Talking to a lender':'Ask your lender to confirm in writing which schemes they accept for off the plan purchases and any construction timing rules.','Pre-approved':'Check when your pre-approval expires. A new approval is likely to be required before settlement.'}[d['Loan']]);
 next.push('Appoint a solicitor before selecting a property, as time to review a contract may be limited.');
 next.push(ap?'For each apartment, request the body corporate levy estimate and any management or letting agreements.':hl?'House and land packages often involve two contracts. Have your solicitor review the land and building contracts together.':'For each property, request the plans, the inclusions list and the sunset date in writing.');
 if(inv)next.push('Use the <a href="'+(PREVIEW?'#investment-calculator':'/investment-calculator/')+'">investment calculator</a> to see your weekly cost and possible return.');
 next.push('Search the builder on the QBCC licence register and visit a project completed at least three years ago.');next.push(soon?'Given your timeframe, focus on projects already under construction and request the expected settlement date in writing.':'Compare each property with recent resales nearby to understand the premium for a new home.');
 const li=a=>a.map(x=>`<li>${x}</li>`).join(''),rw=(a,b)=>`<div class="rw"><span>${a}</span><b>${b}</b></div>`,esc=t=>t.replace(/[&<>"']/g,c=>`&#${c.charCodeAt()};`);
 $('#planBody').innerHTML=(PREVIEW?'<p><b>Preview only: your details were not sent anywhere.</b></p>':'')+`<h1>${esc(d['First name'])}, your buyer plan</h1><p style="margin-top:14px">Based on a maximum price of ${aud(p)} and ${aud(s)} in savings.</p><h2>Estimated costs</h2>`+rw('10% deposit',aud(dep))+rw('Stamp duty',nz?'Seek advice':aud(duty))+(grant&&res?rw('Grant towards the purchase','$30,000'):'')+(cash||nz?'':rw('Loan needed, before any grant','about '+aud(loan)))+`<p class="sm" style="margin-top:12px">Excludes legal, loan and moving costs.</p>`+(can.length?`<h2>Support and options available</h2><ul>${li(can)}</ul>`:'')+(watch.length?`<h2>Points to consider</h2><ul>${li(watch)}</ul>`:'')+`<h2>Recommended next steps</h2><ol>${li(next)}</ol><p class="sm" style="margin-top:28px">This estimate is based on the information you provided and Queensland rules checked on 27 December 2026. It is not financial or legal advice. Eligibility criteria apply to each program.</p>`}
}

document.addEventListener('click',async e=>{const b=e.target.closest('[data-share]');if(!b)return;const u=location.href,t=b.closest('article').querySelector('h1').textContent;try{if(navigator.share)await navigator.share({title:t,url:u});else{await navigator.clipboard.writeText(u);b.textContent='Link copied'}}catch(x){if(x.name!=='AbortError')b.textContent='Copy the link from your browser'}});
