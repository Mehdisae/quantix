/* Preserved QUMIX custom galaxy, orbital logo and moon animation. */

(function(){
var D=document,root=D.getElementById('qx'),q=function(s){return D.querySelector('#qx '+s)},L=q('.logo'),K=q('.knob'),B=q('.fly'),M=Math,TAU=6.2832,C=q('.cos');
if(!B)return;
var still=matchMedia('(prefers-reduced-motion:reduce)').matches,seed=11;
function motionAllowed(){return D.documentElement.dataset.motion!=='off'&&!D.hidden}
function sr(){seed=(seed*16807)%2147483647;return seed/2147483647}
function gs(){return (sr()+sr()+sr()+sr()-2)/2}
function rnd(a,b){return a+(b-a)*M.random()}
function mix(a,b,t){return a+(b-a)*t}
function clamp(v,a,b){return M.max(a,M.min(b,v))}
function ease(t){t=clamp(t,0,1);return t*t*(3-2*t)}
function el(t,c){var e=D.createElement(t);if(c)e.className=c;C.appendChild(e);return e}
var stars=[],sky=el('canvas'),gx=el('div','gx'),gal=D.createElement('canvas'),seenW=0;gx.appendChild(gal);
function glow(c,x,y,r,col,a){var g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba('+col+','+a+')');g.addColorStop(.45,'rgba('+col+','+(a*.38)+')');g.addColorStop(1,'rgba('+col+',0)');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)}
function galaxy(){
var n=1000,c=gal.getContext('2d'),i,r,t,x,y,u,a;gal.width=gal.height=n;c.globalCompositeOperation='lighter';seed=11;
for(i=0;260>i;i++){u=sr();r=40+u*400;t=M.log(r/26)*2.35+(i%2)*M.PI+gs()*.5;x=500+r*M.cos(t);y=500+r*M.sin(t);glow(c,x,y,34+u*62,.42>u?'96,150,255':.7>u?'138,92,255':'60,205,220',.05*(1-u*.55))}
for(i=0;9500>i;i++){u=M.pow(sr(),.72);r=14+u*466;t=M.log(r/26)*2.35+(i%2)*M.PI+gs()*(.95-.35*u);a=(1-u*.8)*(.25+.75*sr());x=500+r*M.cos(t)+gs()*16;y=500+r*M.sin(t)+gs()*16;r=.5+sr()*sr()*2.1;c.fillStyle='rgba('+(.22>u?'255,232,214':.6>sr()?'178,205,255':.5>sr()?'196,164,255':'150,240,236')+','+a.toFixed(2)+')';c.fillRect(x,y,r,r)}
glow(c,500,500,210,'150,150,255',.34);glow(c,500,500,96,'255,214,200',.6);glow(c,500,500,34,'255,250,242',.85)
}
function space(){
var w=root.clientWidth,h=root.scrollHeight,d,c=sky.getContext('2d'),i,x,y,r,l=L.getBoundingClientRect(),o=root.getBoundingClientRect(),g=M.max(620,M.min(1080,w*1.75));
if(!w)return;
seenW=w;h=root.offsetHeight;d=M.min(2,devicePixelRatio||1,M.sqrt(7e6/(w*h)));
gx.style.setProperty('--g',g+'px');gx.style.left=(l.left-o.left+l.width*.48)+'px';gx.style.top=(l.top-o.top+l.width*.36)+'px';
sky.style.cssText='left:0;top:0;width:'+w+'px;height:'+h+'px';sky.width=w*d;sky.height=h*d;c.scale(d,d);c.globalCompositeOperation='lighter';seed=77;
var Z=[].map.call(D.querySelectorAll('#qx h1,#qx h2,#qx h3,#qx p,#qx .word,#qx .app,#qx .give,#qx .scn'),function(e){var b=e.getBoundingClientRect();return [b.left-o.left-6,b.top-o.top-4,b.right-o.left+6,b.bottom-o.top+4]});
function free(x,y,p){return !Z.some(function(z){return x>z[0]-p?z[2]+p>x?y>z[1]-p?z[3]+p>y:false:false:false})}
var N=[[.95,.05,'52,120,255',.20],[.02,.2,'122,70,255',.24],[.98,.33,'214,72,150',.13],[.06,.48,'34,170,190',.17],[.92,.62,'104,74,255',.22],[.1,.76,'44,104,255',.18]];
N.forEach(function(p){var R=M.max(260,M.min(560,w*.75)),j;glow(c,p[0]*w,p[1]*h,R,p[2],p[3]);for(j=0;26>j;j++)glow(c,p[0]*w+gs()*R*1.5,p[1]*h+gs()*R*1.1,30+sr()*R*.3,p[2],.05)});
for(i=0;w*h/1150>i;i++){x=sr()*w;y=sr()*h;r=.35+M.pow(sr(),5)*1.25;if(!free(x,y,2))continue;c.fillStyle='rgba('+(.7>sr()?'225,234,255':.5>sr()?'255,226,206':'168,205,255')+','+(.25+.7*sr()).toFixed(2)+')';c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
for(i=0;w*h/90000>i;i++){x=sr()*w;y=sr()*h;r=5+sr()*6;if(!free(x,y,12))continue;glow(c,x,y,r*1.5,'170,200,255',.5);c.strokeStyle='rgba(235,242,255,.6)';c.lineWidth=.6;c.beginPath();c.moveTo(x-r,y);c.lineTo(x+r,y);c.moveTo(x,y-r);c.lineTo(x,y+r);c.stroke()}
stars.forEach(function(e){for(i=0;30>i;i++){x=sr()*w*.98;y=sr()*h*.96;if(free(x,y,5))break}e.style.left=x+'px';e.style.top=y+'px'})
}
if(!still){for(var j=0;22>j;j++){var tw=el('i','tw');tw.style.animationDelay=(-sr()*6)+'s';tw.style.animationDuration=(2.6+sr()*3.6)+'s';stars.push(tw)}}
galaxy();space();
addEventListener('load',space);addEventListener('resize',function(){if(M.abs(root.clientWidth-seenW)>2)space()});
if(D.fonts)D.fonts.ready.then(space);
var HR=q('.hor'),MO=q('.mo'),mc=MO.getContext('2d'),MR=0,MW,MH,MP,mw0=0,md,rk;
function moon0(){
var i,e,a,x,n,z,t;mw0=root.clientWidth;MR=HR.offsetWidth/2;MW=M.min(mw0,MR*1.7);x=MW/2;MH=M.ceil(MR-M.sqrt(M.max(0,(MR-122)*(MR-122)-x*x)));md=M.min(2,devicePixelRatio||1);
MO.width=M.round(MW*md);MO.height=M.round(MH*md);MO.style.width=MW+'px';MO.style.height=MH+'px';
MP=MR*M.acos(M.sqrt(M.max(0,(MR-122)*(MR-122)-x*x)/(MR*MR-x*x)))+40;rk=[];seed=77;n=MW*MP/1000;
for(i=0;n/15>i;i++)rk.push({k:0,x:(sr()-.5)*MW*1.1,s:sr()*MP,a:26+sr()*40,o:.1+sr()*.1});
for(i=0;n*1.9>i;i++)rk.push({k:1,x:(sr()-.5)*MW,s:sr()*MP,a:.6+sr()*1.3,o:sr()>.45?1:0});
for(i=0;n/2.9>i;i++){a=i/(n/2.9);a=a>.45?2.2+sr()*3:a>.12?5+sr()*6:13+sr()*10;
for(t=0;30>t;t++){x=(sr()-.5)*MW;z=sr()*MP;if(!rk.some(function(e){var d=M.abs(e.s-z);return e.k===2?(e.a+a)*1.25>M.hypot(e.x-x,M.min(d,MP-d)):false})){rk.push({k:2,x:x,s:z,a:a});break}}}
}
function moon(t){
var c=mc,g;if(M.abs(root.clientWidth-mw0)>2)moon0();
c.setTransform(md,0,0,md,0,0);c.globalCompositeOperation='source-over';c.clearRect(0,0,MW,MH);
rk.forEach(function(e){
var th=(((e.s+40*t)%MP+MP)%MP)/MR,p=M.sqrt(MR*MR-e.x*e.x),u=p*M.cos(th),f=p*M.sin(th)/MR,a=e.a;
if(u+20>MR)if(.02>f)return;
c.save();c.translate(MW/2+e.x,MR-u);c.rotate(M.atan2(e.x,u));c.scale(1,f);
function o(y,r,s){c.fillStyle=s;c.beginPath();c.arc(0,y,r,0,TAU);c.fill()}
if(e.k===0){g=c.createRadialGradient(0,0,0,0,0,a);g.addColorStop(0,'rgba(44,48,62,'+e.o*2.4+')');g.addColorStop(.6,'rgba(44,48,62,'+e.o*1.7+')');g.addColorStop(1,'rgba(44,48,62,0)');o(0,a,g)}
else if(e.k===1)o(0,a,e.o?'rgba(48,51,64,.5)':'rgba(255,255,255,.4)');
else{
g=c.createRadialGradient(0,0,a*.9,0,0,a*1.45);g.addColorStop(0,'rgba(246,247,251,.5)');g.addColorStop(1,'rgba(246,247,251,0)');o(0,a*1.45,g);
o(0,a,'#4b4e5b');o(a*.2,a*.8,'#868994');
if(a>5){c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=a*.13;c.beginPath();c.arc(0,0,a*.98,.42,2.72);c.stroke()}
if(a>12){o(a*.24,a*.17,'#5d606d');o(a*.17,a*.13,'#c9cbd2')}}
c.restore()});
c.globalCompositeOperation='destination-in';g=c.createRadialGradient(MW/2,MR,MR-120,MW/2,MR,MR+1);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.3,'rgba(0,0,0,.13)');g.addColorStop(.66,'rgba(0,0,0,.75)');g.addColorStop(.985,'#000');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,MW,MH)
}
moon0();moon(0);

el('i','me').style.cssText='right:-60px;top:120px';
var P=[[530,510,.35],[506.6,489.1,.9],[479.2,494.9,1],[450.7,501,1],[423.3,481.1,1],[420.3,452.1,1],[417.2,423.2,1],[439.9,398,1],[469,398,1],[498.1,398,1],[520.8,423.2,1],[517.7,452.1,1],[514.2,485.9,.85],[553,504,.3],[580,477,0]],
S=[[546,540],[541,528],[540,518],[539,510],[540,505],[543,500],[546,494],[551,489],[557,485],[561,482],[565,480],[569,479],[573,478],[577,477],[580,477]],
gr=D.getElementById('qxgr'),TP=q('.tl'),EY=[].slice.call(D.querySelectorAll('#qx .ey')),WG=q('.wg'),W2=q('.w2'),BD=q('.bd'),DR=q('.dr'),hit=q('.hit'),dust=q('.dust'),rib=q('.rib'),G=q('.give'),SC=q('.scn'),AR=[q('.arm path'),q('.arm .hd'),q('.arm .th')],AL=[q('.arl path'),q('.arl .hd'),q('.arl .th')],LG=['.ll','.lr'].map(function(c){return [q(c),q(c+' .bo'),q(c+' .so')]}),WK=q('.wk'),SH=q('.sh'),seen=false,going=false,hv=0,ux=-.8,uy=-.6,busy=0,dots=[],i,e;
for(i=0;26>i;i++){e=D.createElementNS('http://www.w3.org/2000/svg','circle');e.setAttribute('fill',['#ffe6a8','#ffb59a','#e2b6ff'][i%3]);e.setAttribute('r',0);dust.appendChild(e);dots.push({e:e,t:9})}
function draw(d,c){var s='M551.7 552';P.forEach(function(p,i){var x=p[0]+ux*d*p[2],y=p[1]+uy*d*p[2];s+=(i%3?' ':'C')+(x+(S[i][0]-x)*c).toFixed(1)+' '+(y+(S[i][1]-y)*c).toFixed(1)});K.setAttribute('d',s+'L640 480L640 580Z')}
function route(a,k,X,Y,aim){
var l=L.getBoundingClientRect(),g=G.getBoundingClientRect(),W=M.min(X[1]-X[0],760*k),w=M.min(g.width,560)*k,h=g.height*k,cx=(g.left+g.width/2-l.left)*k,cy=(g.top+g.height/2-l.top)*k,s=M.random()>.5?1:-1,V=[],i,y,o=cx,box=[0,0];
V.push([469+78*M.cos(a),447+78*M.sin(a)],[469+rnd(250,330)*M.cos(a),447+rnd(230,300)*M.sin(a)]);
if(aim){
V.push([o+s*W*rnd(.36,.42),cy-h*rnd(1.05,1.3)]);box[0]=2;
V.push([cx+s*w*rnd(.32,.4),cy-h*rnd(.02,.14)],[cx-s*w*rnd(0,.08),cy+h*rnd(.4,.52)],[cx-s*w*rnd(.33,.41),cy-h*rnd(0,.1)],[cx+s*w*rnd(0,.1),cy-h*rnd(.44,.56)]);
box[1]=7;V.push([cx+s*w*rnd(.36,.42),cy+h*rnd(.35,.5)]);
y=cy+h*rnd(1.1,1.5);s=-s
}else{y=rnd(760,980);if(M.cos(a)>0)s=1;else s=-1}
var dy=600*k;if(aim)y+=dy*.42;var yd=clamp(mix(y,Y[1],rnd(.1,1)),M.min(y+dy*.7,Y[1]),Y[1]);
for(;yd-dy*.8>y;y+=dy*rnd(.85,1.15)){V.push([o+s*W*rnd(.14,.26),y]);s=-s}
V.push([o+s*W*.29,yd-dy*.42],[o,yd],[o-s*W*.29,yd-dy*.42]);
for(y=yd-dy*1.4;y>680+dy*.6;y-=dy*rnd(.85,1.15)){V.push([o+s*W*rnd(.14,.26),y]);s=-s}
s=-s;V.push([o+s*W*rnd(.33,.38),rnd(620,720)]);
if(s>0)V.push([960,rnd(120,240)],[640,rnd(-30,40)],[320,rnd(90,170)],[469,447]);else V.push([-70,rnd(330,440)],[50,rnd(110,190)],[290,rnd(90,150)],[469,447]);
V.forEach(function(p){p[0]=clamp(p[0],X[0],X[1]);p[1]=clamp(p[1],Y[0],Y[1])});
var T=[],len=0,j,t,A,Q,E,F,p,u,b0=-1,b1=-1,m=V.length;
for(i=0;m-1>i;i++){A=V[i-1]||V[0];Q=V[i];E=V[i+1];F=V[i+2]||E;
if(aim){if(i===box[0])b0=T.length;if(i===box[1])b1=T.length}
for(j=0;40>j;j++){t=j/40;u=[];[0,1].forEach(function(z){u.push(Q[z]+.5*t*(E[z]-A[z]+t*(2*A[z]-5*Q[z]+4*E[z]-F[z]+t*(3*(Q[z]-E[z])+F[z]-A[z]))))});u[0]=clamp(u[0],X[0],X[1]);u[1]=clamp(u[1],Y[0],Y[1]);p=T[T.length-1];if(p)len+=M.hypot(u[0]-p[0],u[1]-p[1]);T.push([u[0],u[1],len])}}
T.push([469,447,len+M.hypot(469-T[T.length-1][0],447-T[T.length-1][1])]);
var H=14,s0=b0>0?T[b0][2]:-1,s1=b1>0?T[b1][2]:-1,Z=[],raw={T:T,len:T[T.length-1][2]},c,N;
for(j=0;raw.len>j;j+=H)Z.push(at(raw,j));Z.push([469,447]);N=Z.length;
for(c=0;4>c;c++)Z=Z.map(function(p,i){var h=M.min(13,i,N-1-i),a=0,b=0,q;for(q=-h;h>=q;q++){a+=Z[i+q][0];b+=Z[i+q][1]}return [a/(2*h+1),b/(2*h+1)]});
len=0;Z.forEach(function(p,i){if(i)len+=M.hypot(p[0]-Z[i-1][0],p[1]-Z[i-1][1]);p[2]=len});
return {T:Z,len:len,s0:b0>0?Z[M.round(s0/H)][2]:1e9,s1:b1>0?Z[M.round(s1/H)][2]:-1}}
function at(r,s){var T=r.T,a=0,b=T.length-1,m,p,o,t;s=clamp(s,0,r.len);while(b-a>1){m=(a+b)>>1;if(T[m][2]>s)b=m;else a=m}p=T[a];o=T[b];t=(s-p[2])/(o[2]-p[2]||1);return [mix(p[0],o[0],t),mix(p[1],o[1],t)]}
function limb(A,z,v,k,n){
var e=ease(v*1.2),f=ease((v-.14)/.72),g=ease((v-.62)/.38),w=n/178,m=g*(.86+.14*M.sin(n/830)),F=k*(1-e),a=mix(.52,1.8,e)-.07*F+.05*m*M.sin(w-.5),b=mix(.02,2.7,f)-.16*F+.36*m*M.sin(w),c=b+.26*m*M.sin(w-.95)-.3*M.sin(M.PI*f),
l=21-1.6*M.max(F,0),d=19-5*M.max(F,0)-1.5*M.max(-F,0),x=19+l*M.sin(a),y=66+l*M.cos(a),X=x+d*M.sin(b),Y=y+d*M.cos(b);
function p(u,v){return (160+z*u).toFixed(1)+' '+v.toFixed(1)}
A[0].setAttribute('d','M'+p(19,66)+'L'+p(mix(x,19,.24),mix(y,66,.24))+'Q'+p(x,y)+' '+p(mix(x,X,.25),mix(y,Y,.25))+'L'+p(X,Y));
A[1].setAttribute('transform','translate('+p(X,Y)+') rotate('+(-z*c*180/M.PI).toFixed(1)+') scale('+(1-.07*F).toFixed(3)+')');
A[2].setAttribute('transform','translate(3 3) rotate(-50) scale('+f.toFixed(2)+')')}
function walk(n,front){
// Time always advances; only the projected ground direction changes with the facing.
var u=((n/1960)%1+1)%1,c=M.cos(TAU*(u-.3)),b=M.cos(2*TAU*(u-.3)),ground=front?-1:1;
LG.forEach(function(g,i){
var v=(u+i*.5)%1,w=clamp((v-.58)/.42,0,1),s=M.pow(M.sin(M.PI*M.pow(w,.8)),1.3),y=(.58>v?mix(-4.2,4.2,v/.58):mix(4.2,-4.2,ease(w)))*ground;
// In either view, the planted foot tracks the terrain, the raised foot steps forward.
var bootStretch=(front?.09:.28)*s;
g[0].setAttribute('transform','translate('+((i?-1:1)*(.5*s-.3)-1.1*c).toFixed(2)+' '+(y-12.5*s).toFixed(2)+')');
g[1].setAttribute('transform','translate(0 '+(-144*bootStretch).toFixed(2)+') scale(1 '+(1+bootStretch).toFixed(3)+')');
g[2].setAttribute('opacity',front?'0':ease(s*1.5).toFixed(2))});
WK.setAttribute('transform','translate('+(-1.9*c).toFixed(2)+' '+(.6-1.7*b).toFixed(2)+') rotate('+(-1.4*c).toFixed(2)+' 160 112)');
SH.setAttribute('rx',(33+1.6*b).toFixed(1));
limb(AR,1,hv,ground*M.cos(TAU*u),n);limb(AL,-1,0,-ground*M.cos(TAU*u),n)}
// Only the terrain projection changes sign; the forward stride clock never reverses.
// The astronaut travels between the moon's bright limb and shadowed foreground.
var moonClock=0,walkClock=0,lunarLast=0,lunarDepth=null;
function lunarLimit(){return clamp(root.clientWidth*.16,48,72)}
function walkingToShadow(){return D.documentElement.dataset.theme==='light'}
function lunarTarget(){return walkingToShadow()?lunarLimit():0}
function paintLunarDepth(){SC.style.setProperty('--qx-walk-offset',lunarDepth.toFixed(2)+'px')}
function tick(n){
  if(!seen||!motionAllowed()){going=false;lunarLast=0;return}
  var dt=lunarLast?M.min(.05,(n-lunarLast)/1000):0, direction=walkingToShadow()?-1:1, goal=lunarTarget();
  lunarLast=n;
  if(lunarDepth===null)lunarDepth=direction<0?0:lunarLimit();
  lunarDepth=clamp(lunarDepth+clamp(goal-lunarDepth,-14*dt,14*dt),0,lunarLimit());
  paintLunarDepth();
  moonClock+=direction*dt;walkClock+=dt*1000;
  moon(moonClock);walk(walkClock,walkingToShadow());
  requestAnimationFrame(tick)
}
// Start from the opposite side before the section enters the viewport.
if(motionAllowed()){lunarDepth=walkingToShadow()?0:lunarLimit();paintLunarDepth()}
function look(v){seen=v;if(v)if(!going){going=true;requestAnimationFrame(tick)}}
if(window.IntersectionObserver)new IntersectionObserver(function(a){look(a[a.length-1].isIntersecting)},{rootMargin:'180px'}).observe(q('.call'));else look(true);
D.addEventListener('qx-motion',function(){if(!motionAllowed()){lunarLast=0;lunarDepth=lunarTarget();paintLunarDepth()}else if(seen)look(true)});D.addEventListener('visibilitychange',function(){if(motionAllowed()&&seen)look(true)});
function run(){
if(busy)return;
if(!motionAllowed())return;
busy=1;
var a=rnd(168,286)*M.PI/180,l=L.getBoundingClientRect(),o=root.getBoundingClientRect(),k=890/l.width,X=[(o.left-l.left)*k+70,(o.right-l.left)*k-70],Y=[(o.top-l.top)*k+80,(o.bottom-l.top)*k-90],
r=route(a,k,X,Y,.8>M.random()),V=M.max(k*(118+.06*M.min(1300,o.width)),r.len/42),SZ=.62,sr=SC.getBoundingClientRect(),ax=(sr.left+sr.width*.57-l.left)*k,ay=(sr.top+70-l.top)*k,near=false,mode=0,s=0,v=0,t0=0,ts=0,last=0,ang=a,spawn=0,di=0,flash=-9e9,bank=0,TL=k*M.min(230,96+.16*o.width);
ux=M.cos(a);uy=M.sin(a);
function ring(n,x,y){flash=n;hit.setAttribute('cx',x);hit.setAttribute('cy',y);hit.style.visibility='visible'}
function n1(v){return v.toFixed(1)}
function tail(n,x,y,g){
var N=30,pts=[],nr=[],i,j,p,c,d,z,far=1,w=n/1000,st='';
for(i=0;N>=i;i++){p=at(r,s-34*g-TL*g*i/N);pts.push(p);far=M.max(far,M.hypot(p[0]-x,p[1]-y))}
for(i=0;N>=i;i++){c=pts[M.max(0,i-2)];d=pts[M.min(N,i+2)];z=M.hypot(d[0]-c[0],d[1]-c[1])||1;nr.push([-(d[1]-c[1])/z,(d[0]-c[0])/z])}
gr.setAttribute('cx',n1(x));gr.setAttribute('cy',n1(y));gr.setAttribute('r',n1(far+20));
EY.forEach(function(e,q){
var L=q-2,F=1-.17*M.abs(L),a1=[],a2=[],m=M.round(N*F),f,o,ww,ox,oy,A;
for(j=0;m>=j;j++){f=j/m;o=g*(L*(7+50*M.pow(f,1.15))+M.sin(f*4.2-w*1.25+L*.7)*21*f);ww=g*(2.2+8.5*M.sin(M.PI*M.pow(f,.62)));ox=pts[j][0]+nr[j][0]*o;oy=pts[j][1]+nr[j][1]*o;a1.push([ox+nr[j][0]*ww,oy+nr[j][1]*ww]);a2.unshift([ox-nr[j][0]*ww,oy-nr[j][1]*ww])}
A=a1.concat(a2);st+='M'+n1(A[0][0])+' '+n1(A[0][1]);for(j=1;A.length-1>j;j++)st+='Q'+n1(A[j][0])+' '+n1(A[j][1])+' '+n1((A[j][0]+A[j+1][0])/2)+' '+n1((A[j][1]+A[j+1][1])/2);st+='Z';
e.setAttribute('transform','translate('+n1(ox)+' '+n1(oy)+') rotate('+n1(M.atan2(nr[m][1],nr[m][0])*180/M.PI-90)+') scale('+(g*(1.12-.1*M.abs(L))).toFixed(2)+')')});
TP.setAttribute('d',st);
return pts}
function wing(k,sp,q){
var i,st='',a,l,u,px,py,tx,ty,mx,my,wd,f;
function tr(x,y){return n1(x-(1-sp)*y*.6)+' '+n1(y*sp*k)}
for(i=0;8>i;i++){f=i/7;u=1-f*.86;px=mix(mix(24,58,u),mix(58,22,u),u);py=mix(mix(8,60,u),mix(60,118,u),u);a=mix(74,174,M.pow(f,.82))*M.PI/180;l=mix(112,66,f)*q;wd=mix(12,15,f)*(q>.9?1:.8);
tx=px+M.cos(a)*l;ty=py+M.sin(a)*l;mx=(px+tx)/2+M.cos(a-1.57)*l*.15;my=(py+ty)/2+M.sin(a-1.57)*l*.15;
st+='M'+tr(px,py)+'Q'+tr(mx+M.cos(a-1.57)*wd,my+M.sin(a-1.57)*wd)+' '+tr(tx,ty)+'Q'+tr(mx-M.cos(a-1.57)*wd,my-M.sin(a-1.57)*wd)+' '+tr(px,py)+'Z'}
return st+'M'+tr(30,2)+'Q'+tr(76,58)+' '+tr(20,128)+'Q'+tr(44,62)+' '+tr(2,6)+'Z'}
function step(n){
if(!motionAllowed()){draw(0,0);B.style.visibility=rib.style.visibility=dust.style.visibility=hit.style.visibility='hidden';G.classList.remove('on');busy=0;return}
if(!t0){t0=ts=last=n}
var dt=M.min(.05,(n-last)/1000),t=(n-ts)/1000,p,g,u,x=469,y=447,b,z,c,on;last=n;
if(mode===0){
if(.75>t)z=20*ease(t/.75);else if(1.2>t)z=mix(20,5,ease((t-.75)/.45));else z=5+73*M.pow(clamp((t-1.2)/.75,0,1),2.4);
draw(z,0);
if(t>1.95){mode=1;ts=n;t=0;B.style.visibility=rib.style.visibility=dust.style.visibility='visible';ring(n,r.T[0][0],r.T[0][1])}
}
if(mode===1){
u=r.len-s;p=at(r,s);b=at(r,s+34);g=at(r,s+150);
c=M.atan2(b[1]-p[1],b[0]-p[0]);z=M.atan2(g[1]-b[1],g[0]-b[0])-c;while(z>M.PI)z-=TAU;while(-M.PI>z)z+=TAU;
on=s>r.s0?r.s1>s:false;
z=V*(1.06-.24*M.min(1,M.abs(z)/1.1))*(on?.86:1)*(.35+.65*ease(t/2.6))*(.3+.7*ease(u/760));
v+=(z-v)*M.min(1,dt*1.8);s=M.min(r.len,s+v*dt);p=at(r,s);x=p[0];y=p[1];
G.classList.toggle('on',on);
z=c-ang;while(z>M.PI)z-=TAU;while(-M.PI>z)z+=TAU;ang+=z*M.min(1,dt*9);
bank+=(clamp(z*2.2,-1,1)-bank)*M.min(1,dt*1.6);
g=M.max(.02,ease((t-.15)/2.3)*ease((r.len-s)/460));b=tail(n,x,y,g*SZ);rib.style.opacity=M.min(1,g*1.6);
z=.25+.75*ease(M.sin(t*.62-.4)+.6);c=.5-.5*M.cos(t*3.1);u=1-.36*z*c;
c=u*(1-.18*bank);u=u*(1+.18*bank);WG.setAttribute('d',wing(1,c,1)+wing(-1,u,1));W2.setAttribute('d',wing(1,c,.5)+wing(-1,u,.5));
BD.setAttribute('transform','scale('+(g*SZ).toFixed(3)+')');DR.setAttribute('r',(49*(1-g)).toFixed(1));DR.setAttribute('opacity',M.min(1,1.6*(1-g)).toFixed(2));c=ang*180/M.PI;
B.setAttribute('transform','translate('+n1(x)+' '+n1(y)+') rotate('+n1(c)+')');
spawn+=dt;if(spawn>.16){if(g>.3){spawn=0;c=b[M.floor(rnd(3,24))];z=dots[di++%26];z.t=0;z.x=c[0]+rnd(-26,26);z.y=c[1]+rnd(-26,26);z.vx=rnd(-12,12);z.vy=rnd(-4,20);z.r=rnd(2,5.5)}}
draw(78*(1-ease(t/.22)),M.min(ease(t/.3),ease((r.len-s-4)/70)));
if(s>=r.len-.5){mode=2;ts=n;t=0;B.style.visibility=rib.style.visibility='hidden';G.classList.remove('on');ux=.8;uy=.6;ring(n,469,447)}
}
if(mode===2){
if(t>2.6){draw(0,0);dust.style.visibility=hit.style.visibility='hidden';busy=0;return}
draw(30*M.exp(-1.9*t)*M.sin(t*9.5)*(1-t/2.6),0)
}
near=mode===1?(near?310:240)*k>M.hypot(x-ax,y-ay):false;
if(near||hv>0){hv=clamp(hv+(near?dt/1.5:-dt/1.9),0,1)}
dots.forEach(function(d){if(2.6>d.t){d.t+=dt;d.x+=d.vx*dt;d.y+=d.vy*dt;c=clamp(1-d.t/2.6,0,1);d.e.setAttribute('cx',d.x.toFixed(1));d.e.setAttribute('cy',d.y.toFixed(1));d.e.setAttribute('r',(d.r*c*(.7+.3*M.sin(d.t*6))).toFixed(1))}});
u=(n-flash)/850;if(1>u){hit.setAttribute('r',(50+150*(1-M.pow(1-u,3))).toFixed(1));hit.style.opacity=.6*(1-u)}else hit.style.visibility='hidden';
requestAnimationFrame(step)
}
requestAnimationFrame(step)
}
setTimeout(function(){run();setInterval(run,60000)},5000);
var lt=-1e4;q('.tap').addEventListener('click',function(e){var n=e.timeStamp;if(450>n-lt){lt=-1e4;run()}else lt=n})
})();
