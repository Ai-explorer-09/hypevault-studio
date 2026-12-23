// HypeVault blocky 3D engine v2. init(data) then draw(t) -> JPEG data URL. Global THREE r160.
const T=THREE,W=window.RW||810,H=Math.round(W*16/9);
const out=document.createElement('canvas');out.width=W;out.height=H;const g=out.getContext('2d');
const R=new T.WebGLRenderer({antialias:true});R.setSize(W,H);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.08;
const cam=new T.PerspectiveCamera(46,W/H,.1,300);
const rnd=s=>()=>(s=(s*16807)%2147483647)/2147483647;
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ease=k=>k*k*(3-2*k);
const MC={},mat=(c,o={})=>MC[c+JSON.stringify(o)]||=new T.MeshStandardMaterial({color:c,roughness:.55,...o});
const GC={};function rbox(w,h,d,r){const key=[w,h,d,r]+'';if(GC[key])return GC[key];const q=new T.BoxGeometry(w,h,d,5,5,5),p=q.attributes.position,n=q.attributes.normal,v=new T.Vector3(),c=new T.Vector3();r=Math.min(r,w/2,h/2,d/2);
 for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);c.set(cl(v.x,-w/2+r,w/2-r),cl(v.y,-h/2+r,h/2-r),cl(v.z,-d/2+r,d/2-r));v.sub(c);if(v.lengthSq()>1e-9){v.normalize();n.setXYZ(i,v.x,v.y,v.z);v.multiplyScalar(r).add(c);p.setXYZ(i,v.x,v.y,v.z)}}return GC[key]=q}
function add(p,geo,m,x=0,y=0,z=0){const o=new T.Mesh(geo,m.isMaterial?m:mat(m));o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o}
const box=(p,w,h,d,m,x,y,z,r=.05)=>add(p,rbox(w,h,d,r),m,x,y,z);
const ball=(p,r,m,x,y,z)=>add(p,new T.SphereGeometry(r,16,12),m,x,y,z);
const cyl=(p,a,b,h,m,x,y,z)=>add(p,new T.CylinderGeometry(a,b,h,18),m,x,y,z);
function tex(w,h,fn,rep){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;if(rep){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(...rep)}return t}
function pattern(kind,base,rep){return new T.MeshStandardMaterial({roughness:.75,map:tex(256,256,x=>{const r=rnd(7);x.fillStyle=base;x.fillRect(0,0,256,256);
 const shade=()=>`rgba(${r()<.5?'0,0,0':'255,255,255'},${r()*.13})`;
 if(kind==='brick')for(let j=0;j<8;j++)for(let i=-1;i<4;i++){x.fillStyle=shade();x.fillRect(i*64+(j%2)*32+2,j*32+2,60,28)}
 else if(kind==='plank')for(let i=0;i<8;i++){x.fillStyle=shade();x.fillRect(i*32+1,0,30,256);x.fillStyle='#0003';x.fillRect(i*32,r()*256,32,3)}
 else if(kind==='tile')for(let i=0;i<4;i++)for(let j=0;j<4;j++){x.fillStyle=(i+j)%2?'#ffffff30':'#00000018';x.fillRect(i*64+2,j*64+2,60,60)}
 else if(kind==='cobble')for(let i=0;i<90;i++){x.fillStyle=shade();x.beginPath();x.ellipse(r()*256,r()*256,14+r()*14,10+r()*10,r()*3,0,7);x.fill()}
 else for(let i=0;i<1500;i++){x.fillStyle=shade();x.fillRect(r()*256,r()*256,3,8)}},rep)})}
