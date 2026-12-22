/* ===== helpers ===== */
const $=id=>document.getElementById(id);
const CL={blue:'#4361ee',orange:'#f0653a',green:'#0e8f5e',gold:'#f2b705',gray:'#8a857a',lav:'#8f6fd6',ink:'#111',red:'#c2331a'};
const PA={blue:'#dde3ff',orange:'#f5b4a6',green:'#bfe8d8',gold:'#fce083',gray:'#e6e0d0',lav:'#d8c7f0'};
const MOB=innerWidth<=900,W=MOB?400:620;
const ea=s=>String(s).replace(/"/g,'&quot;');
const fmt=v=>Math.abs(v)>=1000?v.toLocaleString('en-US'):(Math.round(v*10)/10).toString();
function T(x,y,s,o={}){const ls=String(s).split('\n');return `<text x="${x}" y="${y}" class="${o.c||'tl'}"${o.a?` text-anchor="${o.a}"`:''}${o.f?` fill="${o.f}"`:''}${o.r?` transform="rotate(${o.r} ${x} ${y})"`:''}>${ls.map((l,i)=>i?`<tspan x="${x}" dy="${o.lh||13}">${l}</tspan>`:l).join('')}</text>`}
const svg=(h,inner)=>`<svg class="ch" viewBox="0 0 ${W} ${h}" role="img">${inner}</svg>`;
const tipA=s=>s?` data-tip="${ea(s)}"`:'';
function spread(items,gap,lo,hi){ // items: [{y,...}] -> adjusted y with min gap
  const a=items.slice().sort((p,q)=>p.y-q.y);for(let i=1;i<a.length;i++)if(a[i].y-a[i-1].y<gap)a[i].y=a[i-1].y+gap;
  const ov=a.length&&a[a.length-1].y-hi;if(ov>0)a.forEach(o=>o.y-=ov);return a}

/* ===== line / area ===== */
function line(sp){
  const H=sp.h||(MOB?300:330),L=MOB?42:50,R=MOB?Math.min(sp.R||132,112):(sp.R||132),Tp=30,B=38,n=sp.x.length,y0=sp.ymin||0,y1=sp.ymax,u=sp.unit||'';
  const px=i=>L+(W-L-R)*i/(n-1),py=v=>Tp+(H-Tp-B)*(1-(v-y0)/(y1-y0));let o='';
  (sp.bands||[]).forEach(b=>{o+=`<rect x="${px(b.a)-10}" y="${Tp}" width="${px(b.b)-px(b.a)+20}" height="${H-Tp-B}" fill="${PA[b.c]}" opacity=".6"/>`+T(px(b.a)-4,Tp+14,b.l,{c:'tm'})});
  const st=sp.step||(y1-y0)/4;for(let v=y0;v<=y1+1e-9;v+=st)o+=`<line class="gr" x1="${L}" x2="${W-R}" y1="${py(v)}" y2="${py(v)}"/>`+T(L-8,py(v)+4,fmt(v)+u,{a:'end'});
  o+=`<line class="ax" x1="${L}" x2="${W-R}" y1="${py(y0)}" y2="${py(y0)}"/>`;
  sp.x.forEach((l,i)=>o+=T(px(i),H-14,l,{a:'middle'}));
  if(sp.ref!=null)o+=`<line x1="${L}" x2="${W-R+8}" y1="${py(sp.ref)}" y2="${py(sp.ref)}" stroke="#111" stroke-width="1.5" stroke-dasharray="5 4"/>`+T(W-R+12,py(sp.ref)+4,sp.refl||'',{c:'tm'});
  (sp.marks||[]).forEach(m=>{const x=px(m.i);o+=`<line x1="${x}" x2="${x}" y1="${Tp}" y2="${py(y0)}" stroke="#111" stroke-width="2" stroke-dasharray="3 3"/><rect x="${x-4}" y="${Tp-16}" width="${m.l.length*6.6+10}" height="17" fill="#111"/>`+T(x+1,Tp-3,m.l,{f:'#fff',c:'tb'}).replace('class="tb"','class="tm" style="fill:#fff"')});
  if(sp.between){const [a,b]=sp.between.map(k=>sp.series[k]);const idx=a.v.map((_,i)=>i).filter(i=>a.v[i]!=null&&b.v[i]!=null);
    o+=`<polygon class="fadein" points="${idx.map(i=>px(i)+','+py(a.v[i])).join(' ')} ${idx.slice().reverse().map(i=>px(i)+','+py(b.v[i])).join(' ')}" fill="${PA[sp.betweenC||'gold']}" opacity=".7"/>`}
  const labs=[];
  sp.series.forEach((s,k)=>{let d='',pen=false,first=null,last=null;
    s.v.forEach((v,i)=>{if(v==null){pen=false;return}d+=(pen?'L':'M')+px(i)+' '+py(v);pen=true;if(first==null)first=i;last=i});
    if(sp.area&&k==0){o+=`<path class="fadein" d="${d}L${px(last)} ${py(y0)}L${px(first)} ${py(y0)}Z" fill="${PA[s.c]}" opacity=".85"/>`}
    o+=`<path class="draw" pathLength="1" d="${d}" fill="none" stroke="${CL[s.c]}" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round" style="animation-delay:${k*.15}s"/>`;
    s.v.forEach((v,i)=>{if(v!=null)o+=`<circle class="pop" style="animation-delay:${.5+i*.08}s" cx="${px(i)}" cy="${py(v)}" r="6.5" fill="#fff" stroke="#111" stroke-width="2.5"${tipA(`${s.n}, ${sp.x[i]}: ${fmt(v)}${u}`)}/>`});
    labs.push({y:py(s.v[last]),s,v:s.v[last]})});
  spread(labs,sp.series.length>1?17:0,Tp+8,H-B).forEach(l=>{o+=`<rect x="${W-R+14}" y="${l.y-9}" width="11" height="11" fill="${CL[l.s.c]}" stroke="#111" stroke-width="2"/>`+T(W-R+30,l.y+1,l.s.n.replace(/ \(.*\)/,''),{c:'tb'}).replace(/<tspan/g,'<tspan')});
  return svg(H,o)}

/* ===== slope (tract spaghetti) ===== */
function slope(sp){
  const H=(sp.h||380)+(MOB?64:0),xa=MOB?96:140,xb=MOB?W-70:W-200,Tp=46,B=MOB?98:34,lo=sp.lo,hi=sp.hi,py=v=>Tp+(H-Tp-B)*(1-(v-lo)/(hi-lo));let o='';
  [lo,100,hi].forEach(v=>{if(v>=lo&&v<=hi)o+=`<line class="gr" x1="${xa-30}" x2="${xb+30}" y1="${py(v)}" y2="${py(v)}" ${v==100?'style="stroke:#111;stroke-dasharray:5 4"':''}/>`});
  o+=T(xa-34,py(100)+4,'100',{a:'end'})+T(xa-34,py(100)+17,'county',{a:'end',c:'tm'});
  o+=T(xa,Tp-24,sp.la,{a:'middle',c:'tb'})+T(xb,Tp-24,sp.lb,{a:'middle',c:'tb'});
  o+=`<line class="ax" x1="${xa}" x2="${xa}" y1="${Tp-10}" y2="${H-B}"/><line class="ax" x1="${xb}" x2="${xb}" y1="${Tp-10}" y2="${H-B}"/>`;
  sp.items.forEach((it,i)=>{const dn=it.b<it.a;o+=`<line class="fadein" style="animation-delay:${i*.02}s" x1="${xa}" y1="${py(it.a)}" x2="${xb}" y2="${py(it.b)}" stroke="${dn?CL.orange:CL.green}" stroke-width="2.5" opacity=".55" data-tip="${ea(`${Math.round(it.a)} → ${Math.round(it.b)} (county = 100)`)}"/>`});
  const m=sp.med;o+=`<line class="draw" pathLength="1" x1="${xa}" y1="${py(m[0])}" x2="${xb}" y2="${py(m[1])}" stroke="#111" stroke-width="6"/><circle cx="${xa}" cy="${py(m[0])}" r="7" fill="${CL.gold}" stroke="#111" stroke-width="3"/><circle cx="${xb}" cy="${py(m[1])}" r="7" fill="${CL.gold}" stroke="#111" stroke-width="3"/>`;
  o+=T(xa-14,py(m[0])-12,Math.round(m[0]),{a:'end',c:'tb'})+T(xb+16,py(m[1])+4,Math.round(m[1])+'  median',{c:'tb'});
  if(MOB)o+=`<rect x="${W/2-120}" y="${H-80}" width="240" height="62" fill="${PA.orange}" stroke="#111" stroke-width="2.5"/>`+T(W/2,H-48,sp.k1,{c:'big',a:'middle'}).replace('class="big"','class="big" style="font-size:26px"')+T(W/2,H-30,sp.k2,{c:'tm',a:'middle'});
  else o+=`<rect x="${xb+36}" y="${Tp+6}" width="${W-xb-40}" height="76" fill="${PA.orange}" stroke="#111" stroke-width="2.5"/>`+T(xb+46,Tp+38,sp.k1,{c:'big'}).replace('class="big"','class="big" style="font-size:21px"')+T(xb+46,Tp+58,sp.k2,{c:'tm',lh:12});
  return svg(H,o)}

/* ===== scatter ===== */
function scatter(sp){
  const H=sp.h||390,L=56,R=20,Tp=18,B=50,[x0,x1]=sp.xr,[y0,y1]=sp.yr,px=v=>L+(W-L-R)*(v-x0)/(x1-x0),py=v=>Tp+(H-Tp-B)*(1-(v-y0)/(y1-y0));let o='';
  (sp.zones||[]).forEach(z=>{o+=`<rect x="${px(z.x0)}" y="${py(z.y1)}" width="${px(z.x1)-px(z.x0)}" height="${py(z.y0)-py(z.y1)}" fill="${PA[z.c]}" opacity=".75"/>`+T(px(z.x0)+6,py(z.y1)+14,z.l,{c:'tm',lh:12})});
  for(let v=Math.ceil(x0/10)*10;v<=x1;v+=10)o+=`<line class="gr" x1="${px(v)}" x2="${px(v)}" y1="${Tp}" y2="${H-B}"/>`+T(px(v),H-B+16,v,{a:'middle'});
  for(let v=Math.ceil(y0/10)*10;v<=y1;v+=10)o+=`<line class="gr" x1="${L}" x2="${W-R}" y1="${py(v)}" y2="${py(v)}"/>`+T(L-8,py(v)+4,v,{a:'end'});
  o+=`<line class="ax" x1="${L}" x2="${W-R}" y1="${py(0)}" y2="${py(0)}"/><line class="ax" x1="${px(0)}" x2="${px(0)}" y1="${Tp}" y2="${H-B}"/>`;
  o+=T((L+W-R)/2,H-8,sp.xl,{a:'middle',c:'tb'})+T(14,(Tp+H-B)/2,sp.yl,{a:'middle',c:'tb',r:-90});
  if(sp.diag)o+=`<line x1="${px(Math.max(x0,y0))}" y1="${py(Math.max(x0,y0))}" x2="${px(Math.min(x1,y1))}" y2="${py(Math.min(x1,y1))}" stroke="#111" stroke-width="1.5" stroke-dasharray="5 4"/>`+T(px(Math.min(x1,y1))-4,py(Math.min(x1,y1))+18,'equal change',{a:'end',c:'tm'});
  sp.pts.forEach((p,i)=>{o+=`<circle class="pop" style="animation-delay:${i*.015}s" cx="${px(p.x)}" cy="${py(p.y)}" r="7" fill="${CL[p.c]}" stroke="#111" stroke-width="2"${tipA(p.t)}/>`});
  return svg(H,o)}

/* ===== house-icon grid ===== */
function houses(sp){
  const cols=sp.cols||10,cell=Math.round((sp.cell||25)*(MOB?.7:1)),tot=sp.total||100,rows=Math.ceil(tot/cols),gw=cols*cell,gap=MOB?30:50,n=sp.groups.length,x0=(W-(n*gw+(n-1)*gap))/2;let o='',id=0;
  const gl=(x,y,s,f,st)=>`<path d="M${x+s*.1} ${y+s*.5}L${x+s*.5} ${y+s*.08}L${x+s*.9} ${y+s*.5}V${y+s*.92}H${x+s*.1}Z" fill="${f}" stroke="${st}" stroke-width="2" stroke-linejoin="round"/>`;
  sp.groups.forEach((g,gi)=>{const gx=x0+gi*(gw+gap);o+=T(gx,16,g.l,{c:'tb'});
    for(let k=0;k<tot;k++){const c=k%cols,r=Math.floor(k/cols),x=gx+c*cell,y=28+r*cell,s=cell-4;
      if(k+1<=Math.floor(g.n))o+=`<g class="pop" style="animation-delay:${k*.012}s">${gl(x,y,s,CL[g.c],'#111')}</g>`;
      else if(k<g.n){const f=g.n-k;id++;o+=gl(x,y,s,PA.gray,'#9b958a')+`<clipPath id="hc${id}${gi}"><rect x="${x}" y="${y}" width="${s*f}" height="${s}"/></clipPath><g clip-path="url(#hc${id}${gi})">${gl(x,y,s,CL[g.c],'#111')}</g>`}
      else o+=gl(x,y,s,'#f0ebdd','#b9b3a5')}
    const yy=28+rows*cell+34;o+=`<text x="${gx}" y="${yy}" class="big" style="fill:${CL[g.c]==CL.gold?'#111':CL[g.c]}">${g.n}</text>`+T(gx,yy+16,g.s,{c:'tm'})});
  return svg(28+rows*cell+62,o)}

/* ===== lollipop (horizontal) ===== */
function lolly(sp){
  const rh=sp.rh||54,L=MOB?Math.min(sp.L||170,150):(sp.L||170),R=MOB?56:70,Tp=14,H=Tp+sp.rows.length*rh+34,px=v=>L+(W-L-R)*v/sp.max;let o='';
  for(let v=0;v<=sp.max;v+=sp.step)o+=`<line class="gr" x1="${px(v)}" x2="${px(v)}" y1="${Tp}" y2="${H-26}"/>`+T(px(v),H-10,v+(sp.unit||''),{a:'middle'});
  sp.rows.forEach((r,i)=>{const y=Tp+i*rh+rh/2;o+=T(L-12,y+4,r.l,{a:'end',c:'tx',lh:14}).replace(/y="[\d.]+"/,`y="${y+(r.l.includes('\n')?-2:4)}"`)+`<line class="draw" pathLength="1" x1="${px(0)}" x2="${px(r.v)}" y1="${y}" y2="${y}" stroke="#111" stroke-width="3" style="animation-delay:${i*.12}s"/><circle class="pop" style="animation-delay:${.5+i*.12}s" cx="${px(r.v)}" cy="${y}" r="13" fill="${CL[r.c]}" stroke="#111" stroke-width="3"${tipA(r.l.replace('\n',' ')+': '+r.v+(sp.unit||''))}/>`+T(px(r.v)+22,y+5,r.v+(sp.unit||''),{c:'tb'})});
  return svg(H,o)}

/* ===== dumbbell ===== */
function dumb(sp){ // rows:[{l,a,b}] a->b; or rows:[{l,a,b}] with sp.names
  const rh=sp.rh||56,L=MOB?Math.min(sp.L||160,130):(sp.L||160),R=MOB?36:30,Tp=MOB?16+sp.names.length*20:34,H=Tp+sp.rows.length*rh+30,[x0,x1]=sp.xr,px=v=>L+(W-L-R)*(v-x0)/(x1-x0);let o='';
  const st=sp.step||10;for(let v=Math.ceil(x0/st)*st;v<=x1;v+=st)o+=`<line class="gr" x1="${px(v)}" x2="${px(v)}" y1="${Tp-8}" y2="${H-24}"/>`+T(px(v),H-8,v+(sp.unit||''),{a:'middle'});
  if(x0<0)o+=`<line class="ax" x1="${px(0)}" x2="${px(0)}" y1="${Tp-8}" y2="${H-24}"/>`;
  o+=`<g>${sp.names.map((n,i)=>{const x=MOB?14:L+i*(sp.lw||150)+6,y=MOB?12+i*20:12;return `<circle cx="${x}" cy="${y}" r="7" fill="${CL[n.c]}" stroke="#111" stroke-width="2.5"/>`+T(x+12,y+4,n.n,{c:'tb'})}).join('')}</g>`;
  sp.rows.forEach((r,i)=>{const y=Tp+i*rh+rh/2,a=px(r.a),b=px(r.b);o+=T(L-12,y+(r.l.includes('\n')?-2:4),r.l,{a:'end',c:'tx',lh:14})+`<line class="draw" pathLength="1" x1="${a}" y1="${y}" x2="${b}" y2="${y}" stroke="#111" stroke-width="5" style="animation-delay:${i*.1}s"/>`+
   `<circle class="pop" style="animation-delay:${.3+i*.1}s" cx="${a}" cy="${y}" r="11" fill="${CL[sp.names[0].c]}" stroke="#111" stroke-width="3"${tipA(`${r.l.replace('\n',' ')}, ${sp.names[0].n}: ${r.a}${sp.unit||''}`)}/><circle class="pop" style="animation-delay:${.5+i*.1}s" cx="${b}" cy="${y}" r="11" fill="${CL[sp.names[1].c]}" stroke="#111" stroke-width="3"${tipA(`${r.l.replace('\n',' ')}, ${sp.names[1].n}: ${r.b}${sp.unit||''}`)}/>`+
   T(Math.min(a,b)-16,y+4,r.a<=r.b?r.a:r.b,{a:'end',c:'tm'}).replace('class="tm"','class="tm" style="display:none"')+T(a+(a<b?-16:16),y-16,r.a+(sp.unit||''),{a:a<b?'end':'start',c:'tb'})+T(b+(a<b?16:-16),y-16,r.b+(sp.unit||''),{a:a<b?'start':'end',c:'tb'})});
  return svg(H,o)}

/* ===== bubble matrix ===== */
function bubbles(sp){
  const L=MOB?128:170,Tp=44,rh=sp.rh||(MOB?84:100),H=Tp+sp.rows.length*rh+14,cw=(W-L-20)/sp.cols.length,mx=Math.max(...sp.rows.flatMap(r=>r.v)),rmax=Math.min(rh/2-6,cw/2-6);let o='';
  sp.cols.forEach((c,j)=>o+=T(L+cw*(j+.5),22,c,{a:'middle',c:'tb'}));
  sp.rows.forEach((r,i)=>{const y=Tp+i*rh+rh/2;o+=`<line class="gr" x1="14" x2="${W-6}" y1="${Tp+i*rh}" y2="${Tp+i*rh}"/>`+T(L-14,y-2,r.l,{a:'end',c:'tx',lh:14});
    r.v.forEach((v,j)=>{const rad=Math.max(3,rmax*Math.sqrt(v/mx));o+=`<circle class="pop" style="animation-delay:${(i*3+j)*.08}s" cx="${L+cw*(j+.5)}" cy="${y}" r="${rad}" fill="${CL[r.c]}" fill-opacity=".9" stroke="#111" stroke-width="2.5"${tipA(`${r.l.replace('\n',' ')}, ${sp.cols[j]}: ${v.toLocaleString('en-US')} units`)}/>`+T(L+cw*(j+.5),y+(rad>26?5:-rad-5)+(rad>26?0:0),v.toLocaleString('en-US'),{a:'middle',c:'tb',f:rad>26?'#fff':'#111'})})});
  return svg(H,o)}

/* ===== unit squares ===== */
function squares(sp){
  const cols=sp.cols||10,cell=Math.round((sp.cell||16)*(MOB&&sp.groups.length>1?.72:MOB?.9:1)),n=sp.groups.length,gap=MOB?30:44;const gw=cols*cell;let x0=(W-(n*gw+(n-1)*gap))/2,o='',maxH=0;
  sp.groups.forEach((g,gi)=>{const gx=x0+gi*(gw+gap);o+=T(gx,14,g.l,{c:'tb'});let idx=0;const rows=Math.ceil(g.total/cols);maxH=Math.max(maxH,rows*cell);
    g.parts.forEach(p=>{for(let k=0;k<p.n;k++){const c=idx%cols,r=Math.floor(idx/cols);o+=`<rect class="pop" style="animation-delay:${idx*.006}s" x="${gx+c*cell}" y="${26+r*cell}" width="${cell-3}" height="${cell-3}" fill="${CL[p.c]}" stroke="#111" stroke-width="1.5"/>`;idx++}});
    for(;idx<g.total;idx++){const c=idx%cols,r=Math.floor(idx/cols);o+=`<rect x="${gx+c*cell}" y="${26+r*cell}" width="${cell-3}" height="${cell-3}" fill="#f0ebdd" stroke="#cfc9b9" stroke-width="1"/>`}
    const yy=26+rows*cell+30;o+=`<text x="${gx}" y="${yy}" class="big" style="fill:${CL[g.c]==CL.gold?'#111':CL[g.c]}">${g.big}</text>`+T(gx,yy+16,g.s,{c:'tm',lh:12})});
  return svg(26+maxH+74,o)}

/* ===== dot field ===== */
function dotfield(sp){
  const cols=sp.cols,n=sp.n,cell=(W-40)/cols,rows=Math.ceil(n/cols),H=rows*cell+80;let o='';
  for(let k=0;k<n;k++){const c=k%cols,r=Math.floor(k/cols);o+=`<circle cx="${20+c*cell+cell/2}" cy="${14+r*cell+cell/2}" r="${cell*.34}" fill="${sp.hl.includes(k)?CL.orange:'#cfc9b9'}"/>`}
  sp.hl.forEach(k=>{const c=k%cols,r=Math.floor(k/cols),x=20+c*cell+cell/2,y=14+r*cell+cell/2;o+=`<circle class="pop" cx="${x}" cy="${y}" r="${cell*.9}" fill="${CL.orange}" stroke="#111" stroke-width="3"/><line x1="${x}" y1="${y+cell}" x2="${x+40}" y2="${y+cell+30}" stroke="#111" stroke-width="2"/>`+T(x+44,y+cell+36,sp.hlabel,{c:'tb',lh:13})});
  o+=T(20,H-24,sp.cap,{c:'tm',lh:13});return svg(H+10,o)}

/* ===== connected scatter ===== */
function conn(sp){
  const H=sp.h||380,L=56,R=28,Tp=20,B=52,[x0,x1]=sp.xr,[y0,y1]=sp.yr,px=v=>L+(W-L-R)*(v-x0)/(x1-x0),py=v=>Tp+(H-Tp-B)*(1-(v-y0)/(y1-y0));let o='';
  for(let v=x0;v<=x1;v+=sp.xs)o+=`<line class="gr" x1="${px(v)}" x2="${px(v)}" y1="${Tp}" y2="${H-B}"/>`+T(px(v),H-B+16,v+(sp.xu||''),{a:'middle'});
  for(let v=y0;v<=y1;v+=sp.ys)o+=`<line class="gr" x1="${L}" x2="${W-R}" y1="${py(v)}" y2="${py(v)}"/>`+T(L-8,py(v)+4,v+(sp.yu||''),{a:'end'});
  o+=T((L+W-R)/2,H-8,sp.xl,{a:'middle',c:'tb'})+T(14,(Tp+H-B)/2,sp.yl,{a:'middle',c:'tb',r:-90});
  (sp.zones||[]).forEach(z=>o+=T(px(z.x),py(z.y),z.l,{a:'middle',c:'tm',lh:12,f:'#8a857a'}));
  sp.pts.forEach((p,i)=>{if(!i)return;const a=sp.pts[i-1];const ax=px(a.x),ay=py(a.y),bx=px(p.x),by=py(p.y),d=Math.hypot(bx-ax,by-ay),ux=(bx-ax)/d,uy=(by-ay)/d;
    o+=`<line class="draw" pathLength="1" x1="${ax}" y1="${ay}" x2="${bx-ux*10}" y2="${by-uy*10}" stroke="${CL[p.c||'blue']}" stroke-width="4.5" style="animation-delay:${i*.35}s"/><path class="fadein" style="animation-delay:${i*.35+.9}s" d="M${bx} ${by}L${bx-ux*16-uy*7} ${by-uy*16+ux*7}L${bx-ux*16+uy*7} ${by-uy*16-ux*7}Z" fill="#111"/>`});
  sp.pts.forEach((p,i)=>{o+=`<circle class="pop" style="animation-delay:${i*.35}s" cx="${px(p.x)}" cy="${py(p.y)}" r="${i==0||i==sp.pts.length-1?9:7}" fill="${i==sp.pts.length-1?CL.gold:'#fff'}" stroke="#111" stroke-width="3"${tipA(p.t)}/>`+T(px(p.x)+(p.dx??12),py(p.y)+(p.dy??-12),p.l,{c:'tb',a:p.a||'start'})});
  return svg(H,o)}

/* ===== timeline ===== */
function timeline(sp){
  const H=sp.h||200,L=40,R=40,px=v=>L+(W-L-R)*(v-sp.y0)/(sp.y1-sp.y0);let o=`<line x1="${L}" x2="${W-R}" y1="100" y2="100" stroke="#111" stroke-width="5"/>`;
  for(let y=sp.y0;y<=sp.y1;y++)o+=`<line x1="${px(y)}" x2="${px(y)}" y1="94" y2="106" stroke="#111" stroke-width="2"/>`+T(px(y),124,y,{a:'middle'});
  sp.ev.forEach((e,i)=>{const x=px(e.y),up=i%2==0;o+=`<g class="pop" style="animation-delay:${i*.3}s"><line x1="${x}" x2="${x}" y1="100" y2="${up?52:148}" stroke="#111" stroke-width="3"/><circle cx="${x}" cy="100" r="11" fill="${CL[e.c]}" stroke="#111" stroke-width="3"/><rect x="${x-82}" y="${up?4:148}" width="164" height="48" fill="${PA[e.c]}" stroke="#111" stroke-width="2.5"/>${T(x,up?22:166,e.l,{a:'middle',c:'tb',lh:13})}</g>`});
  return svg(H,o)}

/* ===== rings ===== */
function rings(sp){
  const n=sp.items.length,cols=3,cw=W/cols,rh=150,H=Math.ceil(n/cols)*rh+10;let o='';
  sp.items.forEach((it,i)=>{const cx=cw*(i%cols+.5),cy=Math.floor(i/cols)*rh+58,r=38,C=2*Math.PI*r;
    o+=`<circle cx="${cx}" cy="${cy}" r="${r}" fill="#fff" stroke="#e6e0d0" stroke-width="16"/><circle class="draw" pathLength="1" cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${CL[it.c||'green']}" stroke-width="16" transform="rotate(-90 ${cx} ${cy})" style="animation-delay:${i*.12}s;stroke-dasharray:${it.v/100} 1;stroke-dashoffset:0;animation:none"${tipA(it.l+': '+it.v+'%')}/><circle cx="${cx}" cy="${cy}" r="${r+8}" fill="none" stroke="#111" stroke-width="2.5"/><circle cx="${cx}" cy="${cy}" r="${r-8}" fill="none" stroke="#111" stroke-width="2.5"/>`+T(cx,cy+7,it.v+'%',{a:'middle',c:'tb'}).replace('class="tb"','class="tb" style="font-size:17px"')+T(cx,cy+r+28,it.l,{a:'middle',c:'tx',lh:13})});
  return svg(H+20,o)}

/* ===== stats ===== */
function stats(sp){return `<div class="statgrid">${sp.items.map((s,i)=>`<div class="sb ${s.c} rise" style="animation-delay:${i*.1}s"><b>${s.b}</b><span>${s.s}</span></div>`).join('')}</div>`}

/* ===== plan view: one street, a zoning line down its middle ===== */
function zoneline(sp){
 const m=10,cw=MOB?16:22,nb=3,per=8,lh=MOB?24:32,al=5,bw=(W-2*m-(nb-1)*cw)/nb,lw=bw/per,sh=MOB?28:34,top=MOB?44:40,sideH=2*lh+al;
 const yN=top,yStreet=yN+sideH+4,yS=yStreet+sh+8+4,hl=!!sp.hl,H=yS+sideH+(hl?(MOB?84:76):(MOB?40:34));
 let o='';
 // zone tints
 o+=`<rect x="${m}" y="${yN-4}" width="${W-2*m}" height="${sideH+8}" fill="${PA.green}" opacity=".55"/>`;
 o+=`<rect x="${m}" y="${yS-4}" width="${W-2*m}" height="${sideH+8}" fill="${PA.orange}" opacity=".55"/>`;
 // street and cross streets
 o+=`<rect x="${m}" y="${yStreet}" width="${W-2*m}" height="${sh+8}" fill="#fbf9f3" stroke="#111" stroke-width="2"/>`;
 for(let b=1;b<nb;b++){const x=m+b*bw+(b-1)*cw;o+=`<rect x="${x}" y="${yN-4}" width="${cw}" height="${sideH+8}" fill="#fbf9f3" stroke="#b9b3a5" stroke-width="1"/><rect x="${x}" y="${yS-4}" width="${cw}" height="${sideH+8}" fill="#fbf9f3" stroke="#b9b3a5" stroke-width="1"/>`}
 o+=`<rect x="${m+1}" y="${yStreet+1}" width="${W-2*m-2}" height="${sh+6}" fill="#fbf9f3"/>`;
 o+=T(m+6,yStreet+13,'STREET',{c:'tm'});
 // boundary down the street centreline
 const yb=yStreet+(sh+8)/2;
 o+=`<line x1="${m-4}" y1="${yb}" x2="${W-m+4}" y2="${yb}" stroke="${CL.red}" stroke-width="3.5" stroke-dasharray="10 6"/>`;
 o+=`<rect x="${W/2-(MOB?44:52)}" y="${yb-9}" width="${MOB?88:104}" height="18" fill="#fbf9f3" stroke="${CL.red}" stroke-width="2"/>`+T(W/2,yb+4,'ZONING LINE',{c:'tb',a:'middle',f:CL.red});
 // lots
 const hiN=new Set([4,17,29,41]),hiS=new Set([22]);let idN=0,idS=0;
 const side=(y0,rev,hs,col)=>{let k=0,out='';
  for(let r=0;r<2;r++){const row=rev?1-r:r;
   for(let b=0;b<nb;b++)for(let i=0;i<per;i++){const x=m+b*(bw+cw)+i*lw,y=y0+row*(lh+al*(row?1:0))+(row?0:0),n=k++;
    out+=`<rect x="${x}" y="${y}" width="${lw}" height="${lh}" fill="none" stroke="#b9b3a5" stroke-width=".8"/>`;
    const on=hl&&hs.has(n),ins=on?1.5:3;
    out+=`<rect${on?` class="pop" style="animation-delay:${.05*n/4}s"`:''} x="${x+ins}" y="${y+ins+1}" width="${lw-2*ins}" height="${lh-2*ins-1}" fill="${on?CL[col]:'#f0ebdd'}" stroke="${on?'#111':'#9b958a'}" stroke-width="${on?2:1}"/>`}}
  return out};
 o+=side(yN,false,hiN,'green')+side(yS,true,hiS,'orange');
 // zone labels
 o+=T(m,top-14,'APARTMENT ZONING',{c:'tb'})+T(m,yS+sideH+(MOB?16:18),'HOUSE OR DUPLEX ZONING',{c:'tb'});
 if(hl){const y=yS+sideH+(MOB?44:46);
  o+=`<text x="${m}" y="${y+14}" class="big" style="fill:${CL.green}">9</text>`+T(m+(MOB?26:30),y-2,'in 100 older homes\nhold 3+ units',{c:'tm',lh:12});
  o+=`<text x="${W/2+4}" y="${y+14}" class="big" style="fill:${CL.orange}">2</text>`+T(W/2+4+(MOB?26:30),y-2,'in 100 older homes\nhold 3+ units',{c:'tm',lh:12})}
 return svg(H,o)}


const BLK50={"w":1000,"h":684,"b":[{"d":"M932 0L1000 3L997 45L930 40Z","z":"c","n":330,"u":3,"oc":2,"rt":0,"rs":null,"bd":2,"rp":3,"bp":null,"rn":null,"va":null,"sf":null,"da":0.9},{"d":"M930 40L997 45L995 86L927 78Z","z":"r","n":350,"u":15,"oc":14,"rt":7,"rs":50,"bd":8,"rp":15,"bp":53,"rn":48.0,"va":6500.0,"sf":47,"da":4.7},{"d":"M927 78L995 86L993 127L924 121Z","z":"r","n":357,"u":40,"oc":36,"rt":20,"rs":56,"bd":27,"rp":37,"bp":73,"rn":37.0,"va":6076.0,"sf":40,"da":11.7},{"d":"M648 153L717 158L724 121L776 123L778 178L739 257L738 302L682 337L655 297L635 310Z","z":"a","n":373,"u":19,"oc":16,"rt":7,"rs":44,"bd":0,"rp":19,"bp":0,"rn":62.0,"va":14375.0,"sf":47,"da":0.8},{"d":"M778 156L776 123L860 126L875 145L823 181L816 171Z","z":"r","n":374,"u":23,"oc":23,"rt":11,"rs":48,"bd":1,"rp":23,"bp":4,"rn":58.0,"va":7750.0,"sf":52,"da":5.3},{"d":"M865 127L865 118L924 121L882 153L860 126Z","z":"r","n":375,"u":1,"oc":0,"rt":0,"rs":null,"bd":0,"rp":0,"bp":null,"rn":null,"va":null,"sf":null,"da":0.7},{"d":"M882 153L924 121L993 127L993 134L909 188Z","z":"r","n":376,"u":30,"oc":29,"rt":14,"rs":48,"bd":15,"rp":30,"bp":50,"rn":54.0,"va":10428.0,"sf":50,"da":6.7},{"d":"M988 182L930 220L909 188L993 134Z","z":"a","n":379,"u":36,"oc":35,"rt":18,"rs":51,"bd":7,"rp":35,"bp":20,"rn":46.0,"va":8541.0,"sf":47,"da":9.5},{"d":"M909 188L859 222L843 199L823 181L875 145Z","z":"r","n":380,"u":21,"oc":18,"rt":6,"rs":33,"bd":5,"rp":21,"bp":24,"rn":56.0,"va":8812.0,"sf":57,"da":5.5},{"d":"M816 171L765 282L738 302L739 257L778 178L778 156Z","z":"r","n":381,"u":18,"oc":17,"rt":4,"rs":24,"bd":2,"rp":18,"bp":11,"rn":65.0,"va":11636.0,"sf":72,"da":3.4},{"d":"M253 186L291 157L320 203L282 227Z","z":"a","n":406,"u":0,"oc":0,"rt":0,"rs":null,"bd":0,"rp":0,"bp":null,"rn":null,"va":null,"sf":null,"da":0.0},{"d":"M320 203L291 157L327 133L358 176Z","z":"a","n":407,"u":0,"oc":0,"rt":0,"rs":null,"bd":0,"rp":0,"bp":null,"rn":null,"va":null,"sf":null,"da":0.0},{"d":"M535 229L535 194L560 177L603 179L605 161L647 164L640 252L579 296Z","z":"r","n":408,"u":0,"oc":0,"rt":0,"rs":null,"bd":0,"rp":0,"bp":null,"rn":null,"va":null,"sf":null,"da":0.0},{"d":"M765 282L816 171L823 181L843 199L859 222Z","z":"r","n":409,"u":15,"oc":15,"rt":4,"rs":27,"bd":1,"rp":15,"bp":7,"rn":50.0,"va":17800.0,"sf":73,"da":3.4},{"d":"M804 257L909 188L930 220L828 294Z","z":"r","n":410,"u":39,"oc":39,"rt":3,"rs":8,"bd":1,"rp":39,"bp":3,"rn":129.0,"va":33419.0,"sf":92,"da":6.4},{"d":"M988 182L986 246L961 261L930 220Z","z":"a","n":412,"u":9,"oc":9,"rt":5,"rs":56,"bd":0,"rp":9,"bp":0,"rn":42.0,"va":null,"sf":44,"da":3.0},{"d":"M961 261L911 295L882 255L930 220Z","z":"a","n":413,"u":20,"oc":19,"rt":0,"rs":0,"bd":0,"rp":20,"bp":0,"rn":null,"va":33833.0,"sf":95,"da":5.6},{"d":"M282 227L320 203L343 238L306 263Z","z":"r","n":414,"u":0,"oc":0,"rt":0,"rs":null,"bd":0,"rp":0,"bp":null,"rn":null,"va":null,"sf":null,"da":0.0},{"d":"M282 227L245 251L216 210L253 186Z","z":"r","n":415,"u":0,"oc":0,"rt":0,"rs":null,"bd":0,"rp":0,"bp":null,"rn":null,"va":null,"sf":null,"da":0.0},{"d":"M116 227L78 253L54 216L92 192Z","z":"r","n":417,"u":7,"oc":7,"rt":0,"rs":0,"bd":0,"rp":7,"bp":0,"rn":null,"va":45428.0,"sf":100,"da":3.0},{"d":"M11 248L54 216L78 253L34 283Z","z":"r","n":429,"u":5,"oc":5,"rt":1,"rs":20,"bd":0,"rp":5,"bp":0,"rn":null,"va":29000.0,"sf":100,"da":1.9},{"d":"M78 253L153 204L194 220L182 241L105 293Z","z":"r","n":430,"u":4,"oc":4,"rt":0,"rs":null,"bd":0,"rp":4,"bp":null,"rn":null,"va":51250.0,"sf":null,"da":0.7},{"d":"M105 293L182 241L194 220L203 192L270 287L194 338L164 300L128 326L85 352Z","z":"r","n":431,"u":0,"oc":0,"rt":0,"rs":null,"bd":0,"rp":0,"bp":null,"rn":null,"va":null,"sf":null,"da":0.0},{"d":"M270 287L245 251L282 227L306 263Z","z":"n","n":432,"u":0,"oc":0,"rt":0,"rs":null,"bd":0,"rp":0,"bp":null,"rn":null,"va":null,"sf":null,"da":0.0},{"d":"M306 263L343 238L368 275L330 301Z","z":"n","n":433,"u":0,"oc":0,"rt":0,"rs":null,"bd":0,"rp":0,"bp":null,"rn":null,"va":null,"sf":null,"da":0.0},{"d":"M330 301L427 234L451 270L354 335Z","z":"r","n":434,"u":0,"oc":0,"rt":0,"rs":null,"bd":0,"rp":0,"bp":null,"rn":null,"va":null,"sf":null,"da":0.0},{"d":"M451 270L486 246L512 287L477 312Z","z":"r","n":435,"u":9,"oc":8,"rt":4,"rs":50,"bd":3,"rp":9,"bp":33,"rn":50.0,"va":14500.0,"sf":44,"da":3.6},{"d":"M512 287L553 258L579 296L536 324Z","z":"r","n":436,"u":18,"oc":18,"rt":8,"rs":44,"bd":4,"rp":18,"bp":22,"rn":48.0,"va":7857.0,"sf":56,"da":6.7},{"d":"M579 296L640 252L635 310L604 333Z","z":"r","n":437,"u":16,"oc":16,"rt":5,"rs":31,"bd":0,"rp":16,"bp":0,"rn":64.0,"va":8727.0,"sf":69,"da":5.4},{"d":"M738 302L804 257L828 294L737 351Z","z":"r","n":438,"u":21,"oc":21,"rt":1,"rs":5,"bd":0,"rp":21,"bp":0,"rn":null,"va":30300.0,"sf":95,"da":4.5},{"d":"M828 294L882 255L911 295L854 332Z","z":"a","n":439,"u":41,"oc":40,"rt":2,"rs":5,"bd":0,"rp":41,"bp":0,"rn":null,"va":29347.0,"sf":93,"da":10.8},{"d":"M854 332L804 367L778 325L828 294Z","z":"a","n":440,"u":17,"oc":17,"rt":3,"rs":18,"bd":0,"rp":17,"bp":0,"rn":100.0,"va":18641.0,"sf":82,"da":5.1},{"d":"M737 351L708 371L682 337L738 302Z","z":"a","n":441,"u":10,"oc":8,"rt":3,"rs":38,"bd":2,"rp":10,"bp":20,"rn":64.0,"va":19000.0,"sf":50,"da":4.0},{"d":"M682 337L643 365L616 324L655 297Z","z":"r","n":442,"u":17,"oc":17,"rt":9,"rs":53,"bd":8,"rp":17,"bp":47,"rn":47.0,"va":10000.0,"sf":47,"da":6.3},{"d":"M604 333L563 359L536 324L579 296Z","z":"r","n":443,"u":22,"oc":22,"rt":9,"rs":41,"bd":4,"rp":20,"bp":20,"rn":47.0,"va":8650.0,"sf":59,"da":8.6},{"d":"M536 324L503 344L477 312L512 287Z","z":"r","n":444,"u":14,"oc":14,"rt":6,"rs":43,"bd":3,"rp":14,"bp":21,"rn":60.0,"va":10500.0,"sf":57,"da":6.8},{"d":"M477 312L401 361L373 322L451 270Z","z":"r","n":445,"u":8,"oc":8,"rt":2,"rs":25,"bd":0,"rp":8,"bp":0,"rn":null,"va":13916.0,"sf":75,"da":1.5},{"d":"M330 301L298 324L270 287L306 263Z","z":"n","n":446,"u":0,"oc":0,"rt":0,"rs":null,"bd":0,"rp":0,"bp":null,"rn":null,"va":null,"sf":null,"da":0.0},{"d":"M78 253L105 293L26 345L0 306Z","z":"r","n":447,"u":13,"oc":13,"rt":0,"rs":0,"bd":0,"rp":13,"bp":0,"rn":null,"va":28583.0,"sf":100,"da":2.5},{"d":"M26 345L105 293L85 352L73 372L54 385Z","z":"r","n":461,"u":5,"oc":5,"rt":0,"rs":0,"bd":0,"rp":5,"bp":0,"rn":null,"va":28000.0,"sf":100,"da":1.4},{"d":"M128 326L164 300L194 338L155 363Z","z":"r","n":462,"u":7,"oc":7,"rt":6,"rs":86,"bd":1,"rp":7,"bp":14,"rn":null,"va":7583.0,"sf":100,"da":2.8},{"d":"M194 338L270 287L298 324L320 359L242 412Z","z":"r","n":463,"u":1,"oc":0,"rt":0,"rs":null,"bd":0,"rp":0,"bp":null,"rn":null,"va":null,"sf":null,"da":0.1},{"d":"M320 359L298 324L330 301L354 335Z","z":"n","n":464,"u":0,"oc":0,"rt":0,"rs":null,"bd":0,"rp":0,"bp":null,"rn":null,"va":null,"sf":null,"da":0.0},{"d":"M320 359L373 322L401 361L346 399Z","z":"r","n":465,"u":12,"oc":11,"rt":1,"rs":9,"bd":0,"rp":12,"bp":0,"rn":null,"va":11366.0,"sf":83,"da":3.2},{"d":"M401 361L477 312L503 344L424 399Z","z":"r","n":466,"u":21,"oc":21,"rt":4,"rs":19,"bd":2,"rp":21,"bp":10,"rn":82.0,"va":9966.0,"sf":81,"da":4.5},{"d":"M503 344L536 324L563 359L526 385Z","z":"r","n":467,"u":13,"oc":13,"rt":3,"rs":23,"bd":1,"rp":13,"bp":8,"rn":63.0,"va":9375.0,"sf":77,"da":5.8},{"d":"M563 359L616 324L643 365L588 403Z","z":"r","n":468,"u":28,"oc":27,"rt":11,"rs":41,"bd":5,"rp":27,"bp":19,"rn":56.0,"va":7754.0,"sf":57,"da":7.5},{"d":"M643 365L682 337L708 371L667 400Z","z":"r","n":469,"u":26,"oc":25,"rt":8,"rs":32,"bd":0,"rp":26,"bp":0,"rn":64.0,"va":14727.0,"sf":65,"da":10.5},{"d":"M667 400L737 351L778 325L804 367L694 438Z","z":"a","n":470,"u":28,"oc":28,"rt":20,"rs":71,"bd":1,"rp":28,"bp":4,"rn":81.0,"va":14750.0,"sf":29,"da":3.7},{"d":"M667 400L614 436L588 403L643 365Z","z":"r","n":471,"u":22,"oc":21,"rt":9,"rs":43,"bd":4,"rp":21,"bp":19,"rn":50.0,"va":10500.0,"sf":55,"da":6.8},{"d":"M588 403L554 424L526 385L563 359Z","z":"r","n":472,"u":16,"oc":15,"rt":7,"rs":47,"bd":4,"rp":16,"bp":25,"rn":57.0,"va":8333.0,"sf":50,"da":6.5},{"d":"M526 385L451 437L424 399L503 344Z","z":"r","n":473,"u":33,"oc":31,"rt":13,"rs":42,"bd":12,"rp":33,"bp":36,"rn":51.0,"va":12285.0,"sf":55,"da":6.4},{"d":"M424 399L372 432L346 399L401 361Z","z":"r","n":474,"u":25,"oc":25,"rt":10,"rs":40,"bd":1,"rp":25,"bp":4,"rn":59.0,"va":8500.0,"sf":60,"da":7.6},{"d":"M346 399L304 425L279 387L320 359Z","z":"r","n":475,"u":20,"oc":19,"rt":7,"rs":37,"bd":2,"rp":19,"bp":11,"rn":62.0,"va":8750.0,"sf":60,"da":7.4},{"d":"M219 377L181 401L155 363L194 338Z","z":"r","n":476,"u":8,"oc":8,"rt":2,"rs":25,"bd":0,"rp":8,"bp":0,"rn":null,"va":10375.0,"sf":75,"da":3.2},{"d":"M155 363L111 392L85 352L128 326Z","z":"a","n":477,"u":0,"oc":0,"rt":0,"rs":null,"bd":0,"rp":0,"bp":null,"rn":null,"va":null,"sf":null,"da":0.0},{"d":"M137 429L111 392L155 363L181 401Z","z":"r","n":488,"u":6,"oc":6,"rt":1,"rs":17,"bd":0,"rp":6,"bp":0,"rn":null,"va":16375.0,"sf":83,"da":2.1},{"d":"M181 401L219 377L242 412L206 434Z","z":"r","n":489,"u":7,"oc":7,"rt":0,"rs":0,"bd":0,"rp":7,"bp":0,"rn":null,"va":9316.0,"sf":100,"da":3.3},{"d":"M242 412L279 387L304 425L268 449Z","z":"r","n":490,"u":10,"oc":10,"rt":3,"rs":30,"bd":0,"rp":10,"bp":0,"rn":null,"va":11428.0,"sf":70,"da":4.3},{"d":"M304 425L346 399L372 432L331 459Z","z":"r","n":491,"u":8,"oc":7,"rt":5,"rs":71,"bd":2,"rp":7,"bp":29,"rn":50.0,"va":null,"sf":25,"da":3.2},{"d":"M372 432L424 399L451 437L397 470Z","z":"r","n":492,"u":18,"oc":18,"rt":10,"rs":56,"bd":0,"rp":18,"bp":0,"rn":54.0,"va":10333.0,"sf":44,"da":5.3},{"d":"M451 437L526 385L554 424L475 473Z","z":"r","n":493,"u":53,"oc":52,"rt":28,"rs":54,"bd":16,"rp":53,"bp":30,"rn":54.0,"va":8771.0,"sf":45,"da":10.7},{"d":"M554 424L588 403L614 436L578 459Z","z":"r","n":494,"u":27,"oc":27,"rt":22,"rs":81,"bd":8,"rp":27,"bp":30,"rn":68.0,"va":null,"sf":19,"da":13.4},{"d":"M614 436L667 400L694 438L638 473Z","z":"a","n":495,"u":23,"oc":22,"rt":13,"rs":59,"bd":4,"rp":23,"bp":17,"rn":68.0,"va":null,"sf":39,"da":6.6},{"d":"M638 473L602 496L578 459L614 436Z","z":"a","n":496,"u":2,"oc":0,"rt":0,"rs":null,"bd":0,"rp":0,"bp":null,"rn":null,"va":null,"sf":null,"da":0.9},{"d":"M578 459L500 511L475 473L554 424Z","z":"a","n":497,"u":46,"oc":46,"rt":26,"rs":57,"bd":6,"rp":46,"bp":13,"rn":54.0,"va":8000.0,"sf":43,"da":9.6},{"d":"M451 437L475 473L424 509L397 470Z","z":"r","n":498,"u":30,"oc":30,"rt":14,"rs":47,"bd":6,"rp":30,"bp":20,"rn":56.0,"va":9227.0,"sf":53,"da":8.8},{"d":"M397 470L356 498L331 459L372 432Z","z":"r","n":499,"u":30,"oc":29,"rt":17,"rs":59,"bd":10,"rp":30,"bp":33,"rn":47.0,"va":7928.0,"sf":40,"da":11.5},{"d":"M331 459L293 483L268 449L304 425Z","z":"r","n":500,"u":0,"oc":0,"rt":0,"rs":null,"bd":0,"rp":0,"bp":null,"rn":null,"va":null,"sf":null,"da":0.0},{"d":"M268 449L230 473L206 434L242 412Z","z":"r","n":501,"u":23,"oc":23,"rt":19,"rs":83,"bd":0,"rp":22,"bp":0,"rn":56.0,"va":8000.0,"sf":17,"da":9.8},{"d":"M206 434L161 463L137 429L181 401Z","z":"r","n":502,"u":21,"oc":21,"rt":11,"rs":52,"bd":0,"rp":20,"bp":0,"rn":45.0,"va":10125.0,"sf":48,"da":8.2},{"d":"M186 501L161 463L206 434L230 473Z","z":"r","n":513,"u":13,"oc":13,"rt":5,"rs":38,"bd":0,"rp":13,"bp":0,"rn":51.0,"va":9750.0,"sf":62,"da":4.6},{"d":"M230 473L268 449L293 483L256 510Z","z":"r","n":514,"u":24,"oc":24,"rt":16,"rs":67,"bd":2,"rp":24,"bp":8,"rn":57.0,"va":9000.0,"sf":33,"da":10.3},{"d":"M293 483L331 459L356 498L320 524Z","z":"a","n":515,"u":1,"oc":0,"rt":0,"rs":null,"bd":0,"rp":0,"bp":null,"rn":null,"va":null,"sf":null,"da":0.4},{"d":"M356 498L397 470L424 509L382 535Z","z":"r","n":516,"u":0,"oc":0,"rt":0,"rs":null,"bd":0,"rp":0,"bp":null,"rn":null,"va":null,"sf":null,"da":0.0},{"d":"M424 509L475 473L500 511L449 544Z","z":"a","n":517,"u":34,"oc":32,"rt":22,"rs":69,"bd":6,"rp":32,"bp":19,"rn":45.0,"va":7500.0,"sf":29,"da":10.6},{"d":"M500 511L578 459L602 496L528 549Z","z":"a","n":518,"u":84,"oc":83,"rt":70,"rs":84,"bd":4,"rp":14,"bp":29,"rn":59.0,"va":8426.0,"sf":15,"da":16.8},{"d":"M528 549L474 579L449 544L500 511Z","z":"a","n":519,"u":86,"oc":79,"rt":64,"rs":81,"bd":22,"rp":82,"bp":27,"rn":55.0,"va":8285.0,"sf":17,"da":26.3},{"d":"M449 544L408 568L382 535L424 509Z","z":"a","n":520,"u":9,"oc":9,"rt":4,"rs":44,"bd":0,"rp":9,"bp":0,"rn":60.0,"va":null,"sf":56,"da":3.7},{"d":"M382 535L345 560L320 524L356 498Z","z":"a","n":521,"u":26,"oc":25,"rt":13,"rs":52,"bd":6,"rp":26,"bp":23,"rn":51.0,"va":9916.0,"sf":46,"da":11.2},{"d":"M320 524L283 545L256 510L293 483Z","z":"a","n":522,"u":4,"oc":4,"rt":3,"rs":null,"bd":2,"rp":4,"bp":null,"rn":70.0,"va":null,"sf":null,"da":1.7},{"d":"M283 545L239 575L213 536L256 510Z","z":"a","n":523,"u":29,"oc":27,"rt":20,"rs":74,"bd":13,"rp":28,"bp":46,"rn":58.0,"va":null,"sf":24,"da":10.5},{"d":"M213 536L186 501L230 473L256 510Z","z":"r","n":524,"u":35,"oc":35,"rt":25,"rs":71,"bd":0,"rp":35,"bp":0,"rn":54.0,"va":11666.0,"sf":29,"da":13.0},{"d":"M239 575L283 545L311 582L265 613Z","z":"a","n":535,"u":25,"oc":23,"rt":19,"rs":83,"bd":9,"rp":25,"bp":36,"rn":41.0,"va":14000.0,"sf":16,"da":8.5},{"d":"M311 582L283 545L320 524L345 560Z","z":"a","n":536,"u":49,"oc":48,"rt":41,"rs":85,"bd":5,"rp":49,"bp":10,"rn":55.0,"va":null,"sf":14,"da":22.1},{"d":"M311 582L345 560L370 594L334 619Z","z":"a","n":537,"u":18,"oc":18,"rt":12,"rs":67,"bd":6,"rp":18,"bp":33,"rn":38.0,"va":4100.0,"sf":33,"da":8.5},{"d":"M370 594L345 560L382 535L408 568Z","z":"a","n":538,"u":36,"oc":34,"rt":25,"rs":74,"bd":4,"rp":34,"bp":12,"rn":49.0,"va":5300.0,"sf":25,"da":16.0},{"d":"M408 568L449 544L474 579L434 608Z","z":"a","n":539,"u":31,"oc":30,"rt":21,"rs":70,"bd":5,"rp":31,"bp":16,"rn":68.0,"va":10200.0,"sf":29,"da":12.1},{"d":"M434 608L394 630L370 594L408 568Z","z":"a","n":540,"u":20,"oc":19,"rt":16,"rs":84,"bd":2,"rp":20,"bp":10,"rn":50.0,"va":10166.0,"sf":15,"da":8.0},{"d":"M394 630L358 655L334 619L370 594Z","z":"a","n":541,"u":0,"oc":0,"rt":0,"rs":null,"bd":0,"rp":0,"bp":null,"rn":null,"va":null,"sf":null,"da":0.0},{"d":"M334 619L289 648L265 613L311 582Z","z":"a","n":542,"u":35,"oc":35,"rt":27,"rs":77,"bd":26,"rp":35,"bp":74,"rn":43.0,"va":7666.0,"sf":23,"da":12.5},{"d":"M289 648L334 619L358 655L315 684Z","z":"a","n":553,"u":21,"oc":19,"rt":14,"rs":74,"bd":3,"rp":19,"bp":16,"rn":39.0,"va":8333.0,"sf":24,"da":7.9},{"d":"M985 298L928 335L904 300L961 261Z","z":"c","n":643,"u":52,"oc":52,"rt":45,"rs":87,"bd":11,"rp":51,"bp":22,"rn":54.0,"va":9333.0,"sf":13,"da":15.2},{"d":"M984 354L954 374L928 335L985 298Z","z":"c","n":645,"u":16,"oc":16,"rt":10,"rs":62,"bd":0,"rp":16,"bp":0,"rn":41.0,"va":9100.0,"sf":38,"da":5.6},{"d":"M935 443L908 403L954 374L980 413Z","z":"c","n":666,"u":34,"oc":33,"rt":24,"rs":73,"bd":2,"rp":34,"bp":6,"rn":31.0,"va":6300.0,"sf":26,"da":11.3},{"d":"M908 403L881 365L928 335L954 374Z","z":"c","n":667,"u":32,"oc":31,"rt":18,"rs":58,"bd":1,"rp":32,"bp":3,"rn":44.0,"va":8000.0,"sf":41,"da":10.5},{"d":"M881 365L854 332L904 300L928 335Z","z":"c","n":668,"u":26,"oc":26,"rt":13,"rs":50,"bd":3,"rp":26,"bp":12,"rn":47.0,"va":8083.0,"sf":50,"da":9.1},{"d":"M804 367L854 332L881 365L828 401Z","z":"c","n":669,"u":1,"oc":0,"rt":0,"rs":null,"bd":0,"rp":0,"bp":null,"rn":null,"va":null,"sf":null,"da":0.3},{"d":"M828 401L881 365L908 403L854 440Z","z":"c","n":670,"u":33,"oc":33,"rt":21,"rs":64,"bd":0,"rp":33,"bp":0,"rn":39.0,"va":6250.0,"sf":36,"da":9.1},{"d":"M854 440L908 403L935 443L881 478Z","z":"c","n":671,"u":28,"oc":28,"rt":18,"rs":64,"bd":11,"rp":28,"bp":39,"rn":24.0,"va":6900.0,"sf":36,"da":7.7},{"d":"M825 515L797 475L854 440L881 478Z","z":"c","n":693,"u":18,"oc":18,"rt":4,"rs":22,"bd":2,"rp":18,"bp":11,"rn":54.0,"va":6250.0,"sf":78,"da":4.8},{"d":"M797 475L772 437L828 401L854 440Z","z":"c","n":694,"u":25,"oc":25,"rt":18,"rs":72,"bd":5,"rp":24,"bp":21,"rn":42.0,"va":9725.0,"sf":28,"da":6.8},{"d":"M772 437L750 402L804 367L828 401Z","z":"a","n":695,"u":22,"oc":22,"rt":9,"rs":41,"bd":5,"rp":21,"bp":24,"rn":61.0,"va":11277.0,"sf":59,"da":6.9},{"d":"M772 437L720 470L694 438L750 402Z","z":"c","n":696,"u":11,"oc":31,"rt":20,"rs":65,"bd":8,"rp":31,"bp":26,"rn":54.0,"va":11000.0,"sf":100,"da":3.5},{"d":"M720 470L772 437L797 475L744 510Z","z":"c","n":697,"u":38,"oc":37,"rt":24,"rs":65,"bd":12,"rp":38,"bp":32,"rn":49.0,"va":6400.0,"sf":34,"da":11.1},{"d":"M690 546L663 507L720 470L744 510Z","z":"c","n":711,"u":16,"oc":16,"rt":7,"rs":44,"bd":4,"rp":16,"bp":25,"rn":42.0,"va":9000.0,"sf":56,"da":4.3},{"d":"M663 507L638 473L694 438L720 470Z","z":"c","n":712,"u":43,"oc":42,"rt":30,"rs":71,"bd":13,"rp":42,"bp":31,"rn":50.0,"va":null,"sf":28,"da":13.3},{"d":"M663 507L607 544L581 511L638 473Z","z":"c","n":713,"u":56,"oc":55,"rt":43,"rs":78,"bd":0,"rp":56,"bp":0,"rn":48.0,"va":12142.0,"sf":21,"da":16.5},{"d":"M607 544L663 507L690 546L631 582Z","z":"c","n":714,"u":35,"oc":35,"rt":23,"rs":66,"bd":0,"rp":35,"bp":0,"rn":36.0,"va":9000.0,"sf":34,"da":9.5},{"d":"M552 581L528 549L581 511L607 544Z","z":"c","n":734,"u":41,"oc":41,"rt":33,"rs":80,"bd":10,"rp":41,"bp":24,"rn":55.0,"va":null,"sf":20,"da":12.9},{"d":"M528 549L552 581L500 617L474 579Z","z":"a","n":735,"u":55,"oc":55,"rt":45,"rs":82,"bd":16,"rp":54,"bp":30,"rn":45.0,"va":null,"sf":18,"da":17.4},{"d":"M457 643L434 608L474 579L500 617Z","z":"a","n":756,"u":0,"oc":0,"rt":0,"rs":null,"bd":0,"rp":0,"bp":null,"rn":null,"va":null,"sf":null,"da":0.0}],"l":[["ARIZONA AVE",596,407],["MISSOURI AVE",905,597]]};
/* ===== block map: 1950 blocks, switchable measures, tap for numbers ===== */
const BM_RAMP=['#e6ebfc','#b9c5f7','#8a9cf0','#4361ee','#1d2e9f'],BM_ZN={a:'Apartment zoning',r:'House or duplex zoning',c:'Commercial or other zoning',n:'No parcels'};
const BM_M=[
 {l:'Renters',k:'rs',bins:[20,40,60,80],lab:['<20','20-40','40-60','60-80','80+'],t:'Percent of occupied homes that were rented.',n:'Renting climbs toward the south edge, the side nearest downtown. About 71 in 100 homes were rented in the southern third of blocks, 49 in the middle and 36 in the northern third.'},
 {l:'Run-down',k:'bp',bins:[10,20,30,45],lab:['<10','10-20','20-30','30-45','45+'],t:'Percent of homes dilapidated or lacking a private bath.',n:'No clean gradient. Run-down homes are scattered: a few blocks are above 45% and many are under 10%. Block-to-block luck matters more than location.'},
 {l:'Rent',k:'rn',bins:[45,52,60,70],lab:['<45','45-52','52-60','60-70','70+'],t:'Average monthly rent, dollars (1950).',n:'Rents were lowest in the south: about $50 a month there against $57 in the middle and north. Renters in the most rented blocks paid the least.'},
 {l:'Value',k:'va',bins:[8000,10000,13000,20000],lab:['<8','8-10','10-13','13-20','20+'],t:'Owner-estimated value of single-family houses, thousand dollars (1950).',n:'Houses were worth more to the north. The median block value was about $8,400 in the south, $10,100 in the middle and $12,800 in the north.'},
 {l:'Houses',k:'sf',bins:[25,45,65,85],lab:['<25','25-45','45-65','65-85','85+'],t:'Percent of homes that were single-family detached houses.',n:'Single-family houses are the mirror image of renting: about 32 in 100 homes in the south, 60 in the middle and 67 in the north.'},
 {l:'Density',k:'da',bins:[3,6,9,15],lab:['<3','3-6','6-9','9-15','15+'],t:'Homes per acre (gross, including streets).',n:'The densest blocks are the same ones that were most rented, mostly along the south edge. Density and renting move together, so the map cannot say which one zoning follows.'},
 {l:'Zone',k:'z',t:'Zoning today. The 1950 rules were the 1930 ordinance.',n:'Apartment zoning today sits on blocks that were both denser and more rented in 1950: 9.9 homes an acre and 59% rented, against 6.1 and 39% for house-zoned blocks. The two overlap so much that these blocks cannot tell them apart. Location also mattered: north-side apartment blocks were 27% rented, south-side ones 75%.'}];
let bmM=0,bmSel=-1;
function blockmap(box,st){
 const d=BLK50,k=(W-20)/d.w,gap=MOB?54:46,Hh=Math.round(d.h*k)+gap,M=BM_M[bmM],none='#f1ede2',zf={a:PA.green,r:PA.orange,c:PA.gray,n:none};
 const col=b=>{if(M.k=='z')return zf[b.z];const v=b[M.k];return v==null?none:BM_RAMP[M.bins.filter(t=>v>=t).length]};
 let o=`<g transform="translate(10 8) scale(${k})" id="bmg">`+d.b.map((b,i)=>`<path data-i="${i}" d="${b.d}" fill="${col(b)}" stroke="#111" stroke-width="${1.6/k}" stroke-linejoin="round" style="cursor:pointer"/>`).join('')+'</g>';
 d.l.forEach(l=>{o+=`<text x="${10+l[1]*k}" y="${8+l[2]*k}" class="tb" text-anchor="middle" style="paint-order:stroke;stroke:#fff;stroke-width:3.5px;font-size:${MOB?8:10}px;pointer-events:none">${l[0]}</text>`});
 const y=Math.round(d.h*k)+30;let it;
 if(M.k=='z')it=[['a','Apartment'],['r','House/duplex'],['c','Commercial']].map(t=>[zf[t[0]],t[1]]);else it=BM_RAMP.map((c,i)=>[c,M.lab[i]]).concat([[none,'no data']]);
 const step=(W-20)/it.length;it.forEach((t,i)=>{const x=10+i*step;o+=`<rect x="${x}" y="${y-10}" width="12" height="12" fill="${t[0]}" stroke="#111" stroke-width="2"/>`+T(x+16,y,t[1],{c:'tm'})});
 const html=`<div class="ttl">${st.title}</div><div class="sub">${M.t}</div>
 <div class="lfctl"><span>Show</span><div class="pills" id="bmP">${BM_M.map((m,i)=>`<button data-i="${i}" class="${i==bmM?'on':''}">${m.l}</button>`).join('')}</div></div>
 ${svg(Hh,o)}<div class="bmpanel" id="bmI"></div><p class="note bmnote">${M.n}</p>`;
 box.innerHTML=html;
 const g=box.querySelector('#bmg'),P=box.querySelector('#bmI'),f=(v,s='')=>v==null?'not reported':v.toLocaleString('en-US')+s;
 const show=i=>{bmSel=i;g.querySelectorAll('path').forEach(p=>{p.setAttribute('stroke-width',(+p.dataset.i==i?4.5:1.6)/k)});const p=g.querySelector(`path[data-i="${i}"]`);if(p)g.appendChild(p);
  if(i<0){P.innerHTML='<span class="m">Tap or hover a block to see its 1950 numbers.</span>';return}
  const b=d.b[i];P.innerHTML=`<b>Block ${b.n}</b> · ${BM_ZN[b.z]} today<br>${b.u} homes${b.oc>=5?` · ${b.rs}% rented (${b.rt} of ${b.oc} occupied)`:''}<br>${b.bp==null?'Condition: too few homes':b.bp+'% run-down ('+b.bd+' of '+b.rp+')'} · rent ${b.rn==null?'n/a':'$'+b.rn} · value ${b.va==null?'n/a':'$'+b.va.toLocaleString('en-US')}`};
 show(bmSel);
 {const pl=box.querySelector('#bmP'),ab=pl.querySelector('.on');pl.scrollLeft=Math.max(0,ab.offsetLeft-30)}
 g.querySelectorAll('path').forEach(p=>{p.onclick=()=>show(+p.dataset.i);p.onmouseenter=()=>{if(!MOB)show(+p.dataset.i)}});
 box.querySelectorAll('#bmP button').forEach(b=>b.onclick=()=>{bmM=+b.dataset.i;blockmap(box,st)})}

