// "In this town" blocky 3D engine. draw(t) renders one frame. Uses global THREE (r160).
const W=720,H=1280,T=THREE;
const out=document.createElement('canvas');out.width=W;out.height=H;const g=out.getContext('2d');
const R=new T.WebGLRenderer({antialias:true});R.setSize(W,H);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
const cam=new T.PerspectiveCamera(48,W/H,.1,200);
const mat=c=>new T.MeshStandardMaterial({color:c,roughness:.65});
const box=(p,w,h,d,c,x=0,y=0,z=0)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),c.isMaterial?c:mat(c));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;p.add(m);return m};
const rnd=s=>()=>(s=(s*16807)%2147483647)/2147483647;
function tex(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
function face(mood){return tex(128,128,x=>{x.fillStyle='#f2c29b';x.fillRect(0,0,128,128);x.fillStyle=x.strokeStyle='#222';x.lineWidth=7;
 const big=mood==='shock';for(const e of[38,90]){x.beginPath();x.arc(e,52,big?14:9,0,7);x.fill()}
 x.beginPath();if(big){x.arc(64,95,15,0,7);x.fill()}else if(mood==='angry'){x.arc(64,108,24,3.6,5.8);x.moveTo(22,28);x.lineTo(54,40);x.moveTo(106,28);x.lineTo(74,40);x.stroke()}else{x.arc(64,76,26,.4,2.7);x.stroke()}})}
function person(shirt,hair,hero){const p=new T.Group(),limb=(x,y,c,h)=>{const j=new T.Group();j.position.set(x,y,0);box(j,.34,h,.38,c,0,-h/2,0);p.add(j);return j};
 const legL=limb(-.2,1,0x34425a,1),legR=limb(.2,1,0x34425a,1);box(p,.9,1,.5,shirt,0,1.5,0);
 const armL=limb(-.63,1.95,shirt,.9),armR=limb(.63,1.95,shirt,.9);for(const a of[armL,armR])box(a,.35,.22,.39,0xf2c29b,0,-.9,0);
 const faces={},skin=mat(0xf2c29b),front=new T.MeshStandardMaterial({map:face('happy')});
 for(const m of['happy','shock','angry'])faces[m]=face(m);
 const head=new T.Mesh(new T.BoxGeometry(.72,.72,.72),[skin,skin,skin,skin,front,skin]);head.position.y=2.37;head.castShadow=true;p.add(head);
 box(p,.8,.24,.8,hair,0,2.82,0);box(p,.8,.5,.16,hair,0,2.55,-.36);
 if(hero){const s=new T.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5+Math.PI/2,r=i%2?.09:.22;s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}
  const m=new T.Mesh(new T.ShapeGeometry(s),mat(0xffd21f));m.position.set(0,1.6,.26);p.add(m)}
 p.u={legL,legR,armL,armR,front,faces};return p}
function prop(kind){const g=new T.Group();
 if(kind==='burger'){box(g,.9,.18,.9,0xd99a45,0,0,0);box(g,.95,.16,.95,0x6b3a20,0,.17,0);box(g,1,.06,1,0x55b947,0,.28,0);box(g,.9,.22,.9,0xe3a951,0,.42,0)}
 else if(kind==='phone'){box(g,.4,.7,.08,0x16181d);box(g,.34,.6,.02,0x6fd3ff,0,0,.05)}
 else if(kind==='fish'){box(g,1.1,.45,.25,0xff8a3d);box(g,.3,.6,.1,0xff6a2a,-.65,0,0);box(g,.1,.1,.3,0x111111,.35,.08,0)}
 else if(kind==='pillow'){box(g,1,.5,.7,0xf4f6ff)}
 else{box(g,.8,.8,.8,0xc48a4a);box(g,.82,.14,.82,0x8d5d2c)}
 return g}
const SKY={street:['#57b7ff','#d9f1ff',0x8d939c],field:['#3f9dff','#cdeaff',0x68bd45],shop:['#ffb45c','#ffe9c4',0xb5793f],school:['#9fd8ff','#f4f9ff',0xd8d2c4],night:['#0b1030','#3a2f6b',0x2b2f45]};
function sign(text,w){const t=tex(512,160,x=>{x.fillStyle='#fff';x.fillRect(0,0,512,160);x.fillStyle='#d81f2a';x.fillRect(0,0,512,18);x.fillRect(0,142,512,18);x.fillStyle='#111';x.textAlign='center';x.textBaseline='middle';x.font='900 58px sans-serif';x.fillText(text,256,82,480)});
 return new T.Mesh(new T.PlaneGeometry(w,w*160/512),new T.MeshBasicMaterial({map:t}))}
