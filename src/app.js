/* ===== lifecycle street ===== */
const H8=(own,ppl,cond=0,o={})=>({t:'house',own,ppl,cond,units:1,hid:0,...o});
const AP=(units,ppl,cond=0)=>({t:'apt',own:false,ppl,cond,units});
const SHOP={t:'shop',own:false,ppl:0,cond:0,units:0};
const VAC={t:'vac',own:false,ppl:0,cond:2,units:0};
const LIFE=[
 {y:'1960s',n:'A stable block',inc:118,p:['<b>Eight houses, eight families.</b> Each is owned by the people who live in it. Incomes here match the rest of the city.']},
 {y:'1970s',n:'Incomes shift',inc:98,p:['<b>The people change first.</b> As the houses age, newer suburbs pull away higher-income buyers. Some homes pass to lower-income families and investors.','<span class="m">Same houses, same lots. Income relative to the city slips, and a few homes turn into rentals.</span>']},
 {y:'1980s',n:'Renting spreads',inc:82,p:['<b>More households rent.</b> Owners become landlords or sell to them. Relatives and roommates double up to afford rent. Upkeep slips where rents are low.']},
 {y:'1990s',n:'Pressure builds',inc:null,p:['<b>Demand for housing does not go away.</b> More people want to live here than the eight houses hold. What happens next depends on whether the rules let buildings change.']},
 {y:'Today',n:'Where it ends up',inc:null,p:['<b>The rules decide the ending.</b>']}
];
const IN={allow:[118,98,82,76,88],block:[118,98,82,70,58]};
const END={allow:'<b>Buildings catch up with demand.</b> Old houses are divided, apartments and a corner shop are added, repairs get paid for. Fewer people crowd into each home, and the block has more homes than it started with.',block:'<b>Nothing can be added, so the buildings wear out.</b> Rooms fill, repairs go unpaid because rents cannot support them, and houses empty out. This is the hypothesis the real data below tests.'};
const PRS={allow:'<b>Demand does not go away.</b> Here the rules allow houses to be divided and apartments built, so owners start to convert.',block:'<b>Demand does not go away.</b> Here the rules allow only one home per lot. People crowd into the same houses and some add unofficial units.'};
function lots(s,m){
 if(s==0)return Array(8).fill(0).map(()=>H8(true,4));
 if(s==1)return [H8(true,4),H8(false,3),H8(true,2),H8(true,4),H8(false,3),H8(true,2),H8(true,4),H8(false,3)];
 if(s==2)return [H8(true,4),H8(false,5,1),H8(true,2),H8(false,5,1),H8(false,5,1),H8(false,4),H8(false,5,1),H8(true,3)];
 if(s==3)return m=='allow'?[H8(true,3),H8(false,7,1,{units:3}),H8(true,2),H8(false,8,1,{units:3}),AP(12,22),H8(false,4,1),H8(false,5,1),H8(true,3)]
                          :[H8(true,3),H8(false,7,1,{hid:2}),H8(true,2),H8(false,8,1,{hid:2}),H8(false,7,1,{hid:1}),H8(false,6,1),H8(false,7,1,{hid:1}),H8(true,3)];
 return m=='allow'?[H8(true,3),AP(10,18),H8(true,2),AP(8,15),AP(12,22),H8(false,4),SHOP,H8(false,4)]
                  :[H8(true,3,1),{...H8(false,0,2)},H8(true,2),{...H8(false,0,2)},{...H8(false,0,2)},H8(false,4,1),VAC,H8(true,3,1)];
}
let lS=0,lM='allow';
function house(L,x,i){const c=L.cond,f=L.own?PA.green:PA.lav,w=106,y0=262;let o=`<g class="pop" style="animation-delay:${i*.05}s">`;
 if(L.t=='vac')return o+`<rect x="${x+6}" y="${y0-30}" width="${w-12}" height="30" fill="none" stroke="#111" stroke-width="2.5" stroke-dasharray="6 5"/><path d="M${x+30} ${y0}l4-22M${x+40} ${y0}l-2-16M${x+70} ${y0}l4-20M${x+80} ${y0}l-3-14" stroke="${CL.green}" stroke-width="3"/>`+T(x+w/2,y0-40,'vacant',{a:'middle',c:'tm'})+'</g>';
 if(L.t=='shop'){o+=`<rect x="${x+8}" y="${y0-96}" width="${w-16}" height="96" fill="${PA.gold}" stroke="#111" stroke-width="3"/>`;for(let k=0;k<6;k++)o+=`<path d="M${x+8+k*15} ${y0-96}h15v26h-15z" fill="${k%2?'#fff':CL.orange}" stroke="#111" stroke-width="2"/>`;o+=`<rect x="${x+18}" y="${y0-56}" width="34" height="34" fill="#fff" stroke="#111" stroke-width="2.5"/><rect x="${x+62}" y="${y0-56}" width="26" height="56" fill="#111"/>`+T(x+w/2,y0-104,'SHOP',{a:'middle',c:'tb'});return o+'</g>'}
 if(L.t=='apt'){const hh=Math.min(200,70+L.units*10);o+=`<rect x="${x+4}" y="${y0-hh}" width="${w-8}" height="${hh}" fill="${PA.blue}" stroke="#111" stroke-width="3"/><rect x="${x}" y="${y0-hh-8}" width="${w}" height="10" fill="#111"/>`;const rows=Math.floor((hh-20)/30);for(let r=0;r<rows;r++)for(let k=0;k<3;k++)o+=`<rect x="${x+16+k*28}" y="${y0-hh+12+r*30}" width="16" height="18" fill="${(r+k)%3==0?CL.gold:'#fff'}" stroke="#111" stroke-width="2"/>`;o+=`<rect x="${x+w/2-9}" y="${y0-26}" width="18" height="26" fill="#111"/>`+T(x+w/2,y0-hh-16,L.units+' homes',{a:'middle',c:'tb'});return o+'</g>'}
 /* house */
 const wh=cc=>cc==2?'#8a857a':'#fff';
 o+=`<rect x="${x+90}" y="${y0-132}" width="10" height="30" fill="#fff" stroke="#111" stroke-width="2.5"/>`;
 o+=`<rect x="${x+12}" y="${y0-92}" width="${w-24}" height="92" fill="${c==2?'#cfc9b9':f}" stroke="#111" stroke-width="3"/><path d="M${x+4} ${y0-92}L${x+w/2} ${y0-136}L${x+w-4} ${y0-92}Z" fill="${c==2?'#8a857a':'#fff'}" stroke="#111" stroke-width="3" stroke-linejoin="round"/>`;
 if(c==1)o+=`<path d="M${x+14} ${y0-70}l14 -14M${x+14} ${y0-50}l30 -30M${x+34} ${y0-4}l34 -34M${x+60} ${y0-2}l28 -28" stroke="#111" stroke-opacity=".35" stroke-width="2"/><path d="M${x+w/2-10} ${y0-120}l6 12M${x+w/2+14} ${y0-114}l4 8" stroke="#111" stroke-width="2.5"/>`;
 [[x+22],[x+66]].forEach(([wx])=>{o+=`<rect x="${wx}" y="${y0-78}" width="20" height="22" fill="${wh(c)}" stroke="#111" stroke-width="2.5"/>`;if(c==2)o+=`<path d="M${wx} ${y0-78}l20 22M${wx+20} ${y0-78}l-20 22" stroke="#111" stroke-width="2.5"/>`});
 o+=`<rect x="${x+w/2-9}" y="${y0-40}" width="18" height="40" fill="${c==2?'#555':'#111'}"/>`;
 for(let k=0;k<(L.units+L.hid);k++)o+=`<rect x="${x+w-16}" y="${y0-34+k*11}" width="8" height="8" fill="${k>=L.units?'#fff':CL.gold}" stroke="#111" stroke-width="2"${k>=L.units?' stroke-dasharray="2 2"':''}/>`;
 if(!L.own&&c<2)o+=`<line x1="${x+4}" y1="${y0}" x2="${x+4}" y2="${y0-30}" stroke="#111" stroke-width="3"/><rect x="${x-14}" y="${y0-40}" width="30" height="14" fill="${CL.orange}" stroke="#111" stroke-width="2"/>`+T(x+1,y0-30,'RENT',{a:'middle',c:'tm',f:'#fff'}).replace('class="tm"','class="tm" style="fill:#fff;font-size:8px;font-weight:700"');
 return o+'</g>'}