const FC={};function face(mood,mouth,blink){const key=mood+mouth+blink;return FC[key]||=tex(256,256,x=>{x.fillStyle='#f5c7a0';x.fillRect(0,0,256,256);x.fillStyle='#ff8f8f55';for(const e of[48,208]){x.beginPath();x.arc(e,160,22,0,7);x.fill()}
 x.strokeStyle='#2a1a12';x.lineCap='round';x.lineWidth=11;const big=mood==='shock';
 for(const[e,s]of[[80,1],[176,-1]]){if(blink||mood==='happy2'){x.beginPath();x.moveTo(e-22,112);x.quadraticCurveTo(e,blink?122:88,e+22,112);x.stroke()}else{x.fillStyle='#fff';x.beginPath();x.ellipse(e,110,26,big?36:28,0,0,7);x.fill();x.fillStyle='#2a1a12';x.beginPath();x.arc(e,114,big?11:17,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(e+6,107,6,0,7);x.fill()}
  const tilt={angry:14,sad:-14,smug:s>0?-8:6}[mood]||0,y=big?52:66;x.beginPath();x.moveTo(e-24,y-tilt*s);x.lineTo(e+24,y+tilt*s);x.stroke()}
 x.fillStyle='#6b1f1f';x.beginPath();
 if(big){x.ellipse(128,192,26,34,0,0,7);x.fill()}else if(mouth){x.ellipse(128,186,34,mouth*13,0,0,7);x.fill();x.fillStyle='#ff7b7b';x.beginPath();x.ellipse(128,186+mouth*6,18,mouth*5,0,0,7);x.fill()}
 else if(mood==='sad'||mood==='angry'){x.arc(128,212,36,3.8,5.6);x.stroke()}else if(mood==='smug'){x.moveTo(94,190);x.quadraticCurveTo(140,210,170,170);x.stroke()}else{x.arc(128,162,46,.35,2.8);x.stroke()}})}
const COLS=[0xff5a5f,0x2ec4b6,0xffb703,0x8e6cf0,0x5cc65c,0xff7f2a,0xff6fb5,0x4895ef];
function person(shirt,hair,style,hero){const p=new T.Group(),body=new T.Group();p.add(body);
 const joint=(par,x,y,z=0)=>{const j=new T.Group();j.position.set(x,y,z);par.add(j);return j};
 const leg=x=>{const hip=joint(body,x,1.02);box(hip,.36,.54,.4,0x2f3e63,0,-.25,0);const knee=joint(hip,0,-.5);box(knee,.34,.46,.38,0x2f3e63,0,-.22,0);box(knee,.38,.16,.52,0xf4f4f4,0,-.45,.06);return{hip,knee}};
 const arm=x=>{const sh=joint(body,x,1.95);box(sh,.32,.5,.36,shirt,0,-.2,0);const el=joint(sh,0,-.45);box(el,.29,.34,.33,shirt,0,-.14,0);box(el,.28,.24,.32,0xf5c7a0,0,-.42,0,.09);return{sh,el}};
 const lL=leg(-.22),lR=leg(.22),aL=arm(-.66),aR=arm(.66);box(body,.96,1.04,.52,shirt,0,1.53,0,.12);box(body,.98,.14,.54,0x222831,0,1.05,0);
 const neck=joint(body,0,2.08);box(neck,.82,.78,.76,0xf5c7a0,0,.4,0,.2);const fm=new T.MeshStandardMaterial({map:face('happy',0,false),roughness:.6,transparent:false});
 add(neck,new T.PlaneGeometry(.66,.66),fm,0,.38,.383).castShadow=false;
 box(neck,.9,.28,.84,hair,0,.8,0,.12);box(neck,.9,.62,.18,hair,0,.5,-.37,.08);
 if(style===0)for(let i=0;i<5;i++){const c=add(neck,new T.ConeGeometry(.13,.34,8),hair,-.3+i*.15,.99,.12);c.rotation.z=(2-i)*.18;c.rotation.x=.3}
 else if(style===1){box(neck,.18,.66,.7,hair,-.42,.45,-.04);box(neck,.18,.66,.7,hair,.42,.45,-.04)}else if(style===2)ball(neck,.22,hair,0,1.06,-.12);else{cyl(neck,.48,.48,.24,shirt,0,.94,0);box(neck,.6,.08,.4,shirt,0,.85,.52)}
 if(hero){const s=new T.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5+Math.PI/2,r=i%2?.1:.24;s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}add(body,new T.ShapeGeometry(s),mat(0xffd21f,{emissive:0x664400}),0,1.62,.275)}
 p.u={body,neck,lL,lR,aL,aR,fm};return p}
