/* v6(Codex第3案継承版)の「電話が多くて受付の手が止まる」実演をそのまま移したもの。
   3択: 予約画面の変更前後 / 駅の東口からAOBAまでの3D道案内(three.js) / 予約日の変更。この実演の中だけを探す */
(() => {
const root = document.querySelector('.aoba-demo'); if (!root) return;
const $=q=>root.querySelector(q),all=q=>Array.from(root.querySelectorAll(q));
const rm=matchMedia("(prefers-reduced-motion: reduce)").matches;
let moviePaused=false;
function cityTour(panel){
 const canvas=panel.querySelector('canvas'),cap=panel.querySelector('strong'),cover=panel.querySelector('img'),labels=panel.querySelectorAll('span');
 const T=window.THREE;
 const ctx=canvas.getContext('webgl2',{antialias:true,alpha:false})||canvas.getContext('webgl',{antialias:true,alpha:false});
 if(!ctx){
  panel.classList.add('map-2d');
  const diagram=document.createElementNS('http://www.w3.org/2000/svg','svg');
  diagram.setAttribute('viewBox','0 0 360 230');
  diagram.setAttribute('role','img');
  diagram.setAttribute('aria-label','駅の東口からAOBAまでの案内図。白い壁と木の扉が目印');
  diagram.classList.add('route-sketch');
  diagram.innerHTML=`<rect width="360" height="230" fill="#edf1f7"/>
   <path d="M0 73H360 M0 128H360 M0 176H360 M123 0V230 M238 0V230" stroke="#fff" stroke-width="18" fill="none"/>
   <g fill="#d6deea"><rect x="32" y="90" width="53" height="21" rx="3"/><rect x="150" y="149" width="63" height="11" rx="3"/><rect x="269" y="146" width="44" height="13" rx="3"/><rect x="151" y="92" width="66" height="13" rx="3"/><rect x="270" y="88" width="48" height="24" rx="3"/></g>
   <path d="M70 176H123V128H238V73H265V61" stroke="#304fa8" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
   <circle cx="70" cy="176" r="5" fill="#304fa8"/><circle cx="265" cy="61" r="6" fill="#304fa8"/>
   <g fill="#fff" stroke="#d0d9e8"><rect x="24" y="136" width="92" height="28" rx="5"/><rect x="227" y="20" width="76" height="28" rx="5"/></g>
   <g fill="#1c2d57" font-family="system-ui,sans-serif" font-size="15" font-weight="700" text-anchor="middle"><text x="70" y="155">駅 東口</text><text x="265" y="39">AOBA</text></g>`;
  panel.append(diagram);
  cap.textContent="白い壁と木の扉が目印です。";
  return ()=>{};
 }
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(34,1,.1,110),renderer=new T.WebGLRenderer({canvas,context:ctx,antialias:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 scene.background=new T.Color(0xe9f0fb);scene.fog=new T.FogExp2(0xf4faff,.019);
 const sun=new T.DirectionalLight(0xf8fbff,2.68);sun.position.set(-9,15,7);sun.castShadow=true;
 Object.assign(sun.shadow.camera,{left:-15,right:15,bottom:-14,top:14,near:.1,far:50});
 sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.016;sun.shadow.bias=-.00016;
 scene.add(sun,new T.HemisphereLight(0xfffaff,0xc8dcf3,1.65));
 const cube=new T.BoxGeometry(),leaf=new T.IcosahedronGeometry(.5,1),mat=new T.MeshStandardMaterial({roughness:.86}),batches=new Map();
 let seed=883;const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const train=new T.Group();scene.add(train);
 function block(x,y,z,w,h,d,col,geo=cube,parent=scene,rot=0){
 const k=parent.id+'-'+geo.id;if(!batches.has(k))batches.set(k,{geo,parent,items:[]});
 const tr=new T.Object3D();tr.position.set(x,y+h*.5,z);tr.scale.set(w,h,d);tr.rotation.y=rot;tr.updateMatrix();batches.get(k).items.push([tr.matrix,new T.Color(col)])}
 const chalk=0xf7fbff,ink=0x465757,roof=0xe0ded6,walk=0xf1f7fb;
 block(0,-.34,0,60,.30,60,0xb1b1ad);
 function tree(x,z,h=1){
 block(x,0,z,.06,.68*h,.06,0x70624d);
 for(let k=0;k<4;k++)block(x+.12*Math.sin(k*2),(.38+.08*k)*h,z+.12*Math.cos(k*2),.44*h,.57*h,.46*h,[0x759589,0x93ab8a,0xa9b792,0x568078][Math.floor(rand()*4)],leaf,scene,k)
 }
 function house(x,z,w,d,h){
 const col=[0xdee5f1,0xd5deef,0xe9f1fd,0xcad7eb,0xf4f9ff][Math.floor(rand()*5)];
 block(x,0,z,w,h,d,col);block(x,h,z,w+.04,.065,d+.04,chalk);block(x,h+.065,z,w-.14,.012,d-.14,roof);
 if(rand()>.44)block(x+.14,h+.07,z,.36,.19,.32,0xc8d7ec);
 for(let j=.14;j<h-.24;j+=.46){
 const glass=rand()>.25?0x919b99:0xb5bfbc;
 block(x,j,z+d/2,w*.76,.21,.01,glass);
 block(x-w/2,j,z,.01,.21,d*.73,glass);
 if(j>.55)block(x,j-.07,z+d/2,w*.88,.045,.17,chalk);
 }
 for(let u=-1;u<=1;u++)block(x+u*w*.24,.1,z+d/2+.012,.029,h-.1,.025,col)
 }
 for(let i=-4;i<4;i++)for(let j=-6;j<6;j++){
 const x=i*3+1.5,z=j*3+1.5;if(i===-3)continue;
 block(x,-.04,z,2.32,.075,2.32,walk);
 if(i===1&&j===-2){
 block(4.36,.035,-4.48,1.8,1.12,1.44,0xc7ddff);
 block(4.36,.09,-3.75,1.59,.86,.05,0x4d615e);
 for(let a=0;a<6;a++)block(3.6+.30*a,.07,-3.71,.05,.91,.06,0xd5a978);
 block(4.36,1.1,-4.4,2.01,.13,1.72,0xdfecfb);tree(5.42,-3.68);continue}
 if(i===0&&j===0){for(let k=0;k<7;k++)tree(.5+rand()*1.9,1.07+rand()*1.35,.56+rand()*.26);continue}
 const near=Math.abs(z)<6&&Math.abs(x)<7;
 if(near&&((i===-2&&j===1)||(i===1&&j===0))){tree(x-.74,z-.6,.7);tree(x+.7,z+.4,.97);continue}
 const low=near&&j>=-1;
 for(let k=-1;k<=1;k+=2){
 const h=low?.38+rand()*.37:near?.7+rand()*1.48:.72+rand()**2*4.7;
 house(x+k*.516,z-.13,.78+rand()*.21,1.28+rand()*.49,h)}
 tree(x+.68,z+.91,.6+rand()*.42)
 }
 for(let k=-36;k<=36;k++){
 const t=k*.5;
 for(let i=-3;i<4;i++){if(i===-3)continue;if(k%6!==0)block(i*3,-.038,t,.021,.005,.21,0xf1f5fa);if(k%6!==0&&t>-6)block(t,-.038,i*3,.21,.005,.021,0xf1f5fa)}
 }
 for(let x=-6;x<=6;x+=3)for(let z=-6;z<=6;z+=3)for(let j=-3;j<=3;j++)block(x+j*.079,-.034,z+.48,.048,.009,.18,chalk);
 block(-7.55,-.04,0,1.89,.15,40,roof);
 for(const x of [-7.82,-7.32])block(x,.108,0,.058,.04,40,ink);
 for(let i=-80;i<=80;i++)block(-7.57,.105,i*.25,.92,.024,.085,0x958676);
 for(let k=0;k<6;k++){
 const z=k*2.34;
 block(-7.56,.15,z,.68,.52,2.29,chalk,cube,train);block(-7.56,.3,z,.69,.073,2.29,0x2a8079,cube,train);
 for(let i=0;i<6;i++)block(-7.56,.43,z-.91+i*.364,.69,.14,.295,ink,cube,train)
 block(-7.56,.67,z,.44,.053,1.72,roof,cube,train)}
 block(-6.65,.02,3,1.21,.7,3.43,0x9caaa8);block(-6.65,.72,3,1.38,.13,3.7,chalk);
 for(let i=0;i<12;i++)block(-6,.05,1.48+i*.28,.12,.64,.09,chalk);
 for(const {geo,parent,items} of batches.values()){
 const mesh=new T.InstancedMesh(geo,mat,items.length);
 items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)});mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh)}
 const path=[[-5.97,3],[-3,3],[-3,0],[3,0],[3,-3],[4.4,-3],[4.4,-3.68]].map(([x,z])=>new T.Vector3(x,.103,z));
 const line=new T.CurvePath();
 for(let j=1;j<path.length;j++)line.add(new T.LineCurve3(path[j-1],path[j]));
 const geo=new T.TubeGeometry(line,400,.072,10,false);
 const route=new T.Mesh(geo,new T.MeshBasicMaterial({color:0x0069df}));route.renderOrder=2;route.material.depthTest=false;scene.add(route);
 const ball=new T.Mesh(new T.SphereGeometry(.173,24,16),new T.MeshBasicMaterial({color:0x1251ed}));ball.renderOrder=3;ball.material.depthTest=false;scene.add(ball);
 const circle=new T.Mesh(new T.RingGeometry(.36,.403,44),new T.MeshBasicMaterial({color:0x006cff,transparent:true,side:T.DoubleSide}));circle.rotation.x=-Math.PI/2;scene.add(circle);
 const compactFraming=matchMedia('(max-width:850px)');
 const overview=new T.Vector3(-.45,-.05,-.1),wideStart=new T.Vector3(-.65,0,.1);
 const target=new T.Vector3(),pin=new T.Vector3();
 let on=false,last=0,elapsed=rm?8:0,raf=0,w=0,h=0,captionTop=0;
 let pinSizes=[];
 function fit(){
  const nextW=canvas.clientWidth,nextH=canvas.clientHeight;
  if(!nextW||!nextH)return;
  if(w!==nextW||h!==nextH){
   w=nextW;h=nextH;renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()
  }
  pinSizes=Array.from(labels,e=>[e.offsetWidth,e.offsetHeight]);
  captionTop=cap.offsetTop;
 }
 fit();const resize=new ResizeObserver(fit);resize.observe(panel);resize.observe(cap);labels.forEach(e=>resize.observe(e));
 const clip=x=>Math.max(0,Math.min(1,x)),smooth=x=>clip(x)**2*(3-2*clip(x));
 function render(now){
 if(!on)return;
 raf=requestAnimationFrame(render);
 if(now-last<32)return;
 if(!moviePaused)elapsed=(elapsed+Math.min((now-last)/1000,.07))%13.5;last=now;
 const t=elapsed,p=smooth((t-.5)/7.9),focus=line.getPointAt(p),a=smooth(t/3.5),end=smooth((t-6.8)/3.3);
 geo.setDrawRange(0,Math.ceil(400*p)*60);ball.position.copy(focus);circle.position.copy(focus);circle.scale.setScalar(.55+t%1);circle.material.opacity=1-t%1;
 train.position.z=10-t*3.5;
 const compact=compactFraming.matches;
 // Keep both landmarks in view on mobile until the original approach to the door.
 target.lerpVectors(compact?overview:wideStart,focus,compact?.13+.065*a+.805*end:.1+.63*a+.27*end);
 const z=compact?Math.max(1,1.78/cam.aspect)*(1-.055*a-.625*end):(1+.65*Math.max(0,1.4-cam.aspect))*(1-.39*a-.35*end);
 const r=.24-.44*p;
 cam.position.set(target.x+13*z*Math.sin(r),(compact?target.y:0)+17*z,target.z+11*z*Math.cos(r));cam.lookAt(target);cam.updateMatrixWorld();
 const fade=smooth((t-9.3)/.78)*(1-smooth((t-12.85)/.6));cover.style.opacity=fade;
 const msg=t<2.9?'東口を出て、最初の角を左へ。':t<5.45?'大通りを右に曲がり、まっすぐ。':t<9.65?'二つ目の角を左へ。次の路地を右に。':'白い壁と、木の扉が目印です。';
 if(cap.textContent!==msg){cap.textContent=msg;captionTop=cap.offsetTop}
 labels.forEach((e,i)=>{
  pin.copy(path[i?path.length-1:0]);
  if(!compact)pin.y=i?1.5:1.05;
  pin.project(cam);
  const x=(1+pin.x)/2,y=(1-pin.y)/2;
  e.style.left=x*100+'%';e.style.top=y*100+'%';
  if(!compact){
   e.style.opacity=Math.abs(pin.x)<.73&&Math.abs(pin.y)<.73?1-fade:0;return
  }
  // The arrow tip is the route endpoint; never clamp the bubble away from that point.
  const [labelW,labelH]=pinSizes[i]||[0,0];
  const px=x*w,py=y*h;
  const room=Math.min(px-labelW/2-6,w-px-labelW/2-6,py-labelH-11,captionTop-py-6);
  e.style.opacity=pin.z>-1&&pin.z<1?clip(room/10)*(1-fade):0
 });
 panel.querySelector('i').style.transform='scaleX('+t/13.5+')';
 if(fade<1)renderer.render(scene,cam)
 }
 const watch=new IntersectionObserver(([e])=>{on=e.isIntersecting;cancelAnimationFrame(raf);if(on)raf=requestAnimationFrame(render)});watch.observe(panel);
 return ()=>{on=false;cancelAnimationFrame(raf);watch.disconnect();resize.disconnect();scene.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose();o.dispose?.()}});renderer.dispose();renderer.forceContextLoss()}
}
const cases=[
 ['web','答えを、予約ボタンのすぐ上に。','「よくある質問」にだけ書いてあったタオルの案内。予約ページにも同じ案内があれば、初めての人が電話で確かめずに済みます。'],
 ['video','駅を出てから、お店の扉まで。','「二つ目の角って、ここかな？」と迷ったら、予約メールから動画を再生。曲がる場所も、目印の白い壁と木の扉も、その場で確かめられます。'],
 ['calendar','夜、仕事が終わってからでも。','電話の受付が終わったあとも、スマホで空いている日に予約を移せます。日時を選んで、変更を試してみてください。']
];
function setMovie(){
 const b=$('.movie'),paused=moviePaused;
 b.setAttribute('aria-pressed',paused);b.setAttribute('aria-label','道案内のアニメーションを'+(paused?'再生':'停止'));$('.movie em').textContent=paused?'▶':'Ⅱ'
}
function setupCal(){
 const slots=['6月11日','6月12日','6月13日'],hours=['14時','10時','16時'];
 let chosen=0;
 $('.slots').innerHTML=slots.map((v,i)=>'<button aria-pressed="'+(i===0)+'">'+v+'<br>'+hours[i]+'</button>').join('');
 const btns=all('.slots button');
 btns.forEach((b,i)=>b.onclick=()=>{chosen=i;btns.forEach((a,j)=>a.setAttribute('aria-pressed',i===j))});
 $('#confirm').onclick=()=>{$('.cal').innerHTML='<div class="result" role="status">予約を変更しました<br><b>'+slots[chosen]+'　'+hours[chosen]+'</b></div><button class="reset">もう一度試す</button>';$('.reset').onclick=()=>showCase(2);$('.reset').focus({preventScroll:true})};
}
let dispose=null;function showCase(i){if(dispose){dispose();dispose=null}
 const [id,title,desc]=cases[i];all('.choice').forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
 const stage=$('.stage');stage.dataset.id=i;stage.replaceChildren($('#aoba-'+id).content.cloneNode(true));
 $('#example figcaption h3').textContent=title;$('#example figcaption p').textContent=desc;
 if(i===1){moviePaused=false;moviePaused=rm;dispose=cityTour($(".film"));if($(".film.map-2d")){$(".movie").setAttribute("aria-label","駅の東口からAOBAまでの道案内図");$(".movie").setAttribute("aria-disabled","true");$(".movie").tabIndex=-1}else{setMovie();$('.movie').onclick=()=>{moviePaused=!moviePaused;setMovie()}}}
 if(i===2)setupCal();
}
all('.choice').forEach((b,i)=>b.onclick=()=>{showCase(i);if(innerWidth<=850 && $('#example figure').getBoundingClientRect().bottom>innerHeight) $('#example figure').scrollIntoView({block:'start',behavior:rm?'instant':'smooth'})});showCase(0);
})();