function people(L,x){const n=L.ppl;if(!n)return '';const shown=Math.min(n,12),per=6;let o='';for(let k=0;k<shown;k++){const r=Math.floor(k/per),c=k%per;o+=`<circle class="pop" style="animation-delay:${.3+k*.03}s" cx="${x+14+c*15}" cy="${284+r*15}" r="5.5" fill="#111"/>`}
 if(n>12)o+=T(x+14+6*15,297,'+'+(n-12),{c:'tm'});return o}
function renderLife(){
 const L=lots(lS,lM),ls=LIFE[lS];let o=`<rect x="0" y="0" width="960" height="262" fill="#fff"/><rect x="0" y="262" width="960" height="68" fill="#efe9d9"/><line x1="0" y1="262" x2="960" y2="262" stroke="#111" stroke-width="4"/>`;
 o+=`<text x="12" y="38" style="font:400 30px 'Archivo Black';fill:none;stroke:#111;stroke-width:1.5">${ls.y}</text>`;
 L.forEach((l,i)=>{const x=6+i*119;o+=house(l,x,i)+people(l,x)});
 if(lS==4&&lM=='block')o+=T(480,86,'Boarded-up houses: nobody can afford to fix them, and nothing else is allowed.',{a:'middle',c:'tb'});
 if(lS==3&&lM=='block')o+=T(480,86,'Extra meters with dashed outlines: unofficial units added to houses.',{a:'middle',c:'tb'});
 $('street').innerHTML=o;
 // meters
 const res=L.filter(l=>l.t=='house'||l.t=='apt'),occL=res.filter(l=>l.ppl>0);
 const resU=res.reduce((s,l)=>s+l.units,0),rentU=res.filter(l=>!l.own).reduce((s,l)=>s+l.units,0),occU=occL.reduce((s,l)=>s+l.units,0),pp=L.reduce((s,l)=>s+l.ppl,0);
 const worn=L.filter(l=>l.cond>0).length,empty=L.filter(l=>l.t=='vac'||l.cond==2).length;
 const inc=IN[lM][lS],rs=Math.round(100*rentU/Math.max(1,resU)),pph=pp/Math.max(1,occU);
 const M=(l,v,b,c)=>`<div class="mt"><div><span>${l}</span><b>${v}</b></div><i><u style="width:${Math.max(0,Math.min(100,b))}%;background:${c}"></u></i></div>`;
 $('m_occ').innerHTML=M('Income vs. city',inc,inc/1.4,CL.blue)+M('Rentals',rs+'%',rs,CL.orange)+M('People per home',pph.toFixed(1),pph*12,CL.lav);
 $('m_house').innerHTML=M('Homes in use',occU,occU/36*100,CL.green)+M('Worn/boarded',worn+' of 8',worn/8*100,CL.gray)+M('Empty',empty,empty/8*100,CL.red);
 $('lifettl').textContent=`${lS+1}/5 · ${ls.n}`;
 document.querySelectorAll('#zsw button').forEach(b=>b.classList.toggle('on',b.dataset.z==lM));
}
function buildLife(){
 const box=$('lifesteps');
 LIFE.forEach((s,i)=>{const d=document.createElement('div');d.className='step'+(i==0?' on':'');d.dataset.i=i;d.innerHTML=`<div class="card"><span class="no">STEP ${i+1} · ${s.y}</span><h3>${s.n}</h3><div class="body"></div></div>`;box.appendChild(d)});
 const txt=()=>{box.querySelectorAll('.step').forEach((d,i)=>{let p=LIFE[i].p;if(i==3)p=[PRS[lM]];if(i==4)p=[END[lM],'<span class="m">'+(lM=='allow'?'Seattle and Minneapolis, below, show what builders did when rules loosened.':'This is the pattern the El Paso stop looks for: older areas where the rules never moved.')+'</span>'];d.querySelector('.body').innerHTML=p.map(x=>x.startsWith('<span')?`<p class="m">${x.replace(/<\/?span[^>]*>/g,'')}</p>`:`<p>${x}</p>`).join('')})};
 txt();renderLife();
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){lS=+e.target.dataset.i;box.querySelectorAll('.step').forEach(d=>d.classList.toggle('on',d===e.target));renderLife()}}),{rootMargin:MOB?'-72% 0px -8% 0px':'-40% 0px -45% 0px'});
 box.querySelectorAll('.step').forEach(d=>io.observe(d));
 document.querySelectorAll('#zsw button').forEach(b=>b.onclick=()=>{lM=b.dataset.z;txt();renderLife()});
}

/* ===== data ===== */
const EP=__EP45__;
const OTR=['1970','1980','1990','2000','2008–12','2015–19'];
const ep_pts=EP.map(r=>{const dr=r[3]-r[2],dm=r[5]-r[4],di=(r[1]/r[0]-1)*100;return {x:dr,y:dm,c:di<-30?'red':di<0?'orange':'green',t:`Renter share ${dr>=0?'+':''}${dr.toFixed(0)} pts, multifamily ${dm>=0?'+':''}${dm.toFixed(0)} pts, income vs. county ${di>=0?'+':''}${di.toFixed(0)}%`}});
const med=a=>{const s=a.slice().sort((p,q)=>p-q),m=s.length>>1;return s.length%2?s[m]:(s[m-1]+s[m])/2};
const EPslope={t:'slope',items:EP.map(r=>({a:r[0],b:r[1]})),med:[med(EP.map(r=>r[0])),med(EP.map(r=>r[1]))],la:'1970',lb:'2015–19',lo:40,hi:210,k1:'43 of 45',k2:'tracts slope down'};