function pose(p,act,t,ph){const u=p.u,{lL,lR,aL,aR,body,neck}=u,s=Math.sin,w=s(t*9+ph);
 for(const j of[lL.hip,lL.knee,lR.hip,lR.knee,aL.sh,aL.el,aR.sh,aR.el,neck,body])j.rotation.set(0,0,0);
 body.position.y=s(t*2.4+ph)*.025;neck.rotation.y=s(t*1.3+ph)*.18;neck.rotation.z=s(t*1.7+ph)*.05;aL.sh.rotation.z=-.08-s(t*2.4+ph)*.04;aR.sh.rotation.z=-aL.sh.rotation.z;
 if(act==='walk'||act==='run'){const q=act==='run'?1.4:1,a=s(t*7*q+ph);lL.hip.rotation.x=a*.65;lR.hip.rotation.x=-a*.65;lL.knee.rotation.x=cl(-a)*1.1;lR.knee.rotation.x=cl(a)*1.1;aL.sh.rotation.x=-a*.6*q;aR.sh.rotation.x=a*.6*q;aL.el.rotation.x=aR.el.rotation.x=-.35*q;body.position.y=Math.abs(Math.cos(t*7*q+ph))*.09;body.rotation.x=act==='run'?.2:.03}
 else if(act==='jump'){const k=(t*1.5+ph*.2)%1,air=k>.2?s((k-.2)/.8*Math.PI):0,crouch=k<=.2?s(k/.2*Math.PI):0;body.position.y=air*1.15-crouch*.22;for(const l of[lL,lR]){l.hip.rotation.x=-crouch*.7-air*.4;l.knee.rotation.x=crouch*1.3+air*.9}aL.sh.rotation.z=-.2-air*2.5;aR.sh.rotation.z=.2+air*2.5}
 else if(act==='wave'){aR.sh.rotation.z=2.45;aR.el.rotation.z=.3+w*.55;neck.rotation.z=.12}
 else if(act==='point'){aR.sh.rotation.x=-1.55+s(t*5)*.06;aR.sh.rotation.y=.1;aL.sh.rotation.z=-.5;aL.el.rotation.x=-1.2;body.rotation.y=-.18}
 else if(act==='panic'){aL.sh.rotation.z=-2.6+w*.4;aR.sh.rotation.z=2.6+w*.4;aL.el.rotation.z=w*.7;aR.el.rotation.z=w*.7;neck.rotation.y=s(t*14)*.5;lL.hip.rotation.x=w*.4;lR.hip.rotation.x=-w*.4;body.position.y=Math.abs(w)*.14}
 else if(act==='hold'){for(const a of[aL,aR]){a.sh.rotation.x=-.75;a.el.rotation.x=-.85}}
 else if(act==='lift'){aL.sh.rotation.x=aR.sh.rotation.x=-2.95;aL.sh.rotation.z=.08;aR.sh.rotation.z=-.08;body.position.y=Math.abs(s(t*4))*.08}
 else if(act==='dance'){const b=s(t*7+ph);body.rotation.z=b*.14;body.position.y=Math.abs(b)*.18;aL.sh.rotation.z=-1.6-b;aR.sh.rotation.z=1.6-b;aL.el.rotation.z=-1;aR.el.rotation.z=1;lL.knee.rotation.x=cl(b)*.8;lR.knee.rotation.x=cl(-b)*.8}
 else if(act==='cheer'){aL.sh.rotation.z=-2.7;aR.sh.rotation.z=2.7;body.position.y=Math.abs(s(t*6+ph))*.3}
 else if(act==='shrug'){aL.sh.rotation.z=-.7;aR.sh.rotation.z=.7;aL.el.rotation.z=-1.1;aR.el.rotation.z=1.1;neck.rotation.z=.2}
 else if(act==='facepalm'){aR.sh.rotation.x=-1.5;aR.el.rotation.x=-1.9;aR.sh.rotation.z=-.3;neck.rotation.x=.3;neck.rotation.y=s(t*6)*.15}}
function prop(kind){const q=new T.Group();
 if(kind==='burger'){cyl(q,.48,.45,.2,0xd99a45,0,0,0);cyl(q,.52,.52,.14,0x6b3a20,0,.17,0);cyl(q,.55,.55,.05,0x55b947,0,.27,0);const b=ball(q,.48,0xe3a951,0,.3,0);b.scale.y=.6}
 else if(kind==='fish'){const b=ball(q,.45,mat(0xff8a3d,{metalness:.3,roughness:.3}),0,0,0);b.scale.set(1.5,.7,.5);const f=add(q,new T.ConeGeometry(.3,.45,4),0xff6a2a,-.82,0,0);f.rotation.z=-Math.PI/2;f.scale.z=.3;for(const z of[.2,-.2]){ball(q,.1,0xffffff,.4,.1,z);ball(q,.05,0x111111,.43,.1,z*1.4)}}
 else if(kind==='spring'){for(let i=0;i<6;i++){const o=add(q,new T.TorusGeometry(.35,.07,8,20),mat(0xb8c2cc,{metalness:.8,roughness:.25}),0,i*.14,0);o.rotation.x=Math.PI/2}}
 else if(kind==='trophy'){cyl(q,.35,.15,.45,mat(0xffc93c,{metalness:.8,roughness:.2}),0,.3,0);cyl(q,.08,.08,.3,0xffc93c,0,0,0);box(q,.45,.15,.45,0x4a2a14,0,-.2,0)}
 else if(kind==='pillow'){box(q,1.05,.6,.3,0xf4f7ff,0,0,0,.15);for(const x of[-.2,.2])ball(q,.07,0x111111,x,.08,.17);const m=add(q,new T.TorusGeometry(.16,.03,8,16,Math.PI),0x111111,0,-.06,.17);m.rotation.z=Math.PI}
 else if(kind==='hat'){cyl(q,.55,.55,.07,0x15151a,0,-.35,0);cyl(q,.34,.34,.55,0x15151a,0,-.05,0);cyl(q,.35,.35,.1,0xd62839,0,-.22,0)}
 else if(kind==='sandal'){const a=box(q,.45,.12,.85,0x2b6cb0,0,-.38,0,.06);a.rotation.y=.5;box(q,.4,.08,.08,0x111111,0,-.28,.1)}
 else{box(q,.85,.8,.85,pattern('plank','#c48a4a'),0,0,0,.08)}
 return q}
