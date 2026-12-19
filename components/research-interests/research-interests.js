(() => {
if(customElements.get('research-interests')) return
customElements.define('research-interests', class extends HTMLElement {
connectedCallback(){
if(this.shadowRoot) return
const root=this.attachShadow({mode:'open'})
root.innerHTML=`<style>
/* Text, lines and surfaces use the host page's CSS variables when present
   (--fg, --muted, --line, --code-bg, --link); the fallbacks keep the
   original look when the element is used on its own. Figures are unchanged. */
*{box-sizing:border-box}
:host{display:block;container-type:inline-size;color:var(--research-ink,#112e44);font-size:inherit}
section{width:min(1190px,100%);margin:1rem auto;display:grid;grid-template-columns:repeat(3,1fr);border-block:1px solid var(--line,#83949a)}
button{padding:22px 6%;position:relative;display:flex;flex-direction:column;align-items:flex-start}
button{background:none;color:inherit;border:0;font:inherit;text-align:left;cursor:pointer;transition:background .3s}
button:nth-child(n+4){border-top:1px solid var(--line,#bfcacb)}
button:not(:nth-child(3n+1)){border-left:1px solid var(--line,#bfcacb)}
button:hover,button:focus-visible,button.on{background:var(--code-bg,#eff5f3)}
button:focus-visible{outline:2px solid var(--link,teal);outline-offset:-2px;z-index:1}
small,b{font-size:.72rem;font-weight:400;letter-spacing:.045em;color:var(--muted,#156962);text-transform:uppercase}
button:hover b,button:focus-visible b,button.on b{color:var(--fg,#156962)}
strong{font:normal 1.1rem/1.3 var(--research-heading,Georgia,serif);text-wrap:balance}
span{margin-top:6px;color:var(--muted,#4c626e);font-size:.93rem;line-height:1.5;text-wrap:pretty}
canvas{width:100%;aspect-ratio:340/184;margin:4px 0 14px;border-radius:2px;background:var(--research-figure-bg,transparent)}
em{display:inline-block;width:10px;height:12px;background:currentColor;clip-path:polygon(0 0,100% 50%,0 100%);vertical-align:middle}
b{position:absolute;right:6%;top:23px}
.on em{clip-path:polygon(0 0,35% 0,35% 100%,65% 100%,65% 0,100% 0,100% 100%,0 100%)}
@container(max-width:950px){section{grid-template-columns:1fr 1fr}section button:nth-child(n){border-left:0}section button:nth-child(even){border-left:1px solid var(--line,#bfcacb)}button:nth-child(3){border-top:1px solid var(--line,#bfcacb)}}
@container(max-width:600px){section{display:block;margin:16px auto}section button:nth-child(n){width:100%;border:0;border-top:1px solid var(--line,#bfcacb)}section button:first-child{border-top:0}strong{font-size:1.15rem}}
</style>
<section lang="en" aria-label="Research interests"></section>
`

const topics=[
['Bayesian Deep Learning','How can we make Bayesian inference practical for modern deep neural networks?'],
['Predictive Bayes for Large-Scale Models','Can we quantify epistemic uncertainty directly from a model’s predictions, without specifying a prior over its parameters?'],
['Foundation Models for Statistical Inference','Can we train a single model to perform statistical inference across a wide range of datasets and tasks?'],
['Self-Improving AI Agents','How can AI agents generate their own experiences and learn from them to continually improve?'],
['AI Safety and Alignment','How can we ensure that increasingly capable AI systems remain safe and aligned with human values?'],
['AI for Weather Forecasting','How can we develop accurate, efficient, and reliable probabilistic weather forecasting models?']]
const {sin,cos,exp,sqrt,PI}=Math,T=2*PI,N='#123953',B='#3167bc',G='#008577',R='#de5835',W='#faf9f5'
let c,seed
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)),bell=x=>exp(-x*x/2)
function line(a,color=N,w=1,alpha=1,fill=false){
c.beginPath();a.forEach(([x,y])=>c.lineTo(x,y));c.globalAlpha=alpha;c.strokeStyle=c.fillStyle=color;c.lineWidth=w;fill?c.fill():c.stroke();c.globalAlpha=1}
function dot(x,y,r,col=N,a=1){c.beginPath();c.arc(x,y,r,0,T);c.fillStyle=col;c.globalAlpha=a;c.fill();c.globalAlpha=1}
function node(x,y,col=R){dot(x,y,6,W);dot(x,y,4.3,col)}
function grid(){for(let x=20;x<=320;x+=15)for(let y=17;y<180;y+=15)dot(x,y,.75,N,.2)}
function draw(k,t){
seed=42;c.clearRect(0,0,340,184);c.lineJoin=c.lineCap='round'
const u=(1-cos(T*t))/2
if(k===0){
grid()
const pts=[35,61,89,226,250,303],f=x=>94-39*sin(x/39-.45)+12*cos(x/23),s=x=>36*pts.reduce((v,p)=>v*(1-.91*bell((p-x)/22)),1)*(1-.94*u*bell((x-158)/25)),m=x=>f(x)-29*u*bell((x-158)/26)
const curve=h=>seq(161,i=>[10+i*2,h(10+i*2)])
for(let j=1;j<=4;j++)line([...curve(x=>m(x)+s(x)*j*.42),...curve(x=>m(x)-s(x)*j*.42).reverse()],B,1,.075,true)
for(let j=0;j<23;j++){let a=rand()*T,b=rand()*T;line(curve(x=>m(x)+s(x)*(sin(x/34+a)+.59*cos(x/17+b))),j%3?B:G,1,.52)}
line(curve(m),N,2);pts.forEach(x=>node(x,f(x)));dot(158,f(158)-29,7*u,R);dot(158,f(158)-29,12*u,R,.2)
}
if(k===1){
grid()
let h=seq(42,i=>[9+i*2,90+13*sin(i/7)+5*cos(i/2)+10*(rand()-.5)])
line(h,N,2);let y=h.at(-1)[1]
let chosen,step=Math.floor(100*(t*3%1));for(let j=0;j<70;j++){
let v=0,a=rand()*T,b=rand()*T,mode=j%3-1,col=[G,B,R][mode+1]
let path=seq(101,i=>{let z=i/100;v=.93*v+4*(rand()-.5);return [91+2.32*i,y+(92-y+mode*51)*z+sin(z*PI)*(19*sin(z*5+a)+12*cos(z*9+b))+v]})
if(j===30+Math.floor(t*3))chosen=path;line(path,col,.95,.36);let [x,q]=path[Math.floor(100*(t+j/70)%100)];dot(x,q,1.8,col,.84)
}
line([[91,13],[91,170]],N,1,.4);node(91,y,N)
line(chosen.slice(0,step+1),N,2);node(...chosen[step],N)
let z=step/100,weights=seq(3,j=>bell((chosen[step][1]-y-(92-y+(j-1)*51)*z)/20))
weights.forEach((v,j)=>line([[32+15*j,165],[32+15*j,165-50*v/weights.reduce((a,b)=>a+b)]],[G,B,R][j],9))
}
if(k===2){
 // Three independent contexts, one shared inference rule. Gaussian process
 // regression supplies illustrative densities, not trained PFN outputs.
 grid()
 const query=.13+.74*u
 const layers=[3,6,7,6,3].map((n,l)=>seq(n,i=>[127+20*l,92+(i-(n-1)/2)*13]))
 for(let l=1;l<layers.length;l++)for(const a of layers[l-1])for(const b of layers[l])line([a,b],N,.85,.29)
 for(const layer of layers)for(const a of layer){dot(...a,4.5,W);dot(...a,3.2,N)}
 for(let j=0;j<3;j++){
  const col=[G,B,R][j],y=34+58*j,base=y+20
  const xs=[[0,.09,.17,.26,.39,.49,.56,.66,.75,.86,.94,1],[0,.08,.19,.28,.7,.79,.89,1],[0,.13,.2,.29,.42,.55,.59,.7,.85,.94,1]][j]
  const ys=xs.map(x=>[1.65*x-.83,.78*cos(6*x),.8*sin(6*x+.3)][j]+.25*(rand()-.5))
  const kernel=(x,z)=>bell((x-z)/.25),noise=.028
  // Solve with Cholesky factors of K + noise I.
  let L=[],a=[],b=[]
  for(let i=0;i<xs.length;i++){
   L[i]=[]
   let v=ys[i],w=kernel(query,xs[i])
   for(let h=0;h<=i;h++){
    let e=kernel(xs[i],xs[h])
    for(let l=0;l<h;l++)e-=L[i][l]*L[h][l]
    if(h===i)L[i][i]=sqrt(e+noise)
    else{L[i][h]=e/L[h][h];v-=L[i][h]*a[h];w-=L[i][h]*b[h]}
   }
   a.push(v/L[i][i]);b.push(w/L[i][i])
  }
  const mu=a.reduce((v,z,i)=>v+z*b[i],0),sd=sqrt(1+noise-b.reduce((v,z)=>v+z*z,0))
  line([[10,y-19],[10,base],[91,base]],N,.8,.45)
  let xq=15+72*query
  c.setLineDash([2,3]);line([[xq,y-19],[xq,base]],N,1.1,.65);c.setLineDash([])
  dot(xq,base,2.6,N)
  xs.forEach((x,i)=>dot(15+72*x,y-19*ys[i],2.6,col))
  let density=seq(101,i=>[244+.89*i,base-7.2/sd*bell(((i-50)/30-mu)/sd)])
  line([[244,base],...density,[333,base]],col,1,.16,true)
  line(density,col,1.9);line([[244,base],[333,base]],N,.8,.45)
  for(let side=0;side<2;side++){
   let path=seq(51,i=>{let z=i/50;return [side?207+32*z:94+33*z,y+(j-1)*(-45)*(.5-.5*cos(PI*(side?1-z:z)))]})
   line(path,col,1.4,.65);dot(...path[Math.floor(50*((t*3+j*.16)%1))],2.8,col)
   dot(...layers[side*4][j],3.4,col)
  }
 }
}
if(k===3){
let stage=Math.floor(t*3),map=new Set([4,19,49,64,79,25,40,55,85,100,115,75,76,77,37,52,67,112,113,114,stage===1?34:94,stage===2?70:10])
const xy=i=>[23+i%15*21,18+Math.floor(i/15)*21],neighbors=i=>[i-1,i+1,i-15,i+15].filter(j=>j>=0&&j<120&&!map.has(j)&&Math.abs(j%15-i%15)<=1)
let d={14:0},q=[14];for(let i of q)for(let j of neighbors(i))if(d[j]==null){d[j]=d[i]+1;q.push(j)}
for(let i=0;i<120;i++){let [x,y]=xy(i);if(map.has(i)){c.fillStyle=N;c.fillRect(x-8,y-8,16,16)}else dot(x,y,1.35,N,.3)}
for(let j=0;j<24;j++){
let path=[105],i=105
while(path.length<65&&i!==14){let opts=neighbors(i),best=opts.filter(a=>d[a]<d[i]);if(best.length&&rand()>.55)opts=best;i=opts[Math.floor(rand()*opts.length)];path.push(i)}
line(path.map(xy),B,1.7,.085)}
let path=[105];while(path.at(-1)!==14){let i=path.at(-1);path.push(neighbors(i).find(a=>d[a]<d[i]))}
line(path.map(xy),G,3);node(...xy(105),G);node(...xy(14));let z=t*3%1*(path.length-1),p=xy(path[Math.floor(z)]),r=xy(path[Math.ceil(z)]);node(...p.map((v,i)=>v+(r[i]-v)*(z%1)),B)
}
if(k===4){
grid()
for(let j=0;j<12;j++){
let r=9+j*3.25;line(seq(101,i=>{let a=T*i/100;return[165+r*1.12*cos(a),91+r*sin(a)]}),R,1,.6)}
c.setLineDash([4,5]);line([[20,115],[320,65]],R,1.4);c.setLineDash([])
for(let j=0;j<34;j++){
let side=j%4===0?1:-1,a=rand(),b=rand()
let path=seq(151,i=>{let x=i/150;return[20+300*x,115-50*x+sin(PI*x)*(side*(52+24*a+7*u)+9*sin(T*x+T*b))]})
line(path,side>0?B:G,1.15,.48);let p=path[Math.floor(150*((t+j/34)%1))];dot(...p,2,side>0?B:G)}
node(20,115,N);node(320,65,G)
}
if(k===5){
c.save();c.translate(170,92);c.beginPath();c.arc(0,0,88,0,T);c.clip()
let g=c.createRadialGradient(-31,-42,4,0,0,92);g.addColorStop(0,'#387ba1');g.addColorStop(1,'#092c49');c.fillStyle=g;c.fillRect(-90,-90,180,180)
for(let i=-5;i<=5;i++){
line(seq(101,j=>[88*sin(i*.27)*sin(PI*j/100),88*cos(PI*j/100)]),W,.6,.38)
line([[-90,88*sin(i*.26)],[90,88*sin(i*.26)]],W,.6,.32)}
for(let j=0;j<1800;j++){
let x=rand()*182-91,y=rand()*182-91,col=j%4?'#9ce9d5':W
let a=seq(32,i=>{let dx=x-21,dy=y+3,r=Math.hypot(dx,dy)+2;x+=.53+.29*sin(y/8)-dy/r*1.38;y+=dx/r*1.38+.29*cos(x/13);return[x,y]})
line(a,col,.7,.19);let m=Math.floor((t*2+j*.137)%1*25);line(a.slice(m,m+6),col,1,.68)}
c.restore()
for(let j=0;j<14;j++){
let p=seq(101,i=>{let z=i/100;return[191+127*z-60*z*z+(j-6)*6*z*z,89-81*z*z+2*j*z]})
line(p,'#f77f46',1.1,.75);dot(...p[Math.floor(100*t)],1.65,R)}
node(191,89)
}}
const buttons=topics.map(([title,desc],k)=>{
let el=document.createElement('button')
el.type='button';el.innerHTML='<small>Fig. 0'+(k+1)+'</small><b aria-hidden="true"><em></em></b><canvas width="1020" height="552" aria-hidden="true"></canvas><strong>'+title+'</strong><span>'+desc+'</span>'
root.querySelector('section').append(el)
let ctx=el.querySelector('canvas').getContext('2d');ctx.scale(3,3)
let t=.19,prev=0,frame,playing=false
function paint(){c=ctx;draw(k,t)}
function tick(now){if(!playing)return;if(prev)t=(t+Math.min(now-prev,50)/5800)%1;prev=now;paint();frame=requestAnimationFrame(tick)}
function play(on){if(on===playing)return;playing=on;el.classList.toggle('on',on);el.setAttribute('aria-pressed',on);cancelAnimationFrame(frame);prev=0;if(on)frame=requestAnimationFrame(tick)}
el.setAttribute('aria-pressed','false')
el.onpointerenter=e=>{if(e.pointerType==='mouse'&&!matchMedia('(prefers-reduced-motion: reduce)').matches)play(true)}
el.onpointerleave=e=>{if(e.pointerType==='mouse')play(false)}
el.onclick=()=>{buttons.forEach(stop=>stop!==play&&stop(false));play(!playing)}
el.onblur=()=>play(false);paint();return play})
this.stopAll=()=>buttons.forEach(stop=>stop(false))
}
disconnectedCallback(){this.stopAll?.()}
})
})()