/* ===== stops ===== */
const STOPS=[
{id:'elpaso',n:'01',col:'mint',tag:'The deep dive',place:'El Paso, Texas',q:'Do the households change first, and do the rules block the last step? A border city whose rules for older neighborhoods are almost unchanged since 1930.',
steps:[
 {h:'The first steps happen almost everywhere',p:'<p>We started with 45 census tracts that were mostly owner-occupied houses in 1970. By 2015–19, <b>43 of them had lost income relative to the county</b>. The typical tract went from 116% of the county to 74%.</p>',v:EPslope,title:'Income relative to the county, each of 45 tracts',sub:'Gold dots show the typical tract. Hover over a line.'},
 {h:'Renting and multifamily rose together',p:'<p>In 25 of the 45 tracts, the renter share and the multifamily share each rose 10 points or more. These are also the tracts that lost the most income (median −42%). Twelve tracts barely changed on either; they lost less (median −16%).</p><p class="m">The census counts duplexes and new buildings as multifamily, so this shows the path, not the zoning.</p>',
  v:{t:'scatter',pts:ep_pts,xr:[-10,50],yr:[-10,50],xl:'Change in renter share, 1970 to 2015–19 (points)',yl:'Change in multifamily share (points)',diag:true,zones:[{x0:10,x1:50,y0:10,y1:50,c:'orange',l:'25 tracts: both rose 10+'},{x0:-10,x1:10,y0:-10,y1:10,c:'green',l:'12 tracts:\nlittle change'}]},title:'Each dot is one tract',sub:'Colour shows what happened to relative income.',leg:[['red','Income fell more than 30%'],['orange','Fell 0–30%'],['green','Rose']]},
 {h:'Picture one street with a zoning line down the middle',p:'<p>Zoning lines often run along a street, so the houses on one side get one set of rules and the houses across the street get another.</p><p>Here is a made-up street. Every house is old and about the same size. The north side is zoned for apartments. The south side is zoned for houses and duplexes.</p><p class="m">Schematic only, not a real street. It stands for the straight zoning lines we measured in El Paso.</p>',
  v:{t:'zoneline',hl:false},title:'Same street, same houses, different rules',sub:'Plan view. Each box is one older house on its own lot.'},
 {h:'Then see which houses were split into three or more homes',p:'<p>We compared older houses (3,000 sq ft or less) within 500 feet of a straight zoning line like this one. Electric-meter records show which houses hold three or more units.</p><p>On the apartment side, 9 in 100 of those houses hold three or more homes. Across the line, 2 in 100 do.</p><p class="m">The street is drawn with 48 houses a side, so about 4 and 1 are highlighted. The real rates are 9 and 2 per 100.</p>',
  v:{t:'zoneline',hl:true},title:'Houses with 3+ units, by zoning side',sub:'Highlighted houses hold three or more homes.'},
 {h:'Out of every 100 older homes',p:'<p>Counted across all the straight zoning lines, the gap looks like this. Same age of house, same size, often the same block.</p>',
  v:{t:'houses',groups:[{l:'Apartment-zoned side',n:9,c:'green',s:'in 100 older homes hold 3+ units'},{l:'House or duplex side',n:2,c:'orange',s:'in 100 older homes hold 3+ units'}]},title:'Same blocks, different rules',sub:'Each house is 1 of 100 older homes.'},
 {h:'Older houses show it most',p:'<p>Among houses built before 1950, the ones most likely to be divided, the gap widens: about 11 in 100 on the apartment side and 1 in 100 on the other.</p><p class="m">Exact rates: 10.6% against 1.2%. At 250 feet from the line the first gap holds (about 7% against 2%).</p>',
  v:{t:'houses',groups:[{l:'Apartment-zoned side',n:10.6,c:'green',s:'in 100 pre-1950 homes'},{l:'House or duplex side',n:1.2,c:'orange',s:'in 100 pre-1950 homes'}]},title:'Pre-1950 homes holding 3+ units',sub:'Each house is 1 of 100 homes.'},
 {h:'So where is the housing that did not appear?',p:'<p>In the 54 tracts that changed most, roughly <b>380 to 500</b> pre-1950 houses in house-and-duplex zones might hold three or more homes if they were zoned like their apartment-zoned neighbors.</p><p class="m">An extrapolation from the zoning lines, not a count of blocked projects. <a href="#map" data-open-map>Open the interactive tract map ↓</a></p>',
  v:{t:'stats',items:[{b:'54',s:'tracts where renting rose 10+ points or relative income fell 15%+',c:'k'},{b:'380–500',s:'pre-1950 houses that might hold 3+ homes under nearby apartment zoning',c:'s'},{b:'0.4% vs 2.0%',s:'older homes with 3+ units in changed tracts: house-zoned vs. more apartment zoning',c:'m'}]},title:'The gap, estimated'},
 {h:'Why does no one ask to rezone?',p:'<p>Every decided multifamily or mixed-use rezoning from 2020 to 2026 was approved: <b>37 of 37</b>. But few are filed. A request must fit the surrounding property or risk being spot zoning, so blocks that have not changed produce no requests.</p><p>Until the SB840 code amendments, apartments were limited to about 29 units per acre and needed 1.5 parking spaces per unit. The current A-2 allows up to 145 apartments per acre, but it still requires 30 to 40% of the lot as open space. Open space cannot be paved, so it is set aside on top of parking, which is what blocks conversion of existing properties. The next step shows the 1979 version, which required 50%.</p>',
  v:{t:'lolly',rows:[{l:'El Paso',v:.9,c:'orange'},{l:'Dallas',v:1.6,c:'gray'},{l:'Fort Worth',v:2.2,c:'gray'},{l:'Austin',v:9.3,c:'blue'}],max:10,step:2,L:120},title:'Multifamily rezoning filings per 100,000 residents a year',sub:'Slower growth may explain part of the gap.'},
 {h:'The 1981 plan pointed toward apartments',p:'<p>A 1982 city study of the Arizona–Rio Grande area found most of its multifamily units came from large old houses converted to apartments and boarding houses. On December 8, 1981, Council adopted a plan that kept house zoning on the blocks with the most single-family homes and left most of the rest zoned for apartments (A-2), expecting conversion there to be a lengthy process.</p><p>The two tracts covering the area have barely added homes since.</p>',
  v:{t:'stats',items:[{b:'3,297 → 3,320',s:'housing units, 1970 to 2015–19',c:'k'},{b:'9,287 → 7,464',s:'residents',c:'s'},{b:'65% → 66%',s:'renter share',c:'l'},{b:'61% → 50%',s:'multifamily share',c:'m'}]},title:'Arizona–Rio Grande tracts, 1970 to 2015–19'},
 {h:'Zoned for apartments, but the rules said no',p:'<p>On paper, A-2 allowed apartments. But the 1979 zoning ordinance held any apartment building "erected or structurally altered" to a long list of standards: a 6,000 sq ft site at least 50 feet wide, 1,750 sq ft of lot per apartment, half the lot left open, and off-street parking.</p><p>Pick a lot and a number of apartments. Each combination has to pass all four tests. Then compare the rules after SB840: density is no longer the limit, but open space and parking still are.</p><p class="m">Lodging and boarding houses faced a lighter rule (1 parking space per 2 sleeping rooms, and no apartment lot standards), which may be why many conversions took that form.</p>',
  v:{t:'lotfit'},title:'Could this house become apartments?',sub:'An apartment-zoned lot, to scale. Compare the 1979 code with the rules before and after SB840.'},
 {h:'A look back to 1960',p:'<p>1960 census tables show housing condition. Tracts already worn in 1960 changed least afterward: they were mostly rented and multifamily already. The biggest slide in relative income came in the middle group, neighborhoods aging into transition.</p><p class="m">From 46 tracts; 1960 tracts were fitted to 2010 boundaries by area. Relative income change: −21.9%, −30.7%, −10.6%.</p>',
  v:{t:'dumb',rows:[{l:'Least worn in 1960',a:11.4,b:8.5},{l:'Middle',a:12.7,b:7.3},{l:'Most worn in 1960',a:.5,b:-.8}],names:[{n:'Renter share',c:'orange'},{n:'Multifamily share',c:'green'}],xr:[-4,16],step:4,unit:'',L:150,lw:140,rh:62},title:'Change in renter and multifamily share, 1970 to 2015–19 (points)',sub:'Tracts in thirds by 1960 housing in poor condition (3%, 13%, 40% on average).'},
 {h:'1970: interviewers rated homes in the worst areas',p:'<p>In 1970 the City sent interviewers to 2,565 households in 63 of its 126 neighborhoods. They rated the outside of each home. Four problem areas were singled out, with stable "control" neighborhoods as the comparison.</p><p>In South El Paso, 38 in 100 homes had poor or very poor exteriors. In the control neighborhoods, fewer than 1 in 100 did. South El Paso also averaged 1.4 people per room against 0.7, and 84% of households rented against 21%.</p><p class="m">Source: City of El Paso Community Renewal Program field survey, 1971. Neighborhoods were picked for deteriorated housing in 1960, so these are not citywide rates.</p>',
  v:{t:'lolly',rows:[{l:'South El Paso',v:38.4,c:'orange'},{l:'Piedras-\nAlameda',v:31.9,c:'orange'},{l:'Ysleta',v:29.6,c:'orange'},{l:'San Juan',v:18.9,c:'orange'},{l:'Control\nareas',v:.6,c:'green'}],max:40,step:10,unit:'%',L:100},title:'Homes rated poor or very poor outside, 1970',sub:'Share of homes, by survey area.'},
 {h:'Where those four areas went',p:'<p>Matching the four areas to census tracts, the one with the worst 1970 ratings, South El Paso, lost 44% of its homes by 2015-19 (7,250 to 4,060), and its vacancy rose from 6% to 21%. Today 41% of its parcels are commercial and almost none is zoned for houses.</p><p>All four slid against the county in income. Ysleta more than doubled its homes (2,000 to 4,400), and its renter share rose from 34% to 52%.</p><p class="m">Tracts were matched to the survey areas by eye from a scanned map, so treat the match as approximate.</p>',
  v:{t:'dumb',rows:[{l:'South El Paso',a:38.5,b:30.1},{l:'Piedras-Alameda',a:59.3,b:41.5},{l:'San Juan',a:86,b:54.6},{l:'Ysleta',a:71.6,b:50.9}],names:[{n:'1970',c:'blue'},{n:'2015-19',c:'orange'}],xr:[0,100],step:25,unit:'',L:150,lw:140,rh:62},title:'Household income relative to the county (county = 100)',sub:'Tracts matching the four survey areas.'},
 {h:'Did the worn areas stay worn?',p:'<p>Roughly, yes. Piedras-Alameda, rated 32% poor in 1970, now has the most code violations of the four, 161 per 1,000 homes against 74 for the average El Paso tract. South El Paso is next at 96. San Juan, the best of the four in 1970, has the fewest at 60.</p><p class="m">Four areas are too few to call it a rule, and the violation counts are 2020s city case records, a different measure from the 1970 ratings.</p>',
  v:{t:'stats',items:[{b:'161 vs 74',s:'code violations per 1,000 homes: Piedras-Alameda vs. the average El Paso tract',c:'s'},{b:'96',s:'South El Paso, rated 38% poor in 1970',c:'k'},{b:'70',s:'Ysleta, rated 30% poor in 1970',c:'l'},{b:'60',s:'San Juan, rated 19% poor in 1970',c:'m'}]},title:'Code violations today, by 1970 survey area'}
 ],
 after(){const d=document.createElement('div');d.id='map';d.className='card';d.style.cssText='margin-top:30px;padding:18px';d.innerHTML='<h3 style="font-size:1.3rem">Explore every El Paso tract</h3><p class="note" style="margin:6px 0 10px">Switch layers to see where the path ran, where zoning is mostly house or duplex, and where houses might hold more homes.</p>';const b=document.createElement('button');b.className='btn';b.type='button';b.textContent='Load the interactive map';d.appendChild(b);b.onclick=()=>{b.remove();const f=document.createElement('iframe');f.className='mapframe';f.title='El Paso tract map';f.scrolling='no';f.onload=()=>{const m=f.contentDocument,r=()=>{f.style.height=m.documentElement.scrollHeight+'px'};new ResizeObserver(r).observe(m.body);r()};f.srcdoc=$('mapdata').textContent.replace(/<\\\/script/g,'</script');d.appendChild(f)};return d}},
{id:'austin',n:'02',col:'sky',tag:'Where the rules moved',place:'Austin, Texas',q:'What happens when a city rezones? East Austin changed socially, West Campus changed by zoning, and the permits show where the apartments went.',
steps:[
 {h:'Apartments, by neighborhood and decade',p:'<p>Units permitted in new buildings of 5 or more units, by ZIP code. West Campus has been zoned for dense apartments since a 1958 plan, with high-rise incentives added in 2004. Central East and Riverside took off later.</p>',
  v:{t:'bubbles',cols:['2000–09','2010–18','2019+'],rows:[{l:'Central East\n(78702)',c:'blue',v:[951,3157,6159]},{l:'Riverside and\nMontopolis (78741)',c:'orange',v:[3108,2869,5160]},{l:'West Campus\n(78705)',c:'green',v:[2800,1000,1125]}]},title:'Units permitted in buildings of 5+ units',sub:'Circle area is proportional to units.'},
 {h:'On land zoned for them',p:'<p>Matched to current zoning, large apartment buildings permitted through 2018 sit almost entirely on commercial, corridor and multifamily land. Almost none went on house-zoned lots.</p><p class="m">Zoning is today\'s, not at the time of the permit; about 85% of permits matched by address.</p>',
  v:{t:'stats',items:[{b:'≈22',s:'units, through 2018, on single-family-zoned lots (all in one ZIP)',c:'s'},{b:'448 of ~580',s:'units in Central East 5+ unit buildings, 2019 to early 2024, sat in transit-oriented districts',c:'m'}]},title:'Where the large apartment buildings went'},
 {h:'One project, one rezoning',p:'<p>The large new project at 2511 Montopolis Drive needed land rezoned from commercial to allow housing. City staff had advised against a related land-use change, citing nearby industry. Council approved the rezoning on June 22, 2017, and permits followed in 2019.</p>',
  v:{t:'timeline',y0:2015,y1:2021,ev:[{y:2017.5,c:'green',l:'Jun 2017\nCouncil approves rezoning'},{y:2019,c:'blue',l:'2019\nPermits follow'}]},title:'Montopolis, 2511 Montopolis Drive'},
 {h:'Two neighborhoods, two kinds of change',p:'<p>Central East shows reinvestment: incomes rose sharply with little change in renting. The main Montopolis tract is closer to the textbook path, with renting and multifamily share rising together as relative income slipped.</p>',
  v:{t:'dumb',rows:[{l:'Central East\nincome vs. county',a:43,b:73},{l:'Montopolis\nincome vs. county',a:55,b:50},{l:'Central East\nmultifamily share',a:23,b:38},{l:'Montopolis\nmultifamily share',a:4,b:37}],names:[{n:'1990',c:'gray'},{n:'2015–19',c:'green'}],xr:[0,80],step:20,unit:'%',L:150,rh:62},title:'Census tracts, 1990 to 2015–19'}
 ]},
{id:'otr',n:'03',col:'lav',tag:'The whole cycle',place:'Over-the-Rhine, Cincinnati',q:'Can one neighborhood show the full cycle? A historic downtown area that went from crowded rentals to emptiness to reinvestment, seen building by building from 1900.',
steps:[
 {h:'1900–1940: crowded, rented, changing hands',p:'<p>Linking about 4,000 Sanborn map addresses to census households shows a neighborhood that was more than 80% renter in every year, rising to 91% by 1940. Households were large and lodgers common. Cincinnati adopted zoning in 1924.</p><p class="m">Crowding and lodging eased after 1924, but the 1924 federal immigration law also cut the foreign-born share, so these numbers cannot credit zoning.</p>',
  v:{t:'tabs',tabs:[{l:'Who lived there',s:{t:'line',x:['1900','1910','1920','1930','1940'],ymax:100,unit:'%',R:130,marks:[{i:2.4,l:'ZONING 1924'}],series:[{n:'Renting',c:'orange',v:[85.9,82.5,83.2,88.7,90.6]},{n:'Foreign-born',c:'blue',v:[23.2,21.5,15.5,11.7,7.5]},{n:'Lodgers',c:'gold',v:[3.9,9.8,9.0,6.4,3.5]}]}},{l:'Crowding',s:{t:'line',x:['1900','1910','1920','1930','1940'],ymax:5,step:1,R:130,marks:[{i:2.4,l:'ZONING 1924'}],series:[{n:'People per household',c:'green',v:[3.88,4.22,3.8,3.09,2.9]}]}}]},title:'Over-the-Rhine, 1900–1940'},
 {h:'1970–1990: income falls and the neighborhood empties',p:'<p>From 1970 on we follow four census tracts that sit almost entirely inside the neighborhood, against Hamilton County. Income relative to the county fell from 28% to 16%. Population dropped from 13,300 to 8,300, and by 2008–12 nearly half of homes stood empty.</p>',
  v:{t:'conn',pts:[{x:28,y:20,l:'1970',c:'blue',t:'1970: income 28% of county, 20% of homes empty'},{x:23,y:24,l:'1980',c:'blue',t:'1980: 23%, 24% empty'},{x:16,y:26,l:'1990',dy:20,dx:-4,c:'blue',t:'1990: 16%, 26% empty'},{x:23,y:32,l:'2000',dx:14,dy:6,c:'blue',t:'2000: 23%, 32% empty'},{x:37,y:46,l:'2008–12',dy:-14,c:'blue',t:'2008–12: 37%, 46% empty'},{x:73,y:40,l:'2015–19',dx:-12,dy:22,a:'end',c:'blue',t:'2015–19: 73%, 40% empty'}],xr:[0,80],yr:[10,50],xs:20,ys:10,xu:'%',yu:'%',xl:'Income relative to Hamilton County (county = 100%)',yl:'Homes standing empty',zones:[{x:10,y:48,l:'DECLINE'},{x:68,y:14,l:'RETURN'}]},title:'Income and empty homes, 1970 → 2015–19',sub:'Follow the arrows: the neighborhood fell, then refilled with higher incomes.'},
 {h:'Then the money arrives',p:'<p>Income relative to the county climbed from 23% in 2000 to 73% by 2015–19, and the renter share fell from 97% to 75%. Prices moved first and farthest: by 2008–12 home values had reached the county level, and by 2015–19 they were well above it.</p><p class="m">Home values rest on very few owners per tract in early years, and the 2000 value is missing from the source. Tracts take in a little more than the neighborhood; the last two periods are survey estimates.</p>',
  v:{t:'line',x:OTR,ymax:180,step:45,unit:'%',ref:100,refl:'County = 100',R:132,bands:[{a:0,b:2,l:'Decline',c:'orange'},{a:4,b:5,l:'Return',c:'green'}],series:[{n:'Income',c:'blue',v:[28,23,16,23,37,73]},{n:'Rent',c:'orange',v:[58,48,43,50,65,84]},{n:'Home value',c:'green',v:[39,17,37,null,91,162]}]},title:'Prices turned before incomes did',sub:'Relative to Hamilton County.'},
 {h:'A full cycle, with little change in building type',p:'<p>The neighborhood was almost all renter-occupied multifamily housing throughout, so the turnaround shows up in who lives there, not in what was built: multifamily share slipped only from 96% to 90%.</p><p class="m">This stop does not test zoning.</p>',
  v:{t:'stats',items:[{b:'28% → 73%',s:'income relative to county',c:'k'},{b:'13,300 → 5,200',s:'residents',c:'s'},{b:'97% → 75%',s:'renter share, 1990s peak to today',c:'m'},{b:'96% → 90%',s:'multifamily share',c:'g'}]},title:'Over-the-Rhine tracts, 1970 to 2015–19'}
 ]},
{id:'phl',n:'04',col:'salmon',tag:'A second parcel-level check',place:'Philadelphia, Pennsylvania',q:'Does the El Paso check hold elsewhere, and does condition follow zoning? Philadelphia publishes assessor records for every parcel, with zoning, use and an exterior-condition rating.',
steps:[
 {h:'Renting without new homes',p:'<p>Screening 122 tracts the same way finds 9 with the full sequence, like Bustleton, where renting and multifamily share rose together. Others rent without adding multifamily housing: Oxford Circle, West Oak Lane and Upper Kensington. That is the signature the El Paso analysis looks for.</p>',
  v:{t:'dumb',rows:[{l:'Bustleton',a:17.7,b:20.4},{l:'Oxford Circle',a:24.3,b:-.9},{l:'Upper Kensington',a:26.6,b:0},{l:'West Oak Lane',a:8.3,b:-1.4}],names:[{n:'Renter share',c:'orange'},{n:'Multifamily share',c:'green'}],xr:[-5,30],step:5,L:140,lw:140,rh:62},title:'Change in share of homes, 1970 to 2015–19 (points)'},
 {h:'Zoning shows up at the parcel level',p:'<p>Among house-size buildings built before 1950, the assessor codes about 4 in 100 as multifamily in single-family and rowhouse zones (245,072 parcels), against about 9 in 100 in multifamily zones (49,975). A gap in the same direction as El Paso\'s.</p><p class="m">Exact rates: 4.3% and 8.7%. Assessor categories record how a parcel is classified, not meter-verified units, and the comparison is not boundary-controlled.</p>',
  v:{t:'houses',groups:[{l:'Single-family and rowhouse zones',n:4.3,c:'orange',s:'in 100 parcels'},{l:'Multifamily zones',n:8.7,c:'green',s:'in 100 parcels'}]},title:'Pre-1950 house-size parcels coded multifamily',sub:'Each house is 1 of 100 parcels.'},
 {h:'But condition does not follow zoning',p:'<p>Older parcels with an exterior rating worse than the typical one are 7.0% in single-family zones and 9.4% in multifamily zones. The worn ones cluster in poorer neighborhoods like Strawberry Mansion (24% of older single-family-zoned parcels), whatever the zone.</p><p class="m">The condition scale is the assessor\'s own; codes above the most common one are read as "worse than typical" and have not been checked against the city\'s definitions.</p>',
  v:{t:'lolly',rows:[{l:'Single-family zones',v:7.0,c:'orange'},{l:'Multifamily zones',v:9.4,c:'green'},{l:'Strawberry Mansion\n(single-family zoned)',v:23.7,c:'gray'}],max:30,step:10,unit:'%',L:170},title:'Older parcels with worse-than-typical exterior condition'}
 ]},
{id:'mpls',n:'05',col:'gold',tag:'A reform with a date',place:'Minneapolis, Minnesota',q:'What did a big zoning reform actually produce? In 2020 Minneapolis allowed up to three homes on lots that had been single-family only.',
steps:[
 {h:'A visible response, a small one',p:'<p>In the lowest-density zone, permits for two- and three-unit buildings rose from 11 units in 2016–19 to 85 in 2020–26.</p><p class="m">Zoning is today\'s layer; the permit file starts in 2016 and misses conversions done without a permit.</p>',
  v:{t:'squares',cols:10,cell:19,groups:[{l:'2016–19',total:11,parts:[{n:11,c:'gray'}],big:'11',s:'units',c:'gray'},{l:'2020–26 (after the reform)',total:85,parts:[{n:85,c:'green'}],big:'85',s:'units',c:'green'}]},title:'Units in 2- and 3-unit permits, lowest-density zone',sub:'Each square is one home.'},
 {h:'The big buildings are elsewhere',p:'<p>About 25,000 of the roughly 27,100 housing units permitted since 2016 were in buildings of 10 or more units, mostly in mixed-use, corridor and downtown districts.</p>',
  v:{t:'squares',cols:10,cell:21,groups:[{l:'All units permitted since 2016',total:100,parts:[{n:92,c:'blue'},{n:8,c:'orange'}],big:'92 in 100',s:'are in buildings of 10+ units\n(24,900 of ~27,100)',c:'blue'}]},title:'Where Minneapolis added homes',sub:'Each square is 1 in 100 units permitted.'},
 {h:'Could rental licenses reveal hidden conversions?',p:'<p>We matched 23,332 active rental licenses to assessor parcels. Licenses and the assessor agree: they do not reveal hidden extra units. Only 0.05% of older single-unit houses are licensed for 2+ rental units (56,775 houses), and 0.6% of older duplexes for 3+.</p><p class="m">About 71% of licenses matched a parcel by address; owner details were left out.</p>',
  v:{t:'dotfield',cols:60,n:2271,hl:[1503],hlabel:'about 1 dot =\nthe ~28 older houses\nlicensed for 2+ rental units',cap:'Each dot = 25 older single-unit houses\n(56,775 houses in Minneapolis).'},title:'Hidden conversions would show up here. Almost none do.'}
 ]},
{id:'sea',n:'06',col:'green',tag:'The fastest response',place:'Seattle, Washington',q:'How fast do builders respond when the rule changes? In July 2019 Seattle let owners in its house zones build two accessory units per lot, such as backyard cottages and basement apartments.',
steps:[
 {h:'Multi-unit permits take over the house zones',p:'<p>Before 2019, the permits that added several units supplied a small share of the new homes in house-zoned areas. After the rule took effect, they supplied most of them.</p><p class="m">Seattle adopted the reform on July 1, 2019; it took effect August 8, 2019.</p>',
  v:{t:'line',x:['2010–14','2015–18','2019','2020','2021–25'],ymax:80,step:20,unit:'%',area:true,R:150,marks:[{i:2,l:'REFORM 2019'}],series:[{n:'Multi-unit',c:'green',v:[8,17,23,39,63]}]},title:'Share of new units from multi-unit permits, house zones'},
 {h:'Mostly accessory units',p:'<p>About 9 in 10 of those units were accessory dwelling units: backyard cottages and basement or in-law apartments added to lots that already had a house.</p><p class="m">Zoning is as recorded in the permit file, and many recent permits have no zoning recorded, so this covers only permits with a house zone. 2025 is a partial year.</p>',
  v:{t:'houses',cols:5,cell:46,total:10,groups:[{l:'Units from multi-unit permits in house zones, 2021–25',n:9,c:'green',s:'in 10 were accessory units (4,184 of 4,719)'}]},title:'What got built',sub:'Each house is 1 in 10 of those units.'}
 ]}
];
const STAGE_FN={zoneline,slope,scatter,houses,lolly,dumb,bubbles,squares,dotfield,conn,timeline,rings,line};