const HI={'NO FISH NO ENTRY':'बिना मछली प्रवेश बंद','CHINTU · 12':'चिंटू · 12','CLICK!':'खट!','POW!':'धड़ाम!','PART 2 ?':'भाग 2?'};
function sign(text,w){if(D&&D.lang==='hi')text=HI[text]||text;w=Math.min(w,3.2);const t=tex(1024,320,x=>{x.fillStyle='#fff7e0';x.fillRect(0,0,1024,320);x.strokeStyle='#d62839';x.lineWidth=34;x.strokeRect(17,17,990,286);x.fillStyle='#151515';x.textAlign='center';x.textBaseline='middle';x.font='900 130px "Noto Sans Devanagari","DejaVu Sans",sans-serif';x.fillText(text,512,166,920)});
 const q=new T.Group();box(q,w+.14,w*.3125+.14,.12,0x3a2a20,0,0,-.07);add(q,new T.PlaneGeometry(w,w*.3125),new T.MeshStandardMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.25}));return q}
function tree(p,x,z,r){cyl(p,.22,.3,1.8,0x7a4b26,x,.9,z);for(let i=0;i<4;i++)ball(p,.8+r()*.5,[0x4caf50,0x66bb4a,0x388e3c][i%3],x+(r()-.5)*1.3,2.2+r()*1.1,z+(r()-.5))}
function lamp(p,x,z,night){cyl(p,.08,.12,3.4,0x2b2f38,x,1.7,z);ball(p,.28,mat(0xfff1b8,{emissive:0xffd36b,emissiveIntensity:night?2.5:.5}),x,3.55,z);if(night){const l=new T.PointLight(0xffc46b,18,9);l.position.set(x,3.3,z+.3);p.add(l)}}
function building(p,x,z,w,h,c,r,night){box(p,w,h,3,pattern('brick',c,[w/2,h/2]),x,h/2,z,.08);box(p,w+.3,.35,3.3,0xfdf6e3,x,h+.1,z);
 for(let y=2.7;y<h-.7;y+=1.6)for(let dx=-w/2+.8;dx<=w/2-.7;dx+=1.25){box(p,.82,1.05,.12,0xfdf6e3,x+dx,y,z+1.52);box(p,.66,.88,.14,night&&r()<.6?mat(0xffe28a,{emissive:0xffcc55,emissiveIntensity:1.4}):mat(0x5aa9d6,{metalness:.5,roughness:.15}),x+dx,y,z+1.54);box(p,.95,.1,.3,0xfdf6e3,x+dx,y-.56,z+1.6)}
 box(p,.95,1.7,.14,pattern('plank','#8a4b2a'),x,.85,z+1.53);for(let i=0;i<7;i++)box(p,w/7.2,.14,.95,i%2?0xffffff:0xe63946,x-w/2+w/14+i*w/7,2,z+1.95).rotation.x=.28}
