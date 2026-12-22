// Acted story beats. build() adds actors, run(q) animates over the whole narration line (q 0..1).
window.STAGES=(()=>{
const mid=(q,a,b)=>cl((q-a)/(b-a)),mix=(a,b,k)=>a+(b-a)*k;
const who=(S,x,z,shirt=0x8e6cf0,ry=0)=>{const p=person(shirt,0x222222,3);p.position.set(x,0,z);p.rotation.y=ry;S.sc.add(p);return p};
const obj=(S,kind,sc=.62)=>{const o=prop(kind);o.scale.setScalar(sc);S.sc.add(o);return o};
const at=(o,x,y,z)=>o.position.set(x,y,z);
const fly=(o,a,b,k,h)=>at(o,mix(a[0],b[0],k),mix(a[1],b[1],k)+Math.sin(k*Math.PI)*h,mix(a[2],b[2],k));
const pond=(S,x,z)=>{const w=add(S.sc,new T.CircleGeometry(1.8,40),mat(0x1e88e5,{roughness:.15}),x,.05,z);w.rotation.x=-Math.PI/2;
 S.drops=[...Array(24)].map((_,i)=>ball(S.sc,.11,0xbfe6ff,0,-9,0));S.pond=[x,z]};
const splash=(S,k)=>S.drops.forEach((d,i)=>{const a=i*2.4,v=k>0&&k<1;at(d,S.pond[0]+Math.cos(a)*k*(1+i%3*.3),v?Math.sin(k*Math.PI)*(1+i%4*.4):-9,S.pond[1]+Math.sin(a)*k)});
const two=(S,shirt)=>{S.hero.position.set(-1.1,0,.3);S.hero.rotation.y=.7;return who(S,1.1,.3,shirt,-.7)};
const card=(S,text,w=1)=>{const c=sign(text,w);S.sc.add(c);return c};
const hands=(p)=>[p.position.x+Math.sin(p.rotation.y)*.75,1.35,p.position.z+Math.cos(p.rotation.y)*.75];
const puff=S=>{S.puff=[...Array(10)].map(()=>ball(S.sc,.3,0xffffff,0,-9,0))};
const poof=(S,k,x,y,z)=>S.puff.forEach((b,i)=>{const a=i*.63,on=k>0&&k<1;at(b,x+Math.cos(a)*k,on?y+Math.sin(a)*k:-9,z);b.scale.setScalar(Math.max(.01,1.4*(1-k)))});
// pay/give: hero's item goes across, then something comes back
const trade=(give,back,shirt,label)=>({build(S){S.p=two(S,shirt);S.a=obj(S,give);S.b=label?card(S,label,1.3):obj(S,back,.8)},
 run(S,q,t){const h=hands(S.hero),o=hands(S.p),g=mid(q,.2,.45),r=mid(q,.6,.85);pose(S.hero,'hold',t,0);pose(S.p,'hold',t,1);fly(S.a,h,o,g,.5);
  S.b.visible=q>.5;fly(S.b,[o[0],o[1]+.55,o[2]],[h[0],h[1]+.55,h[2]],r,.6)}});
return{
 zero:trade('fish',null,0x8e6cf0,'0 / 10'),
 buy:trade('fish','burger',0xffffff),
 trophy:{build(S){S.p=two(S,0x222831);S.a=obj(S,'trophy',.9)},run(S,q,t){const k=mid(q,.3,.65);S.p.position.x=mix(3,1.1,mid(q,0,.3));pose(S.p,q<.3?'walk':'hold',t,0);pose(S.hero,q>.65?'lift':'hold',t,0);
   q<.65?fly(S.a,hands(S.p),hands(S.hero),k,.4):at(S.a,S.hero.position.x,3.55,S.hero.position.z)}},
 sneeze:{build(S){S.hero.position.set(-1.9,0,-.6);S.p=who(S,-.3,.4,0x333344,.5);box(S.p.u.neck,.66,.5,.66,0x15151a,0,1.2,0);S.a=obj(S,'fish');pond(S,2,.2);S.c=card(S,'ACHOO!',1.6)},
  run(S,q,t){pose(S.p,'hold',t,0);const sn=mid(q,.25,.45);S.p.u.neck.rotation.x=sn<.6?-sn*.8:.6*(1-mid(q,.45,.6));S.c.visible=q>.38&&q<.65;at(S.c,-.3,4,.4);
   const k=mid(q,.42,.75);fly(S.a,hands(S.p),[2,0,.2],k,2.4);S.a.rotation.z=k*9;S.a.visible=k<1;splash(S,mid(q,.74,1));if(q>.5){pose(S.p,'panic',t,0);pose(S.hero,'panic',t,2)}}},
 vanish:{build(S){S.hero.position.set(-1.7,0,.2);S.p=who(S,.8,.3,0x333344);S.a=obj(S,'hat',.9);puff(S)},
  run(S,q,t){const gone=q>.45;pose(S.p,'walk',t,0);S.p.visible=!gone;poof(S,mid(q,.4,.75),.8,1.7,.3);const k=mid(q,.45,.75);at(S.a,.8,mix(3.3,.4,k*k),.3);S.a.rotation.z=(1-k)*6;pose(S.hero,gone?'panic':'wave',t,0)}},
 marry:{build(S){S.hero.position.set(-.8,0,.4);S.hero.rotation.y=.6;S.a=obj(S,'fish',1);S.v=add(S.sc,new T.ConeGeometry(.55,.9,20,1,true),mat(0xffffff,{transparent:true,opacity:.6,side:2}),.9,2,.4);box(S.sc,1,1.3,1,0xfdf6e3,.9,.65,.4);
   S.h=[...Array(8)].map(()=>{const h=new T.Group();ball(h,.13,0xff2d6f,-.09,0,0);ball(h,.13,0xff2d6f,.09,0,0);add(h,new T.ConeGeometry(.2,.28,12),0xff2d6f,0,-.15,0).rotation.z=Math.PI;S.sc.add(h);return h});S.c=card(S,'JUST MARRIED',2.4)},
  run(S,q,t){at(S.a,.9,1.55,.4);at(S.c,0,4.3,-.5);pose(S.hero,'hold',t,0);S.h.forEach((h,i)=>at(h,-.2+Math.sin(i*2+t)*.7,2+(t*.8+i*.35)%2.4,.6))}},
 reveal:{build(S){S.hero.position.set(0,0,.4);S.a=obj(S,'fish',.75);S.b=obj(S,'pillow',.9);puff(S)},run(S,q,t){pose(S.hero,'hold',t,0);const sw=q>.45;S.a.visible=!sw;S.b.visible=sw;for(const o of[S.a,S.b]){at(o,0,1.4,1.25);o.rotation.y=mid(q,.3,.6)*Math.PI*2}poof(S,mid(q,.4,.65),0,1.4,1.6)}},
 wash:{build(S){S.hero.position.set(0,0,.4);S.a=obj(S,'pillow',1.15);S.ink=S.a.children.slice(1)},run(S,q,t){pose(S.hero,'hold',t,0);at(S.a,0,1.4,1.3);const k=mid(q,.15,.7);S.ink.forEach((m,i)=>{m.scale.set(1+k*.5,Math.max(.02,1-k)*(1+Math.sin(k*9+i)*.3),1);m.position.y=(i<2?.08:-.06)-k*.3;m.visible=k<.98})}},
 chase:{build(S){S.p=[0,1,2].map(i=>who(S,0,0,0x1b3a8f));S.f=S.p.map(()=>obj(S,'fish',.55))},run(S,q,t){const x=mix(-.5,1.4,q),ry=Math.PI*.3;S.hero.position.set(x,0,1);S.hero.rotation.y=ry;pose(S.hero,'run',t,0);
   S.p.forEach((p,i)=>{p.position.set(x-1.5-i*.75,0,.2-i*.9);p.rotation.y=ry;pose(p,'run',t,i+1);p.u.aR.sh.rotation.x=-2.6+Math.sin(t*12+i)*.5;at(S.f[i],p.position.x+.6,2.9,p.position.z)})}},
 dive:{build(S){pond(S,1.3,.2)},run(S,q,t){const k=mid(q,.3,.7),h=S.hero;h.position.set(mix(-2.2,1.3,mid(q,0,.7)),k>0?Math.sin(k*Math.PI)*2.2-mid(k,.7,1)*2.6:0,.2);h.rotation.y=Math.PI/2;pose(h,k>0?'jump':'run',t,0);h.u.body.rotation.x=k*2.2;h.visible=k<1;splash(S,mid(q,.68,1))}},
 pull:{build(S){S.p=two(S,0x333344);box(S.p.u.neck,.66,.5,.66,0x15151a,0,1.2,0);S.a=obj(S,'pillow',.9)},run(S,q,t){const k=mid(q,.4,.75),h=hands(S.p);pose(S.p,k>0?'hold':'shrug',t,0);pose(S.hero,q>.7?'panic':'hold',t,0);S.a.visible=k>0;fly(S.a,[1.5,1,-.4],[h[0],1.5,h[2]+.3],k,.5)}},
 dog:{build(S){S.hero.position.set(-1,0,.3);S.p=who(S,1.9,-.6,0xffffff,-.5);S.a=obj(S,'burger',.6);const d=new T.Group();box(d,1,.5,.5,0xb5772f,0,.5,0,.15);box(d,.5,.45,.45,0xb5772f,.6,.9,0,.12);for(const x of[-.35,.35])box(d,.15,.35,.4,0x7a4b26,x,.15,0);ball(d,.06,0x111111,.86,.98,.15);S.d=d;d.rotation.y=-.5;at(d,1.35,1,1);box(S.sc,1.2,1,1,0x8a4b22,1.35,.5,1);S.sc.add(d)},
  run(S,q,t){const k=mid(q,.15,.5),f=mid(q,.6,.85);pose(S.p,'point',t,0);pose(S.hero,q<.6?'lift':'shrug',t,0);if(q<.6)fly(S.a,hands(S.p),[-1,3.4,.3],k,1.6);else fly(S.a,[-1,3.4,.3],[1.9,2,1.1],f,.3);S.d.position.y=1+(q>.85?Math.abs(Math.sin(t*9))*.2:0);S.d.scale.setScalar(1+mid(q,.85,1)*.4)}},
 still:{build(S){S.hero.position.set(-2,0,-.8);S.p=who(S,0,.8,0x777777);S.c=[who(S,-1.6,-.4,0xff5a5f),who(S,1.6,-.4,0x5cc65c)]},run(S,q,t){pose(S.p,'idle',0,0);S.p.u.neck.rotation.set(0,0,0);S.p.u.body.position.y=0;S.c.forEach((c,i)=>pose(c,q<.4?'jump':'panic',t,i*2));pose(S.hero,q<.4?'jump':'panic',t,4)}},
 snap:{build(S){S.hero.position.set(0,0,.5);S.a=obj(S,'spring',.9);S.b=obj(S,'spring',.9);S.c=card(S,'SNAP!',1.5);puff(S)},run(S,q,t){const k=mid(q,.45,.6),h=S.hero;if(q<.45){pose(h,'jump',t,0);at(S.a,-.22,h.u.body.position.y,.55);at(S.b,.22,h.u.body.position.y,.55)}else{pose(h,'panic',t,0);h.u.body.position.y=0;fly(S.a,[-.22,0,.55],[-2,.2,1.5],mid(q,.45,.8),2);fly(S.b,[.22,0,.55],[2,.2,1.5],mid(q,.45,.8),2.6);S.a.rotation.z=S.b.rotation.z=q*14}S.c.visible=q>.45&&q<.75;at(S.c,0,4.2,.5);poof(S,k*(q<.75),0,.3,1)}},
 sit:{build(S){S.p=two(S,0x777777);S.p.position.x=1.1;for(const x of[-1.1,1.1]){box(S.sc,.9,.18,.9,0x8a4b22,x,.55,.15);box(S.sc,.9,1.3,.18,0x8a4b22,x,1.2,-.35)}S.hero.rotation.y=.95;S.p.rotation.y=-.95},
  run(S,q,t){for(const[p,d]of[[S.p,0],[S.hero,mid(q,.55,.9)*1]]){const s=p===S.p?1:d;pose(p,p===S.p?'wave':'idle',t,1);p.position.y=-.45*s;for(const l of[p.u.lL,p.u.lR]){l.hip.rotation.x=-1.5*s;l.knee.rotation.x=1.5*s}}}}
}})();