function lotfit(box,st){
 const LOTS=[[25,125],[50,100],[50,120],[50,140],[75,140]],NS=[3,6,12],HOUSE=1200,STALL=[18,9],FLOORS=2,UNIT=500;
 const MODES=[{l:'1979',op:.5,ppu:1.5,cap:A=>Math.floor(A/1750),dl:'1,750 sq ft of lot per apartment'},{l:'Before SB840',op:.4,ppu:1.5,cap:A=>Math.floor(A*29/43560),dl:'up to 29 apartments per acre'},{l:'After SB840',op:.4,ppu:1,cap:A=>Math.floor(A*145/43560),dl:'up to 145 apartments per acre'}];
 let li=2,ni=1,md=0;
 const go=()=>{
  const M=MODES[md],[w,d]=LOTS[li],n=NS[ni],A=w*d,s=(W-52)/140,lx=26,ly=14,op=M.op,dz=d*(1-op),stalls=Math.ceil(M.ppu*n);
  const per=Math.max(1,Math.floor(w/STALL[1])),rows=Math.ceil(stalls/per),pd=rows*STALL[0],hd=HOUSE/w,cover=HOUSE+pd*w,fp=Math.max(0,A*(1-op)-pd*w),cap2=Math.floor(fp*FLOORS/UNIT);
  const okSite=A>=6000&&w>=50&&d>=100,cap=M.cap(A),okDen=cap>=n,okOpen=cover<=A*(1-op),okFl=okOpen&&cap2>=n,bad=[okSite,okDen,okOpen,okFl].filter(x=>!x).length;
  let o=`<rect x="${lx}" y="${ly}" width="${dz*s}" height="${w*s}" fill="${PA.gold}" stroke="none"/><rect x="${lx+dz*s}" y="${ly}" width="${(d-dz)*s}" height="${w*s}" fill="${PA.green}" stroke="none"/>`;
  o+=`<rect x="${lx}" y="${ly}" width="${hd*s}" height="${w*s}" fill="${PA.blue}" stroke="#111" stroke-width="2.5"${tipA('Existing house, about 1,200 sq ft of ground')}/>`;
  for(let k=0;k<stalls;k++){const r=Math.floor(k/per),c=k%per,x=lx+(hd+r*STALL[0])*s,y=ly+c*STALL[1]*s,over=hd+(r+1)*STALL[0]>dz+.01;
   o+=`<rect x="${x}" y="${y}" width="${STALL[0]*s-1.5}" height="${STALL[1]*s-1.5}" fill="${over?CL.red:CL.orange}" stroke="#111" stroke-width="1.2"${tipA('Parking space, 9 by 18 ft')}/>`}
  o+=`<rect x="${lx}" y="${ly}" width="${d*s}" height="${w*s}" fill="none" stroke="#111" stroke-width="3.5"/><line x1="${lx+dz*s}" x2="${lx+dz*s}" y1="${ly}" y2="${ly+w*s}" stroke="#111" stroke-width="2" stroke-dasharray="6 5"/>`;
  o+=T(lx-8,ly+w*s/2,'street',{a:'middle',c:'tl',r:-90});
  const H=ly+w*s+30;o+=T(lx+d*s/2,H-8,`${w} ft × ${d} ft = ${A.toLocaleString('en-US')} sq ft`,{a:'middle',c:'tb'});
  const row=(ok,t)=>`<li class="${ok?'ok':'no'}"><i>${ok?'✓':'✗'}</i><span>${t}</span></li>`,pc=Math.round(op*100),f=x=>Math.round(x).toLocaleString('en-US');
  const html=`<div class="ttl">${st.title}</div><div class="sub">${st.sub}</div>
  <div class="lfctl"><span>Rules</span><div class="pills" id="lfM">${MODES.map((m,i)=>`<button data-i="${i}" class="${i==md?'on':''}">${m.l}</button>`).join('')}</div></div>
  <div class="lfctl"><span>Lot</span><div class="pills" id="lfL">${LOTS.map((l,i)=>`<button data-i="${i}" class="${i==li?'on':''}">${l[0]}×${l[1]}</button>`).join('')}</div></div>
  <div class="lfctl"><span>Apartments</span><div class="pills" id="lfN">${NS.map((k,i)=>`<button data-i="${i}" class="${i==ni?'on':''}">${k}</button>`).join('')}</div></div>
  ${svg(H,o)}
  <div class="legend lfleg"><span><i style="background:${CL.blue}"></i>Existing house</span><span><i style="background:${CL.orange}"></i>Required parking</span><span><i style="background:${PA.gold}"></i>Room left</span><span><i style="background:${PA.green}"></i>Must stay open</span></div>
  <ul class="checks">${row(okSite,`<b>Site:</b> needs 6,000 sq ft, 50 ft wide, 100 ft deep. This lot: ${f(A)} sq ft, ${w} × ${d}.`)}${row(okDen,`<b>Density:</b> ${M.dl}. This lot allows ${cap} (${n} wanted).`)}${row(okOpen,`<b>Open space:</b> ${pc}% of the lot stays unpaved. House plus ${stalls} parking spaces cover ${f(cover)} of the ${f(A*(1-op))} sq ft allowed.`)}${row(okFl,`<b>Floor space:</b> ${f(fp)} sq ft of ground is left for buildings after parking. At 2 floors and 500 sq ft per apartment, that fits ${cap2} (${n} wanted).`)}</ul>
  <div class="verdict ${bad?'no':'ok'}">${bad?`Zoned for apartments, but ${bad} of 4 tests fail. Conversion blocked.`:'Passes all four tests: conversion possible.'}</div>
  <p class="note lfnote">Open space can't be paved, so house and parking all come out of the rest of the lot. Drawn to scale, ignoring driveways and aisles, so real lots are tighter. House: a 1,200 sq ft footprint (illustrative); floor space assumes 2 floors and 500 sq ft apartments. Parking: 1.5 spaces per apartment until SB840, 1 after. 1979: City zoning ordinance, A-2 district, 50% open space. Before and after SB840: 29 and 145 apartments per acre, 40% open space used for an interior lot (Appendix B density table, A-2 apartments).</p>`;
  box.innerHTML=html;
  [['#lfM',v=>md=v],['#lfL',v=>li=v],['#lfN',v=>ni=v]].forEach(([q,f])=>box.querySelectorAll(q+' button').forEach(b=>b.onclick=()=>{f(+b.dataset.i);go()}));
 };go()}