const SKY={street:['#2f8fe8','#cfeeff'],park:['#1d86f0','#d4f2ff'],shop:['#ff9e57','#ffe3b0'],school:['#8fd0ff','#f4fbff'],night:['#070b2a','#45307a'],room:['#31275c','#8a6fb8'],stage:['#14082e','#5b1f7a']};
function world(set,seed){const sc=new T.Scene(),r=rnd(seed),dark=set==='night'||set==='room'||set==='stage',[a,b]=SKY[set]||SKY.street,hex=c=>'#'+c.toString(16).padStart(6,'0');
 sc.background=tex(16,512,x=>{const q=x.createLinearGradient(0,0,0,512);q.addColorStop(0,a);q.addColorStop(.75,b);x.fillStyle=q;x.fillRect(0,0,16,512)});sc.fog=new T.Fog(b,28,80);
 sc.add(new T.HemisphereLight(dark?0x8899ff:0xdff1ff,0x8a6a4a,dark?.9:1.25));
 const sun=new T.DirectionalLight(dark?0x9db4ff:0xffe6bd,dark?1.5:2.6);sun.position.set(7,11,8);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.0004;sun.shadow.radius=4;Object.assign(sun.shadow.camera,{left:-11,right:11,top:11,bottom:-11});sc.add(sun);
 const rim=new T.DirectionalLight(dark?0xff6ad5:0xaad4ff,1.4);rim.position.set(-8,6,-6);sc.add(rim);
 const ground=(kind,c)=>{const o=add(sc,new T.PlaneGeometry(90,90),pattern(kind,c,[30,30]));o.rotation.x=-Math.PI/2;o.castShadow=false};
 if(set==='town'){sun.shadow.camera.left=sun.shadow.camera.bottom=-32;sun.shadow.camera.right=sun.shadow.camera.top=32;sun.position.set(20,35,18);sc.fog=new T.Fog(b,70,190);townWorld(sc,r);
  sc.userData.mob=mob(sc,240,(i,q)=>i<90?{x:Math.cos(i*2.4)*(1+i%9*.4),z:Math.sin(i*2.4)*(1+i%9*.4),ry:q()*6}:{x:[-12,0,12][i%3]+(q()-.5)*2.6,z:(q()-.5)*60,ry:q()*6},seed);return sc}
 if(set!=='room'&&set!=='school'&&set!=='shop')sc.userData.mob=mob(sc,set==='stage'?90:54,(i,q)=>({x:(i%18-8.5)*1.15+(q()-.5)*.5,z:-4.6-Math.floor(i/18)*1.3,ry:(q()-.5)*.5}),seed);
 if(!dark)for(let i=0;i<9;i++){const cx=(r()-.5)*60,cy=13+r()*12;for(let k=0;k<4;k++)box(sc,2.4+r()*2,1.1+r(),1.5,mat(0xffffff,{emissive:0x99aabb}),cx+k*1.5,cy+r()*.6,-38,.5).castShadow=false}
 else for(let i=0;i<90;i++)ball(sc,.05+r()*.05,mat(0xffffff,{emissive:0xffffff}),(r()-.5)*70,8+r()*28,-40);
 if(set==='street'||set==='night'){ground('cobble','#9aa1ab');for(let i=0;i<7;i++){const w=3.6+r();building(sc,(i-3)*4.3,-9-r()*1.5,w,4.5+r()*5,hex(COLS[(i+seed)%8]),r,dark)}
  for(const x of[-4.6,4.6]){lamp(sc,x,-3,dark);tree(sc,x*1.7,-4,r);box(sc,1.1,.5,.6,0xa4572f,x*.95,.25,-1.8);for(let k=0;k<6;k++)ball(sc,.17,COLS[k],x*.95-.4+k*.16,.65,-1.8+(k%2)*.15)}}
 else if(set==='park'){ground('grass','#5fb548');for(let i=0;i<26;i++)tree(sc,(r()-.5)*40,-7-r()*22,r);for(let i=0;i<160;i++){const x=(r()-.5)*18,z=-7+r()*11;cyl(sc,.02,.02,.25,0x3b8f3b,x,.12,z);ball(sc,.09,COLS[i%8],x,.28,z)}for(let i=0;i<14;i++)box(sc,.15,1,.15,0xfdf6e3,-9+i*1.4,.5,-6);box(sc,20,.13,.1,0xfdf6e3,0,.75,-6);for(const x of[-18,0,19]){const m=ball(sc,9,0x72bf5a,x,-3,-34);m.scale.y=.8}}
 else if(set==='shop'||set==='school'){ground(set==='shop'?'plank':'tile',set==='shop'?'#b57a45':'#d9cfbb');box(sc,22,10,.4,pattern(set==='shop'?'brick':'grass',set==='shop'?'#a9563c':'#f1e6c8',[8,4]),0,5,-6);
  if(set==='shop'){for(let y=0;y<3;y++){box(sc,11,.15,.7,0x7a4b26,0,1.8+y*1.3,-5.5);for(let k=0;k<17;k++){const x=-5+k*.62;r()<.5?cyl(sc,.2,.2,.4+r()*.4,COLS[k%8],x,2.15+y*1.3,-5.45):box(sc,.45,.4+r()*.5,.4,COLS[(k+y)%8],x,2.15+y*1.3,-5.45)}}
   for(const x of[-3.6,3.6]){box(sc,2.2,1.1,1,pattern('plank','#7a4526'),x,.55,-2);box(sc,2.4,.12,1.15,0xf1d9a7,x,1.15,-2);for(let k=0;k<4;k++)ball(sc,.2,0xe3a951,x-.7+k*.45,1.38,-2)}}
  else{box(sc,7,2.8,.15,0x8a5a2b,0,3.6,-5.7);box(sc,6.6,2.4,.18,0x1f5c46,0,3.6,-5.68);for(const x of[-7,7]){box(sc,2.2,3,.2,0xfdf6e3,x,4,-5.7);box(sc,1.9,2.7,.22,mat(0xbfe6ff,{emissive:0x6699bb}),x,4,-5.68)}
   for(const x of[-3.3,3.3])for(const z of[-3,-.6]){box(sc,1.7,.12,1,pattern('plank','#d9a05b'),x,1.05,z);for(const d of[-.7,.7])box(sc,.1,1,.1,0x444444,x+d,.52,z);box(sc,.6,.06,.45,0xffffff,x,1.14,z)}}
  for(const x of[-3,0,3]){cyl(sc,.02,.02,1.5,0x222222,x,7,-2);ball(sc,.3,mat(0xfff1b8,{emissive:0xffd36b,emissiveIntensity:2}),x,6.2,-2)}}
 else if(set==='room'){ground('plank','#8a5a3b');box(sc,20,10,.4,pattern('tile','#5b4a8a',[8,4]),0,5,-5.5);box(sc,3.2,.7,2,0x7a4b26,-3.8,.35,-3);box(sc,3,.3,1.9,0x4895ef,-3.8,.85,-3);box(sc,.9,.35,1.3,0xffffff,-4.8,1.15,-3,.15);
  box(sc,2.4,2.4,.15,0xfdf6e3,2.8,4,-5.2);box(sc,2.1,2.1,.17,mat(0x14204a,{emissive:0x14204a}),2.8,4,-5.18);ball(sc,.45,mat(0xfff5c2,{emissive:0xfff0a0}),3.3,4.5,-5.05);for(let y=0;y<3;y++){box(sc,2,.12,.5,0x7a4b26,-.6,2.6+y,-5.1);for(let k=0;k<8;k++)box(sc,.16,.6+r()*.25,.35,COLS[k],-1.4+k*.22,3+y,-5.1)}lamp(sc,4.4,-3,true)}
 else{ground('tile','#3a2060');box(sc,14,.4,6,0x7b2cbf,0,-.19,-1);for(let i=0;i<16;i++)box(sc,.35,9,.35,mat(COLS[i%8],{emissive:COLS[i%8],emissiveIntensity:1.6}),-11+i*1.47,4.5,-9);for(const x of[-4,0,4]){const l=new T.PointLight(COLS[(x+8)/4],45,14);l.position.set(x,5,0);sc.add(l)}
  for(let i=0;i<60;i++){const x=(i%15-7)*1.1,z=4+Math.floor(i/15)*1.1;box(sc,.7,.9,.4,COLS[i%8],x,-.1+Math.floor(i/15)*.1,z+6);ball(sc,.3,0xf5c7a0,x,.65,z+6)}}
 return sc}