function buildShot(s,i){const sc=new T.Scene(),r=rnd(i*97+11),[top,bot,floor]=SKY[s.set]||SKY.street,night=s.set==='night';
 sc.background=tex(8,256,x=>{const q=x.createLinearGradient(0,0,0,256);q.addColorStop(0,top);q.addColorStop(1,bot);x.fillStyle=q;x.fillRect(0,0,8,256)});
 sc.fog=new T.Fog(bot,22,60);sc.add(new T.HemisphereLight(0xffffff,floor,night?.8:1.6));
 const sun=new T.DirectionalLight(night?0x9db4ff:0xfff0d0,night?1.2:2.2);sun.position.set(6,12,8);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-12,right:12,top:12,bottom:-12});sc.add(sun);
 box(sc,80,.2,80,floor,0,-.1,0);
 const cols=[0xffd23f,0x3ec6c0,0xf2647a,0x8f7ae5,0x5fb85a,0xf08a3c];
 if(s.set==='field'){for(let k=0;k<22;k++){const x=(r()-.5)*36,z=-6-r()*22;box(sc,.5,1.6,.5,0x7a4b26,x,.8,z);box(sc,2,2,2,0x3f9a3a,x,2.4,z)}}
 else if(s.set==='shop'||s.set==='school'){box(sc,18,9,.4,s.set==='shop'?0x8a4f2d:0xf3ead3,0,4.5,-5.5);
  for(let k=0;k<30;k++)box(sc,.5,.5+r()*.5,.4,cols[k%6],-5+(k%10)*1.1,3+Math.floor(k/10)*1.3,-5.1);
  for(const x of[-3.2,3.2]){box(sc,2,.15,1.2,0xb97a3d,x,1,-1.5);box(sc,1.7,1,.9,0x6e4626,x,.45,-1.5)}}
 else for(let k=0;k<9;k++){const x=(k-4)*3.6,h=4+r()*6,z=-9-r()*3;box(sc,3.3,h,3,cols[(k+i)%6],x,h/2,z);box(sc,3.5,.3,3.2,0xffffff,x,h,z);
  for(let y=1.2;y<h-.8;y+=1.5)for(const dx of[-.8,.8])box(sc,.8,.9,.1,night?new T.MeshBasicMaterial({color:0xffe28a}):0x2e5b86,x+dx,y,z+1.52)}
 if(s.sign){const m=sign(s.sign,3.6);m.position.set(0,4.3,-3.5);sc.add(m)}
 const hero=person(0x1f6fe0,0x4a2a14,true);sc.add(hero);
 const crowd=[];for(let k=0;k<(s.crowd??5);k++){const p=person(cols[(k+i)%6],[0x222222,0x6b3a20,0xd9c27a,0xcfcfcf][k%4]);p.position.set((k%2?1:-1)*(1.6+(k>>1)*.8),0,-1-(k>>1)*1.1-r()*.5);sc.add(p);crowd.push(p)}
 const item=s.prop?prop(s.prop):null;if(item)sc.add(item);
 return{sc,hero,crowd,item,s}}
function pose(p,act,t,ph){const{legL,legR,armL,armR}=p.u,w=Math.sin(t*9+ph);
 for(const l of[legL,legR,armL,armR])l.rotation.set(0,0,0);p.position.y=Math.abs(Math.sin(t*2+ph))*.03;p.rotation.z=0;
 if(act==='walk'){legL.rotation.x=w*.6;legR.rotation.x=-w*.6;armL.rotation.x=-w*.5;armR.rotation.x=w*.5}
 else if(act==='jump'){p.position.y=Math.abs(Math.sin(t*4+ph))*1.1;armL.rotation.z=-2.6;armR.rotation.z=2.6}
 else if(act==='wave')armR.rotation.z=2.5+w*.35;
 else if(act==='point')armR.rotation.x=-1.55;
 else if(act==='panic'){armL.rotation.z=-2.7+w*.5;armR.rotation.z=2.7+w*.5;p.rotation.z=w*.08}
 else if(act==='hold'){armL.rotation.x=armR.rotation.x=-1.55}
 else if(act==='lift'){armL.rotation.x=armR.rotation.x=-3.05}}
let shots,D;
window.init=d=>{D=d;shots=d.shots.map(buildShot)};
window.draw=t=>{let i=D.shots.findIndex(s=>t<s.end);if(i<0)i=D.shots.length-1;const{sc,hero,crowd,item,s}=shots[i],k=(t-D.shots[i].start)/(s.end-s.start),lt=t-s.start;
 const act=s.action||'wave';hero.position.x=0;hero.position.z=act==='walk'?-1.5+k*2.5:.5;pose(hero,act,lt,0);
 crowd.forEach((p,n)=>pose(p,s.crowdAction||'wave',lt,n*1.7));
 hero.u.front.map=hero.u.faces[s.mood||'happy'];
 if(item){ // hands stay in contact for hold/lift
  const z=hero.position.z;if(act==='lift')item.position.set(0,hero.position.y+3.2,z);else if(act==='hold')item.position.set(0,1.95,z+.95);else item.position.set(1.25,.45,z+.4)}
 const e=1-Math.pow(1-k,3),v=i%4;
 if(v===0){cam.position.set(0,2.6,11-e*3.5)}else if(v===1){cam.position.set(-4+e*3,1,6.5)}else if(v===2){cam.position.set(0,6.5-e*2,8)}else{cam.position.set(1.5-e,2.4,5.2-e*.6)}
 cam.lookAt(0,v===3?2.1:1.8,hero.position.z);R.render(sc,cam);g.drawImage(R.domElement,0,0);
 const c=D.captions.find(c=>t>=c.start&&t<c.end);if(c){const pop=1+.25*Math.max(0,1-(t-c.start)*9);g.save();g.translate(W/2,H*.68);g.scale(pop,pop);g.font='900 76px "DejaVu Sans",sans-serif';g.textAlign='center';g.lineJoin='round';g.lineWidth=16;g.strokeStyle='#000';g.fillStyle='#ffe81f';g.strokeText(c.text,0,0,640);g.fillText(c.text,0,0,640);g.restore()}
 return out.toDataURL('image/jpeg',.9)};