function drawV(st,box){ // st: step spec
 const v=st.v;let h='';
 if(v.t=='lotfit'){lotfit(box,st);return}
 const head=`<div class="ttl">${st.title||''}</div>${st.sub?`<div class="sub">${st.sub}</div>`:''}`;
 if(v.t=='tabs'){h=`<div class="ttl">${st.title}</div><div class="pills tabs" id="tb_${box.id}">${v.tabs.map((t,i)=>`<button data-i="${i}" class="${i==0?'on':''}">${t.l}</button>`).join('')}</div><div class="tbody"></div>`;box.innerHTML=h;
  const go=i=>{box.querySelector('.tbody').innerHTML=line(v.tabs[i].s);box.querySelectorAll('.tabs button').forEach((b,k)=>b.classList.toggle('on',k==i))};go(0);box.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>go(+b.dataset.i));return}
 if(v.t=='stats')h=head+stats(v);else h=head+STAGE_FN[v.t](v);
 if(st.leg)h+=`<div class="legend">${st.leg.map(l=>`<span><i style="background:${CL[l[0]]}"></i>${l[1]}</span>`).join('')}</div>`;
 if(v.t=='dumb')h+=''; box.innerHTML=h}
function buildStop(S){
 const sec=document.createElement('section');sec.className='sec stop';sec.id=S.id;
 sec.innerHTML=`<div class="wrap"><div class="band" style="background:var(--${S.col})"></div><div class="stopbar"><span class="num">${S.n}</span><div><span class="sticker">${S.tag}</span><h2>${S.place}</h2><p class="q">${S.q}</p></div></div><div class="scrolly"><div class="steps"></div><div class="card stage"></div></div></div>`;
 const steps=sec.querySelector('.steps'),stage=sec.querySelector('.stage');stage.id='st_'+S.id;
 S.steps.forEach((st,i)=>{const d=document.createElement('div');d.className='step';d.innerHTML=`<div class="card"><span class="no">${S.n} · ${i+1} OF ${S.steps.length}</span><h3>${st.h}</h3>${st.p}</div>`;steps.appendChild(d)});
 $('stops').appendChild(sec);
 let cur=-1;const set=i=>{if(i==cur)return;cur=i;steps.querySelectorAll('.step').forEach((d,k)=>d.classList.toggle('on',k==i));drawV(S.steps[i],stage)};
 set(0);
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)set([...steps.children].indexOf(e.target))}),{rootMargin:MOB?'-72% 0px -8% 0px':'-40% 0px -45% 0px'});
 [...steps.children].forEach(d=>io.observe(d));
 if(S.after)sec.querySelector('.wrap').appendChild(S.after());
}
STOPS.forEach(buildStop);