function fxBits(sc,s,r){const bits=[],kind=s.fx;if(kind)for(let k=0;k<(kind==='rain'?260:110);k++){const m=kind==='rain'?box(sc,.02,.45,.02,mat(0xaad8ff,{emissive:0x3377aa}),0,0,0,.005):box(sc,.11,.11,.02,mat(COLS[k%8],{emissive:COLS[k%8]}),0,0,0,.005);m.castShadow=false;bits.push([m,(r()-.5)*11,r()*8,(r()-.6)*7,.6+r()])}
 return bits}
function buildShot(s,i){const sc=world(s.set,1000+s.scene*97),r=rnd(i*31+5);
 const hero=person(0x1f6fe0,0x4a2a14,0,true);sc.add(hero);
 const crowd=[];const spots=[[-2.1,-2],[2.1,-2.1],[-3.2,-1],[3.2,-1.2],[-.9,-3.2],[1.1,-3.4],[-2.6,-3],[2.7,-2.9]];
 for(let k=0;k<(s.prop==='mayor'?0:s.crowd??4);k++){const p=person(COLS[(k+s.scene)%8],[0x222222,0x8a4b22,0xf2cf63,0xd8d8d8][k%4],1+(k+s.scene)%3);const[x,z]=spots[k];p.position.set(x,0,z);p.rotation.y=-x*.14;sc.add(p);crowd.push(p)}
 if(s.stage){crowd.forEach(p=>sc.remove(p));const S={sc,hero,s};if(s.sign){const m=sign(s.sign,4);m.position.set(0,5,-4);sc.add(m)}STAGES[s.stage].build(S);return{sc,hero,crowd:[],bits:fxBits(sc,s,r),s,S}}
 let star=null;
 if(s.prop==='mayor'){star=person(0x333344,0xd8d8d8,2);star.position.set(.95,-.1,.2);star.rotation.y=-.4;box(star.u.neck,.66,.5,.66,0x15151a,0,1.2,0);sc.add(star);box(sc,1.5,.7,1.1,0x7d8590,0.95,.3,-.15,.3)}
 if(s.prop==='lake'){const w=add(sc,new T.CircleGeometry(2.4,40),mat(0x2196f3,{metalness:.4,roughness:.15}),2.2,.04,-.6);w.rotation.x=-Math.PI/2}
 let item=null;if(s.prop&&s.prop!=='mayor'){item=prop(s.prop==='lake'?'fish':s.prop==='toss'?'burger':s.prop);item.scale.setScalar(.62);sc.add(item);if(s.prop!=='spring')for(const p of crowd.slice(0,4))if(['hold','lift'].includes(s.crowdAction)){const q=prop(s.prop);q.scale.setScalar(.45);q.position.set(0,s.crowdAction==='lift'?3.25:1.3,s.crowdAction==='lift'?0:.8);p.u.body.add(q)}}
 if(s.sign){const m=sign(s.sign,4);m.position.set(0,5,-4);sc.add(m);for(const x of[-1.7,1.7])cyl(sc,.07,.07,4,0x3a2a20,x,2.2,-4.15)}
 const bits=fxBits(sc,s,r);
 let bang=null;if(s.mood==='shock'){bang=new T.Group();const m=mat(0xffe81f,{emissive:0xffb300});box(bang,.18,.62,.18,m,0,.3,0,.07);box(bang,.18,.18,.18,m,0,-.2,0,.07);sc.add(bang)}
 return{sc,hero,crowd,star,item,bits,bang,s}}
