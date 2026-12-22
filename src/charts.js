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


/* ===== block map: 1950 blocks shaded by zoning today ===== */
const BLK50={"w":1000,"h":684,"b":[{"d":"M932 0L1000 3L997 45L930 40L932 0Z","z":"c"},{"d":"M930 40L997 45L995 86L927 78L930 40Z","z":"r"},{"d":"M927 78L995 86L993 127L924 121L927 78Z","z":"r"},{"d":"M648 153L717 158L724 121L776 123L778 178L739 257L738 302L682 337L655 297L635 310L648 153Z","z":"a"},{"d":"M778 156L776 123L860 126L875 145L823 181L816 171L778 156Z","z":"r"},{"d":"M865 127L865 118L924 121L882 153L860 126L865 127Z","z":"r"},{"d":"M882 153L924 121L993 127L993 134L909 188L882 153Z","z":"r"},{"d":"M988 182L930 220L909 188L993 134L988 182Z","z":"a"},{"d":"M909 188L859 222L843 199L823 181L875 145L909 188Z","z":"r"},{"d":"M816 171L765 282L738 302L739 257L778 178L778 156L816 171Z","z":"r"},{"d":"M253 186L291 157L320 203L282 227L253 186Z","z":"a"},{"d":"M320 203L291 157L327 133L358 176L320 203Z","z":"a"},{"d":"M535 229L535 194L560 177L603 179L605 161L647 164L640 252L579 296L535 229Z","z":"r"},{"d":"M765 282L816 171L823 181L843 199L859 222L765 282Z","z":"r"},{"d":"M804 257L909 188L930 220L828 294L804 257Z","z":"r"},{"d":"M988 182L986 246L961 261L930 220L988 182Z","z":"a"},{"d":"M961 261L911 295L882 255L930 220L961 261Z","z":"a"},{"d":"M282 227L320 203L343 238L306 263L282 227Z","z":"r"},{"d":"M282 227L245 251L216 210L253 186L282 227Z","z":"r"},{"d":"M116 227L78 253L54 216L92 192L116 227Z","z":"r"},{"d":"M11 248L54 216L78 253L34 283L11 248Z","z":"r"},{"d":"M78 253L153 204L194 220L182 241L105 293L78 253Z","z":"r"},{"d":"M105 293L182 241L194 220L203 192L270 287L194 338L164 300L128 326L85 352L105 293Z","z":"r"},{"d":"M270 287L245 251L282 227L306 263L270 287Z","z":"n"},{"d":"M306 263L343 238L368 275L330 301L306 263Z","z":"n"},{"d":"M330 301L427 234L451 270L354 335L330 301Z","z":"r"},{"d":"M451 270L486 246L512 287L477 312L451 270Z","z":"r"},{"d":"M512 287L553 258L579 296L536 324L512 287Z","z":"r"},{"d":"M579 296L640 252L635 310L604 333L579 296Z","z":"r"},{"d":"M738 302L804 257L828 294L737 351L738 302Z","z":"r"},{"d":"M828 294L882 255L911 295L854 332L828 294Z","z":"a"},{"d":"M854 332L804 367L778 325L828 294L854 332Z","z":"a"},{"d":"M737 351L708 371L682 337L738 302L737 351Z","z":"a"},{"d":"M682 337L643 365L616 324L655 297L682 337Z","z":"r"},{"d":"M604 333L563 359L536 324L579 296L604 333Z","z":"r"},{"d":"M536 324L503 344L477 312L512 287L536 324Z","z":"r"},{"d":"M477 312L401 361L373 322L451 270L477 312Z","z":"r"},{"d":"M330 301L298 324L270 287L306 263L330 301Z","z":"n"},{"d":"M78 253L105 293L26 345L0 306L78 253Z","z":"r"},{"d":"M26 345L105 293L85 352L73 372L54 385L26 345Z","z":"r"},{"d":"M128 326L164 300L194 338L155 363L128 326Z","z":"r"},{"d":"M194 338L270 287L298 324L320 359L242 412L194 338Z","z":"r"},{"d":"M320 359L298 324L330 301L354 335L320 359Z","z":"n"},{"d":"M320 359L373 322L401 361L346 399L320 359Z","z":"r"},{"d":"M401 361L477 312L503 344L424 399L401 361Z","z":"r"},{"d":"M503 344L536 324L563 359L526 385L503 344Z","z":"r"},{"d":"M563 359L616 324L643 365L588 403L563 359Z","z":"r"},{"d":"M643 365L682 337L708 371L667 400L643 365Z","z":"r"},{"d":"M667 400L737 351L778 325L804 367L694 438L667 400Z","z":"a"},{"d":"M667 400L614 436L588 403L643 365L667 400Z","z":"r"},{"d":"M588 403L554 424L526 385L563 359L588 403Z","z":"r"},{"d":"M526 385L451 437L424 399L503 344L526 385Z","z":"r"},{"d":"M424 399L372 432L346 399L401 361L424 399Z","z":"r"},{"d":"M346 399L304 425L279 387L320 359L346 399Z","z":"r"},{"d":"M219 377L181 401L155 363L194 338L219 377Z","z":"r"},{"d":"M155 363L111 392L85 352L128 326L155 363Z","z":"a"},{"d":"M137 429L111 392L155 363L181 401L137 429Z","z":"r"},{"d":"M181 401L219 377L242 412L206 434L181 401Z","z":"r"},{"d":"M242 412L279 387L304 425L268 449L242 412Z","z":"r"},{"d":"M304 425L346 399L372 432L331 459L304 425Z","z":"r"},{"d":"M372 432L424 399L451 437L397 470L372 432Z","z":"r"},{"d":"M451 437L526 385L554 424L475 473L451 437Z","z":"r"},{"d":"M554 424L588 403L614 436L578 459L554 424Z","z":"r"},{"d":"M614 436L667 400L694 438L638 473L614 436Z","z":"a"},{"d":"M638 473L602 496L578 459L614 436L638 473Z","z":"a"},{"d":"M578 459L500 511L475 473L554 424L578 459Z","z":"a"},{"d":"M451 437L475 473L424 509L397 470L451 437Z","z":"r"},{"d":"M397 470L356 498L331 459L372 432L397 470Z","z":"r"},{"d":"M331 459L293 483L268 449L304 425L331 459Z","z":"r"},{"d":"M268 449L230 473L206 434L242 412L268 449Z","z":"r"},{"d":"M206 434L161 463L137 429L181 401L206 434Z","z":"r"},{"d":"M186 501L161 463L206 434L230 473L186 501Z","z":"r"},{"d":"M230 473L268 449L293 483L256 510L230 473Z","z":"r"},{"d":"M293 483L331 459L356 498L320 524L293 483Z","z":"a"},{"d":"M356 498L397 470L424 509L382 535L356 498Z","z":"r"},{"d":"M424 509L475 473L500 511L449 544L424 509Z","z":"a"},{"d":"M500 511L578 459L602 496L528 549L500 511Z","z":"a"},{"d":"M528 549L474 579L449 544L500 511L528 549Z","z":"a"},{"d":"M449 544L408 568L382 535L424 509L449 544Z","z":"a"},{"d":"M382 535L345 560L320 524L356 498L382 535Z","z":"a"},{"d":"M320 524L283 545L256 510L293 483L320 524Z","z":"a"},{"d":"M283 545L239 575L213 536L256 510L283 545Z","z":"a"},{"d":"M213 536L186 501L230 473L256 510L213 536Z","z":"r"},{"d":"M239 575L283 545L311 582L265 613L239 575Z","z":"a"},{"d":"M311 582L283 545L320 524L345 560L311 582Z","z":"a"},{"d":"M311 582L345 560L370 594L334 619L311 582Z","z":"a"},{"d":"M370 594L345 560L382 535L408 568L370 594Z","z":"a"},{"d":"M408 568L449 544L474 579L434 608L408 568Z","z":"a"},{"d":"M434 608L394 630L370 594L408 568L434 608Z","z":"a"},{"d":"M394 630L358 655L334 619L370 594L394 630Z","z":"a"},{"d":"M334 619L289 648L265 613L311 582L334 619Z","z":"a"},{"d":"M289 648L334 619L358 655L315 684L289 648Z","z":"a"},{"d":"M985 298L928 335L904 300L961 261L985 298Z","z":"c"},{"d":"M984 354L954 374L928 335L985 298L984 354Z","z":"c"},{"d":"M935 443L908 403L954 374L980 413L935 443Z","z":"c"},{"d":"M908 403L881 365L928 335L954 374L908 403Z","z":"c"},{"d":"M881 365L854 332L904 300L928 335L881 365Z","z":"c"},{"d":"M804 367L854 332L881 365L828 401L804 367Z","z":"c"},{"d":"M828 401L881 365L908 403L854 440L828 401Z","z":"c"},{"d":"M854 440L908 403L935 443L881 478L854 440Z","z":"c"},{"d":"M825 515L797 475L854 440L881 478L825 515Z","z":"c"},{"d":"M797 475L772 437L828 401L854 440L797 475Z","z":"c"},{"d":"M772 437L750 402L804 367L828 401L772 437Z","z":"a"},{"d":"M772 437L720 470L694 438L750 402L772 437Z","z":"c"},{"d":"M720 470L772 437L797 475L744 510L720 470Z","z":"c"},{"d":"M690 546L663 507L720 470L744 510L690 546Z","z":"c"},{"d":"M663 507L638 473L694 438L720 470L663 507Z","z":"c"},{"d":"M663 507L607 544L581 511L638 473L663 507Z","z":"c"},{"d":"M607 544L663 507L690 546L631 582L607 544Z","z":"c"},{"d":"M552 581L528 549L581 511L607 544L552 581Z","z":"c"},{"d":"M528 549L552 581L500 617L474 579L528 549Z","z":"a"},{"d":"M457 643L434 608L474 579L500 617L457 643Z","z":"a"}],"l":[["ARIZONA AVE",596,407]]};
function blockmap(sp){
 const d=BLK50,k=(W-20)/d.w,H=Math.round(d.h*k)+(MOB?54:46),col={a:CL.green,r:CL.orange,c:CL.gray,n:'#efe9d9'},fl={a:PA.green,r:PA.orange,c:PA.gray,n:'#efe9d9'};let o='';
 o+=`<g transform="translate(10 8) scale(${k})">`+d.b.map(b=>`<path d="${b.d}" fill="${fl[b.z]}" stroke="#111" stroke-width="${1.6/k}" stroke-linejoin="round"/>`).join('')+'</g>';
 d.l.forEach(l=>{o+=T(10+l[1]*k,8+l[2]*k-6,l[0],{c:'tb',a:'middle'})});
 const y=Math.round(d.h*k)+30,it=[['a','Apartment zoning'],['r','House or duplex'],['c','Commercial, other']];let x=10;
 it.forEach(t=>{o+=`<rect x="${x}" y="${y-10}" width="13" height="13" fill="${fl[t[0]]}" stroke="#111" stroke-width="2"/>`+T(x+19,y+1,t[1],{c:'tm'});x+=MOB?(t[0]=='a'?138:t[0]=='r'?112:130):(t[0]=='a'?170:t[0]=='r'?140:150)});
 return svg(H,o)}