/* ===== hero map ===== */
const GEO={elpaso:[31.76,-106.49,'El Paso'],austin:[30.27,-97.74,'Austin'],otr:[39.10,-84.51,'Cincinnati'],phl:[39.95,-75.17,'Philadelphia'],mpls:[44.98,-93.27,'Minneapolis'],sea:[47.61,-122.33,'Seattle']};
const OUT=[[48.9,-123],[49,-95],[48.5,-93],[47.5,-90],[46.7,-84.5],[45.8,-83.5],[43.6,-82.5],[42.9,-82.4],[42,-83.1],[41.7,-81],[42.5,-79],[43.3,-79],[43.6,-76.5],[45,-74.7],[45,-71.5],[47.3,-69],[47.4,-68],[45.3,-67],[44.5,-67],[43.5,-70.3],[42,-70.5],[41.5,-70],[41.2,-72],[40.5,-74],[39,-74.8],[38,-75.3],[37,-76],[35.2,-75.5],[34.5,-77],[33,-79],[32,-80.8],[30.7,-81.4],[28.5,-80.5],[25.5,-80.3],[25.3,-81.1],[27,-82.5],[29,-83],[30,-84],[29.9,-85.5],[30.3,-87],[30.2,-89.5],[29.2,-90],[29.5,-92],[29.7,-93.8],[28.5,-96.5],[26,-97.2],[26,-99.2],[27.5,-99.5],[29,-100.8],[29.8,-102.3],[29.5,-103.2],[31,-104.5],[31.8,-106.5],[31.3,-108.2],[31.3,-111],[32.5,-114.8],[32.5,-117.1],[34.4,-120.5],[36.6,-121.9],[38,-123],[40.4,-124.4],[42,-124.2],[46.2,-124],[48.4,-124.7]];
(function(){const P=(la,lo)=>[24+(lo+125)/59*590,16+(50-la)/25.5*250];const ids=STOPS.map(s=>s.id),pts=ids.map(i=>P(GEO[i][0],GEO[i][1]));
 let o=`<path d="M${OUT.map(p=>P(p[0],p[1]).join(' ')).join('L')}Z" fill="${PA.gold}" stroke="#111" stroke-width="3" stroke-linejoin="round"/>`;let path='';
 for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],mx=(a[0]+b[0])/2,my=Math.min(a[1],b[1])-40-Math.abs(a[0]-b[0])*.12;const d=`M${a[0]} ${a[1]}Q${mx} ${my} ${b[0]} ${b[1]}`;path+=(i==1?d:d.replace(/^M[\d.]+ [\d.]+/,''));o+=`<path d="${d}" fill="none" stroke="#111" stroke-width="2.5" stroke-dasharray="2 7" stroke-linecap="round"/>`}
 ids.forEach((id,i)=>{const [x,y]=pts[i],lab=GEO[id][2],dx=id=='phl'?10:id=='otr'?-10:id=='elpaso'?-8:10,an=id=='otr'||id=='elpaso'?'end':'start',dy=id=='phl'?20:id=='otr'?18:id=='sea'?-12:id=='mpls'?-12:id=='elpaso'?22:18;
  o+=`<a href="#${id}"><circle cx="${x}" cy="${y}" r="14" fill="#fff" stroke="#111" stroke-width="3"/>`+`<text x="${x}" y="${y+5}" text-anchor="middle" style="font:400 13px 'Archivo Black'">${i+1}</text>`+`<text x="${x+dx}" y="${y+dy}" text-anchor="${an}" style="font:700 11px 'IBM Plex Mono';text-transform:uppercase;paint-order:stroke;stroke:#fce083;stroke-width:4px">${lab}</text></a>`});
 o+=`<g><path d="M-14 6L16 -1L-14 -10L-8 -2Z" fill="${CL.orange}" stroke="#111" stroke-width="2.5"><animateMotion dur="16s" repeatCount="indefinite" rotate="auto" path="${path}"/></path></g>`;
 $('heromap').innerHTML=o})();