const AIR=[[[34,34,34],[14,26,40],[0,0,0],[0,0,0],48],[[0,55,14],[0,30,20],[0,0,0],[0,1,0],46],[[-30,16,26],[-10,12,34],[0,2,-4],[0,2,0],50],[[0,9,30],[0,5,14],[0,2,0],[0,2,0],52]];
let shots={},D;
window.init=d=>{D=d};
function get(i){if(!shots[i]){for(const k in shots)if(k<i-1){shots[k].sc.background.dispose();shots[k].sc.traverse(o=>{o.shadow?.map?.dispose();for(const m of[o.material].flat())m?.map?.dispose()});delete shots[k]}shots[i]=buildShot(D.shots[i],i)}return shots[i]}
// cameras: [from xyz, to xyz, look from, look to, fov]
const CAMS=[[[0,4.2,15],[0,2.7,9.5],[0,2.2,0],[0,2,0],48],[[.5,2.5,4.6],[-.2,2.5,3.7],[0,2.35,0],[0,2.45,0],40],[[-4.5,.6,6],[-1.5,.9,6],[0,2,0],[0,2.2,0],50],
 [[6,6.5,8],[2,5,8.5],[0,1.2,-1],[0,1.6,-1],46],[[-5,2.6,6],[4,2.6,7],[0,1.8,-.5],[0,1.8,-.5],46],[[0,.4,5.5],[0,.7,4.6],[0,2.3,0],[0,2.5,0],56],[[3.6,2.8,4.4],[2.4,2.5,4],[-.2,1.9,0],[0,2,0],42],[[-2.5,3.5,11],[2.5,2.2,10],[0,1.8,-1],[0,1.8,-1],40]];
