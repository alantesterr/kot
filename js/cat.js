'use strict';
/* Кот учёный: собирает модель из cat-data.js, делает мех и оживляет. makeCat(X) -> {g, tick, happy, talk, sleep} */
function makeCat(X,low){
 const FUR=low?6:14,un=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer,g=new X.Group(),root=new X.Group();root.scale.setScalar(.01);g.add(root);
 const U={t:{value:0}};
 const geo=d=>{const q=new Uint16Array(un(d.p)),p=new Float32Array(d.n*3);for(let i=0;i<p.length;i++)p[i]=d.lo[i%3]+(d.hi[i%3]-d.lo[i%3])*q[i]/65535;const G=new X.BufferGeometry();G.setAttribute('position',new X.BufferAttribute(p,3));G.setAttribute('normal',new X.BufferAttribute(new Int8Array(un(d.m)),3,true));
  const c4=new Uint8Array(un(d.c)),c=new Float32Array(d.n*3),m=new Float32Array(d.n),k=new X.Color();for(let i=0;i<d.n;i++){k.setRGB(c4[i*4]/255,c4[i*4+1]/255,c4[i*4+2]/255,X.SRGBColorSpace);c[i*3]=k.r;c[i*3+1]=k.g;c[i*3+2]=k.b;m[i]=c4[i*4+3]/255}G.setAttribute('color',new X.BufferAttribute(c,3));G.setAttribute('mk',new X.BufferAttribute(m,1));G.setIndex(new X.BufferAttribute(new Uint16Array(un(d.i)),1));return G};
 /* мех: слои одной поверхности, каждый чуть дальше предыдущего, лишнее вырезано */
 const furMat=(len,dens,comb)=>{const m=new X.MeshStandardMaterial({vertexColors:true,roughness:.95});m.onBeforeCompile=s=>{s.uniforms.uT=U.t;
  s.vertexShader='attribute float mk;varying float vH;varying vec3 vP;uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   vH=float(gl_InstanceID)/${FUR}.;vP=position;vec3 cb=vec3(${comb.join(',')});cb-=normal*dot(cb,normal);transformed+=(normal*vH+cb*vH*vH*.9)*${len.toFixed(2)}*mk;`);
  s.fragmentShader='varying float vH;varying vec3 vP;float hs(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   {vec3 c=mat3(.36,.48,-.8,-.8,.6,0.,.48,.64,.6)*vP*${dens.toFixed(2)};c+=.35*sin(c.yzx*.9);vec3 id=floor(c);float r=hs(id);if(vH>.01){vec3 f=fract(c)-.5;if(vH>r*.75+.25||length(f)*1.75>1.25-vH)discard;}diffuseColor.rgb*=mix(.62,1.12,vH)*(.9+.2*r);}`)};return m};
 const fur=(G,len,dens,comb,p)=>{const m=furMat(len,dens,comb),e=new X.InstancedMesh(G,m,FUR),I=new X.Matrix4();for(let i=0;i<FUR;i++)e.setMatrixAt(i,I);e.frustumCulled=false;e.receiveShadow=true;p.add(e);const s=new X.Mesh(G,new X.MeshBasicMaterial({colorWrite:false,depthWrite:false}));s.castShadow=true;p.add(s);return e};
 const M=(c,r=.5,o={})=>new X.MeshStandardMaterial({color:c,roughness:r,...o}),gold=M('#f0b840',.3,{metalness:.45,emissive:'#5a3500',emissiveIntensity:.35}),add=(G,m,x,y,z,p)=>{const e=new X.Mesh(G,m);e.position.set(x,y,z);p.add(e);return e};
 const bo=new X.Group(),hd=new X.Group(),bb=new X.Group(),cn=new X.Group();root.add(bo);bo.add(hd,bb);bb.add(cn);hd.position.set(0,26.2,3.2);
 fur(geo(CAT.b),1.15,2.3,[0,-1,-.35],bb);fur(geo(CAT.h),.8,2.7,[0,-.25,-1],hd);
 /* глаза */
 const ec=document.createElement('canvas');ec.width=1024;ec.height=512;{const c=ec.getContext('2d');c.fillStyle='#f4f1e6';c.fillRect(0,0,1024,512);const cx=256,cy=256,R=186,q=c.createRadialGradient(cx,cy+30,20,cx,cy,R);q.addColorStop(0,'#e9e27a');q.addColorStop(.45,'#9ccb4e');q.addColorStop(.85,'#3f8a3c');q.addColorStop(1,'#16361c');c.fillStyle=q;c.beginPath();c.arc(cx,cy,R,0,7);c.fill();c.globalAlpha=.25;for(let i=0;i<110;i++){const a=i/110*6.283,r0=60+(i*37%50);c.strokeStyle=i%2?'#fff9b0':'#1f5a2a';c.lineWidth=2;c.beginPath();c.moveTo(cx+Math.cos(a)*r0,cy+Math.sin(a)*r0);c.lineTo(cx+Math.cos(a)*(R-14),cy+Math.sin(a)*(R-14));c.stroke()}}
 const et=new X.CanvasTexture(ec);et.colorSpace=X.SRGBColorSpace;const em=new X.MeshPhysicalMaterial({map:et,roughness:.12,clearcoat:1,clearcoatRoughness:.05}),lid=M('#d9812f',.95,{side:X.DoubleSide}),blk=M('#07090a',.08),wh=new X.MeshBasicMaterial({color:'#fff'});
 const eyes=[-1,1].map(s=>{const e=new X.Group();e.position.set(s*3.62,5.3,4.95);hd.add(e);const b=new X.Group();e.add(b);add(new X.SphereGeometry(2.62,36,24),em,0,0,0,b);const p=add(new X.SphereGeometry(1,28,20),blk,0,0,2.42,b);p.scale.set(.75,1.45,.26);const h=add(new X.SphereGeometry(.36,14,10),wh,.75,.95,2.42,e);h.scale.z=.35;const h2=add(new X.SphereGeometry(.17,10,8),wh,-.7,-.75,2.5,e);h2.scale.z=.35;
  const u=new X.Group(),l=new X.Group();e.add(u,l);add(new X.SphereGeometry(2.8,32,16,0,6.2832,0,1.5708),lid,0,0,0,u);add(new X.SphereGeometry(2.78,32,16,0,6.2832,1.5708,1.5708),lid,0,0,0,l);return{b,p,u,l,h,h2}});
 const no=add(new X.SphereGeometry(1,22,16),M('#d9776c',.35),0,3.5,8.55,hd);no.scale.set(1.12,.72,.7);
 const mm=M('#6b2f24',.8);[-1,1].forEach(s=>hd.add(new X.Mesh(new X.TubeGeometry(new X.CatmullRomCurve3([new X.Vector3(0,2.95,9.55),new X.Vector3(s*.25,1.75,9.75),new X.Vector3(s*1.2,1.2,9.6),new X.Vector3(s*2.3,1.65,9.0)]),16,.13,6),mm)));
 const wm=M('#fffaf0',.6);[-1,1].forEach(s=>[[1.1,.9,9.6],[0,0,10.4],[-1.1,-1.1,9.4]].forEach(w=>{const c=new X.CatmullRomCurve3([new X.Vector3(s*2.6,2.3+w[0]*.35,8.2),new X.Vector3(s*6.2,2.6+w[0]*1.1,8.9),new X.Vector3(s*w[2],2+w[0]*1.7-.6,7.6)]);hd.add(new X.Mesh(new X.TubeGeometry(c,14,.05,5),wm))}));
 /* очки */
 [-1,1].forEach(s=>{const o=add(new X.TorusGeometry(3.25,.17,10,44),gold,s*3.72,5.2,8.15,hd);o.rotation.y=s*.16;const c=new X.CatmullRomCurve3([new X.Vector3(s*6.9,5.5,7.6),new X.Vector3(s*8.5,6,4),new X.Vector3(s*8.7,6.6,0)]);hd.add(new X.Mesh(new X.TubeGeometry(c,14,.15,6),gold))});
 hd.add(new X.Mesh(new X.TubeGeometry(new X.CatmullRomCurve3([new X.Vector3(-.62,5.5,8.5),new X.Vector3(0,5.95,8.75),new X.Vector3(.62,5.5,8.5)]),10,.17,8),gold));
 /* златая цепь */
 const lk=new X.TorusGeometry(.72,.2,8,16),NL=30;for(let i=0;i<NL;i++){const a=i/NL*6.2832,e=add(lk,gold,Math.sin(a)*7.0,24.2-Math.cos(a)*2.3-(Math.cos(a)>0?Math.cos(a)*1.2:0),2.0+Math.cos(a)*6.5,cn);e.rotation.set(i%2?1.2:.2,a,0);e.scale.x=1.35}
 const md=new X.Group();md.position.set(0,18.6,9.3);md.rotation.x=-.12;cn.add(md);const co=add(new X.CylinderGeometry(1.75,1.75,.42,32),gold,0,0,0,md);co.rotation.x=1.5708;[-1,1].forEach(s=>{const e=add(new X.BoxGeometry(1.0,1.25,.16),M('#7a1f2b',.5),s*.52,0,.26,md);e.rotation.y=s*-.22});
 /* хвост: кривая, которая качается */
 const TS=46,TR=14,tg=new X.BufferGeometry(),tp=new Float32Array(TS*TR*3),tn=new Float32Array(TS*TR*3),tc=new Float32Array(TS*TR*3),tm=new Float32Array(TS*TR).fill(1),ti=[],O=new X.Color('#de782b'),OD=new X.Color('#994012'),WW=new X.Color('#fcf2e0'),kc=new X.Color();
 for(let i=0;i<TS;i++)for(let j=0;j<TR;j++){const u=i/(TS-1),n=(i*TR+j)*3;kc.copy(O).lerp(OD,Math.sin(u*26)>.35?.8:0);if(u>.86)kc.lerp(WW,Math.min(1,(u-.86)*16));tc[n]=kc.r;tc[n+1]=kc.g;tc[n+2]=kc.b;if(i<TS-1){const a=i*TR+j,b=i*TR+(j+1)%TR;ti.push(a,a+TR,b,b,a+TR,b+TR)}}
 tg.setAttribute('position',new X.BufferAttribute(tp,3));tg.setAttribute('normal',new X.BufferAttribute(tn,3));tg.setAttribute('color',new X.BufferAttribute(tc,3));tg.setAttribute('mk',new X.BufferAttribute(tm,1));tg.setIndex(ti);fur(tg,1.25,2.3,[.2,-.2,.4],bb);
 const cv=new X.CatmullRomCurve3([0,1,2,3,4,5].map(()=>new X.Vector3())),A=new X.Vector3(),B=new X.Vector3(),C=new X.Vector3(),UP=new X.Vector3(0,1,0),P0=[[0,6,-12],[7,3,-15],[14,2.4,-9],[15.5,2.4,1],[12,3,9.5],[8.5,5.5,13.5]];
 const tail=t=>{P0.forEach((p,i)=>{const k=i/5;cv.points[i].set(p[0]+Math.sin(t*1.1-i*.7)*1.1*k,p[1]+Math.max(0,Math.sin(t*.9-i*.5))*3.4*k*k,p[2]+Math.cos(t*.8-i*.6)*1.0*k)});for(let i=0;i<TS;i++){const u=i/(TS-1);cv.getPoint(u,A);cv.getTangent(u,B);C.crossVectors(B,UP).normalize();const D=B.clone().cross(C).normalize().negate(),r=(2.35-.5*u)*Math.sqrt(Math.max(0,1-Math.pow(Math.max(0,(u-.9)/.1),2)))+.02;for(let j=0;j<TR;j++){const a=j/TR*6.2832,c=Math.cos(a),s=Math.sin(a),n=(i*TR+j)*3;for(let q=0;q<3;q++){const v=C.getComponent(q)*c+D.getComponent(q)*s,e=Math.max(0,(u-.9)/.1);tn[n+q]=v*(1-e)+B.getComponent(q)*e;tp[n+q]=A.getComponent(q)+v*r}}}tg.attributes.position.needsUpdate=tg.attributes.normal.needsUpdate=true};
 tail(0);
 let nb=1.5,hop=-9,say=-9,lx=0,ly=0,tl=0,dil=.75,slp=0,to=0,nxt=4;
 const S={g,sleep:false,lying:false,
  /* лёг: тело ниже и длиннее, голова на лапах, цепь снял */
  lie(v){S.lying=v;bb.scale.set(v?1.2:1,v?.52:1,v?1.14:1);hd.position.set(0,v?9.5:26.2,v?11:3.2);cn.visible=!v;slp=v?1:0},
  happy(){hop=S.t||0},talk(ms=1600){say=(S.t||0)+ms/1000},t:0,
  /* x,y: куда смотреть, -1..1; hot: наведён */
  tick(t,x=0,y=0,hot=false,still=false){S.t=t;U.t.value=t;if(t>nxt){nxt=t+5+Math.random()*7;to=(Math.random()-.5)*.35}
   lx+=(x-lx)*.09;ly+=(y-ly)*.09;tl+=((hot?.2:to)-tl)*.05;slp+=((S.sleep?1:0)-slp)*.03;
   const j=t-hop,ju=j<1.15&&!still,ta=t<say;if(!still)tail(t*(hot?2.2:1));
   hd.rotation.set(-ly*.26+slp*(S.lying?.16:.38)+(ta?Math.sin(t*11)*.03:0),lx*.62*(1-slp),(S.lying?.2:tl)+(still?0:Math.sin(t*.6)*.02));bo.position.y=ju?Math.abs(Math.sin(j*5.5))*7*(1-j/1.3):0;const br=still?1:1+Math.sin(t*1.7)*.008;bo.scale.set(1/br,br,1);
   if(t>nb+.17)nb=t+2.2+Math.random()*4;const cl=Math.max(t>nb&&!still?1:0,slp),op=hot?0:.1;dil+=((hot?1.35:.72)-dil)*.08;
   eyes.forEach(e=>{e.b.rotation.set(-ly*.22,lx*.3,0);e.p.scale.x=dil;e.u.rotation.x+=((-.98+op+cl*1.12)-e.u.rotation.x)*.55;e.l.rotation.x+=((1.05-cl*.75)-e.l.rotation.x)*.55;e.h.visible=e.h2.visible=cl<.5})}};
 return S}