/* ===== zooming out + prices ===== */
$('across1').innerHTML=rings({items:[{l:'El Paso',v:97,c:'green'},{l:'Albuquerque',v:96,c:'green'},{l:'Austin',v:90,c:'green'},{l:'Tucson',v:86,c:'blue'},{l:'Houston',v:77,c:'blue'},{l:'Minneapolis\n(Hennepin)',v:74,c:'orange'}]});
$('across2').innerHTML=dumb({rows:[{l:'Philadelphia',a:.14,b:1.09},{l:'Houston',a:.13,b:.67},{l:'Tucson',a:.61,b:1.11},{l:'Minneapolis\n(Hennepin)',a:.92,b:1.58},{l:'All seven\ncounties',a:.27,b:1.0}],names:[{n:'Multifamily up <5 pts',c:'orange'},{n:'Up 10+ pts',c:'green'}],xr:[0,2],step:.5,unit:'',L:120,lw:200,rh:56})+'<p class="note" style="margin:6px 2px 0">Persons per household fell more where multifamily rose: consistent with housing pressure absorbed inside existing homes where it could not be added. Seven counties, 214 and 96 tracts.</p>';
const MONEY={ep:{l:'El Paso (30 changed tracts)',s:{x:OTR,ymax:180,step:45,unit:'%',ref:100,refl:'County = 100',R:132,between:[0,1],betweenC:'gold',series:[{n:'Rent',c:'orange',v:[165.3,118.9,105.7,99.2,89.6,88.1]},{n:'Income',c:'blue',v:[117.4,99.9,88.4,80.3,73.0,72.0]},{n:'Home value',c:'green',v:[94.5,83.4,78.1,73.2,71.9,69.8]}]},note:'Median tract, relative to the county (= 100), among the 30 tracts where income fell and renting rose.'},
 otr:{l:'Over-the-Rhine',s:{x:OTR,ymax:180,step:45,unit:'%',ref:100,refl:'County = 100',R:132,series:[{n:'Rent',c:'orange',v:[58,48,43,50,65,84]},{n:'Income',c:'blue',v:[28,23,16,23,37,73]},{n:'Home value',c:'green',v:[39,17,37,null,91,162]}]},note:'Four tracts vs. Hamilton County. The 2000 home value is missing from the source.'}};