window.draw=t=>{let i=D.shots.findIndex(s=>t<s.end);if(i<0)i=D.shots.length-1;const S=get(i),{sc,hero,crowd,star,item,bits,bang,s}=S,len=s.end-s.start,lt=t-s.start,k=cl(lt/len),gt=t;
 const act=s.action||'wave';hero.position.set(0,0,.3);hero.rotation.y=0;
 if(act==='walk'||act==='run'){hero.position.z=-2+((gt-s.lineStart)*(act==='run'?1.8:1.1))%3.2}
 const mood=s.mood||'happy';if(S.S){STAGES[s.stage].run(S.S,cl((gt-s.lineStart)/(s.lineEnd-s.lineStart)*1.1),gt);hero.u.fm.map=face(mood,0,(gt%3.1)<.12)}else{pose(hero,act,gt,0);
 if(D.words.some(w=>gt>=w.start&&gt<w.end)&&['wave','idle','shrug','happy'].includes(act)){const u=hero.u;u.aL.sh.rotation.x=-.7+Math.sin(gt*5.3)*.4;u.aL.el.rotation.x=-.9+Math.sin(gt*7.1)*.35;u.neck.rotation.x=Math.sin(gt*6.2)*.09}
 const hop=act==='jump'||act==='cheer'?Math.sin(gt*9)*.09:Math.sin(gt*3.1)*.012;hero.u.body.scale.set(1-hop*.5,1+hop,1-hop*.5);
 if(s.newScene&&i&&lt<.8&&!['run','jump'].includes(act)){const k0=ease(cl(lt/.8));hero.position.x=-2.6*(1-k0);if(k0<.98){pose(hero,'walk',gt,0);hero.rotation.y=1.2*(1-k0)}}
 crowd.forEach((p,n)=>{p.userData.x??=p.position.x;p.userData.z??=p.position.z;p.position.x=p.userData.x+Math.sin(gt*1.1+n*2.1)*.35;p.position.z=p.userData.z+Math.cos(gt*.9+n)*.25;p.lookAt(hero.position.x*.5,0,3+Math.sin(gt+n)*2)});
 if(star){pose(star,'wave',gt,2);for(const l of[star.u.lL,star.u.lR]){l.hip.rotation.x=-1.5;l.knee.rotation.x=1.5}star.u.fm.map=face('smug',0,(gt%2.7)<.12);hero.position.x=-.8;hero.rotation.y=.45}crowd.forEach((p,n)=>pose(p,s.crowdAction||['wave','cheer','shrug','dance'][n%4],gt,n*1.7));
 const talk=D.words.some(w=>gt>=w.start&&gt<w.end),mouth=talk?1+Math.floor(gt*11)%3:0;hero.u.fm.map=face(mood,mood==='shock'?0:mouth,(gt%3.1)<.12);
 crowd.forEach((p,n)=>p.u.fm.map=face(s.crowdMood||(mood==='shock'?'shock':['happy','happy2','smug','happy'][n%4]),0,((gt+n*.7)%2.9)<.12));
 if(item){const h=hero.position,b=hero.u.body.position.y;if(act==='lift')item.position.set(h.x,3.45+b,h.z);else if(s.prop==='toss'){const q=(lt*.9)%1;item.position.set(h.x+.9-q*.4,1.2+Math.sin(q*Math.PI)*3.2,h.z+.6);item.rotation.z=q*6}else if(s.prop==='lake'){const q=cl(lt/1.3);item.position.set(h.x+.7+q*1.6,1.6+Math.sin(q*Math.PI)*2.2-q*1.6,h.z+.6-q*1.2);item.rotation.z=q*9}else if(act==='hold')item.position.set(h.x,1.3+b,h.z+.82);else item.position.set(1.15,.45,h.z+.7);item.rotation.y=Math.sin(gt*1.5)*.25}
 }
 for(const[m,x,y,z,v]of bits){const fall=s.fx==='rain'?14:1.6;m.position.set(x+(s.fx==='rain'?0:Math.sin(gt*2+y)*.3),(y-gt*fall*v%8+8)%8,z);if(s.fx!=='rain')m.rotation.set(gt*4*v,gt*3,v)}
 if(bang){bang.position.set(.85,3.6+Math.sin(gt*9)*.08,hero.position.z);bang.scale.setScalar(ease(cl(lt*6))*(1+.1*Math.sin(gt*18)))}
 const c=s.set==='town'&&!s.stage?AIR[s.cam%AIR.length]:STAGES[s.stage]?.cam||(s.stage?[[s.cam%2?1.6:-.3,3,s.cam%2?9:10],[s.cam%2?.8:0,2.6,8.2],[0,1.9,0],[0,1.9,0],46]:CAMS[s.cam%CAMS.length]),e=ease(k),L=(a,b)=>a.map((v,n)=>v+(b[n]-v)*e);cam.position.set(...L(c[0],c[1]));const lk=L(c[2],c[3]);cam.fov=c[4]*(1-.14*Math.max(0,1-lt*5));cam.updateProjectionMatrix();
 const shake=(mood==='shock'?.12:0)*Math.max(0,1-lt*1.6);cam.position.x+=Math.sin(gt*55)*shake;cam.position.y+=Math.cos(gt*47)*shake;cam.position.x+=Math.sin(gt*1.1)*.22;cam.position.y+=Math.sin(gt*1.6)*.12;const push=.11*ease(k)*(s.cam%2?1:-.6);cam.position.x+=(lk[0]-cam.position.x)*push;cam.position.y+=(lk[1]-cam.position.y)*push;cam.position.z+=(lk[2]-cam.position.z)*push;
 cam.lookAt(lk[0],lk[1],lk[2]+(s.stage?0:hero.position.z*.6));
 sc.userData.mob?.(gt);R.render(sc,cam);g.drawImage(R.domElement,0,0);
 // bloom, vignette, cut transition
 const v=g.createRadialGradient(W/2,H/2,H*.3,W/2,H/2,H*.68);v.addColorStop(0,'#0000');v.addColorStop(1,'#0007');g.fillStyle=v;g.fillRect(0,0,W,H);
 if(s.newScene&&lt<.18&&i){g.fillStyle=`rgba(255,255,255,${.75*(1-lt/.18)})`;g.fillRect(0,0,W,H)}
 if(s.fx==='huss'){const u=W/720,n=Math.floor(gt*2.6),k=(gt*2.6)%1;g.save();g.translate(W*(n%2?.72:.28),H*(.2+.05*(n%3)));g.rotate(n%2?.18:-.18);g.scale(u*(1+.5*(1-k)),u*(1+.5*(1-k)));g.font='900 92px "Noto Sans Devanagari","DejaVu Sans",sans-serif';g.textAlign='center';g.lineWidth=16;g.strokeStyle='#000';g.fillStyle='#4dffea';g.strokeText('HUSS!',0,0);g.fillText('HUSS!',0,0);g.restore()}
 caption(gt);return out.toDataURL('image/jpeg',.92)};
function caption(t){const c=D.captions.find(c=>t>=c.start&&t<c.end);if(!c)return;const u=W/720,pop=1+.1*Math.max(0,1-(t-c.start)*8);g.save();g.translate(W/2,H*.73);g.scale(pop*u,pop*u);g.font='900 56px "Noto Sans Devanagari","DejaVu Sans",sans-serif';g.textBaseline='middle';g.lineJoin='round';
 const lines=[[]];for(const w of c.words){const l=lines.at(-1);if(l.length&&g.measureText([...l,w].map(x=>x.text.toUpperCase()).join(' ')).width>520)lines.push([w]);else l.push(w)}
 lines.forEach((l,j)=>{const sp=g.measureText(' ').width,ws=l.map(w=>g.measureText(w.text.toUpperCase()).width);let x=-(ws.reduce((a,b)=>a+b,0)+sp*(l.length-1))/2,y=(j-(lines.length-1)/2)*80;
  l.forEach((w,n)=>{const on=t>=w.start&&t<w.end;if(on){g.fillStyle='#e6217a';g.beginPath();g.roundRect(x-10,y-40,ws[n]+20,80,16);g.fill()}g.lineWidth=13;g.strokeStyle='#000';g.strokeText(w.text.toUpperCase(),x,y);g.fillStyle=on?'#fff':'#ffe81f';g.fillText(w.text.toUpperCase(),x,y);x+=ws[n]+sp})});g.restore()}