(function(){const tb=$('moneyTabs'),box=$('moneyChart');const go=k=>{box.innerHTML=line(MONEY[k].s)+`<p class="note">${MONEY[k].note}</p>`;tb.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.k==k))};
 tb.innerHTML=Object.keys(MONEY).map((k,i)=>`<button data-k="${k}" class="${i?'':'on'}">${MONEY[k].l}</button>`).join('');tb.querySelectorAll('button').forEach(b=>b.onclick=()=>go(b.dataset.k));go('ep');
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){go(tb.querySelector('.on').dataset.k);io.disconnect()}}),{threshold:.3});io.observe(box)})();

/* ===== nav, tooltip, map link ===== */
buildLife();
(function(){const chips=[...document.querySelectorAll('.nav .chip')],secs=chips.map(c=>document.getElementById(c.dataset.k));
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){const k=e.target.id;let hit=false;chips.forEach(c=>{const on=c.dataset.k==k;c.classList.toggle('on',on);if(on){hit=true;c.scrollIntoView({block:'nearest',inline:'center'})}else c.classList.toggle('seen',!hit&&false)});}}),{rootMargin:'-45% 0px -50% 0px'});secs.forEach(s=>s&&io.observe(s))})();
const tip=$('tip');document.addEventListener('mousemove',e=>{const t=e.target.closest&&e.target.closest('[data-tip]');if(t){tip.textContent=t.dataset.tip;tip.style.opacity=1;tip.style.left=Math.min(innerWidth-250,e.clientX+14)+'px';tip.style.top=(e.clientY+14)+'px'}else tip.style.opacity=0});
document.addEventListener('click',e=>{const a=e.target.closest('[data-open-map]');if(a){e.preventDefault();const m=$('map');m.scrollIntoView();const b=m.querySelector('button');b&&b.click()}});

document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-tip]');if(t&&MOB){tip.textContent=t.dataset.tip;tip.style.opacity=1;tip.style.left='12px';tip.style.top=(Math.max(70,e.clientY-60))+'px';clearTimeout(window._tt);window._tt=setTimeout(()=>tip.style.opacity=0,2200)}});
