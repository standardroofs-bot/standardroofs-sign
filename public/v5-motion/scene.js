/* Original WebGL agreement studio. All 3D model geometry is procedural. */
(()=>{
let frameId=0,cleanup=()=>{};
window.addEventListener('v5dispose',()=>cleanup(),{once:true});
const canvas=document.getElementById('agreement-canvas'),fallback=document.getElementById('canvas-fallback'),status=document.getElementById('canvas-status');
function setupFallback(){
 if(fallback.classList.contains('motion-fallback'))return;
 canvas.style.display='none';fallback.classList.add('show','motion-fallback');fallback.setAttribute('tabindex','0');fallback.setAttribute('role','group');fallback.setAttribute('aria-label','Interactive agreement, drag or use arrow keys to rotate');
 fallback.innerHTML=`<div class="fallback-ring" aria-hidden="true"></div><div class="fallback-object"><div class="fallback-layer layer-two"></div><div class="fallback-layer layer-one"></div><div class="fallback-document"><div class="fallback-brand"><b>S</b> STANDARD ESIGNATURE</div><div class="fallback-rule"></div><h4>Service<br>Agreement</h4><div class="fallback-meta"><div><small>PREPARED FOR</small><b>Priya Mehta</b></div><div><small>DOCUMENT</small><b>SR—026</b></div></div><div class="fallback-lines"></div><div class="fallback-field"><small>AUTHORIZED SIGNATURE</small><div class="fallback-field-box"><span class="fallback-placeholder">Sign here</span><em class="fallback-ink">Priya Mehta</em></div></div><div class="fallback-document-status">SECURE SIGNING REQUEST</div></div><div class="fallback-pen"><div class="fallback-cap"></div><div class="fallback-clip"></div><div class="fallback-pen-ring"></div><div class="fallback-nib"></div></div><div class="fallback-check" aria-hidden="true">✓</div></div>`;
 const object=fallback.querySelector('.fallback-object');let x=-8,y=-18,down=false,lx=0,ly=0;
 function rotate(){object.style.setProperty('--fallback-rx',x+'deg');object.style.setProperty('--fallback-ry',y+'deg')}
 function setStage(stage){fallback.dataset.stage=String(stage);fallback.querySelector('.fallback-document-status').textContent=['SECURE SIGNING REQUEST','SIGNATURE ADDED','✓ COMPLETED · RECORD ATTACHED'][stage];status.textContent=['Preparing document','Signature field completed','Verified agreement'][stage];}
 setStage(window.agreementStage||0);rotate();
 const onStage=e=>setStage(e.detail);window.addEventListener('agreementstage',onStage);
 const previousCleanup=cleanup;cleanup=()=>{previousCleanup();window.removeEventListener('agreementstage',onStage)};
 fallback.addEventListener('pointerdown',e=>{down=true;lx=e.clientX;ly=e.clientY;fallback.setPointerCapture(e.pointerId)});
 fallback.addEventListener('pointermove',e=>{if(down){x=Math.max(-65,Math.min(65,x+(e.clientY-ly)*.35));y=Math.max(-85,Math.min(85,y+(e.clientX-lx)*.35));lx=e.clientX;ly=e.clientY;rotate()}else if(e.pointerType==='mouse'&&!matchMedia('(prefers-reduced-motion: reduce)').matches){const r=fallback.getBoundingClientRect();object.style.setProperty('--fallback-hover-x',((.5-(e.clientY-r.top)/r.height)*10)+'deg');object.style.setProperty('--fallback-hover-y',(((e.clientX-r.left)/r.width-.5)*14)+'deg')}});
 ['pointerup','pointercancel','lostpointercapture'].forEach(ev=>fallback.addEventListener(ev,()=>{down=false}));
 fallback.addEventListener('pointerleave',()=>{object.style.removeProperty('--fallback-hover-x');object.style.removeProperty('--fallback-hover-y')});
 fallback.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();if(e.key==='ArrowLeft')y-=8;if(e.key==='ArrowRight')y+=8;if(e.key==='ArrowUp')x-=8;if(e.key==='ArrowDown')x+=8;x=Math.max(-65,Math.min(65,x));y=Math.max(-85,Math.min(85,y));rotate()}});
 const canvasResetBtn=document.getElementById('canvas-reset');if(canvasResetBtn)canvasResetBtn.addEventListener('click',()=>{x=-8;y=-18;rotate()});
}
let gl;try{gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false})}catch(e){console.warn('WebGL unavailable',e)}
if(!gl){setupFallback();return}
const vsrc=`attribute vec3 aPos; attribute vec3 aNormal; attribute vec2 aUV; uniform mat4 uMVP; uniform mat4 uModel; varying vec3 vN; varying vec3 vP; varying vec2 vUV; void main(){vec4 p=uModel*vec4(aPos,1.);vP=p.xyz;vN=normalize(mat3(uModel)*aNormal);vUV=aUV;gl_Position=uMVP*vec4(aPos,1.);}`;
const fsrc=`precision mediump float; varying vec3 vN; varying vec3 vP; varying vec2 vUV; uniform vec3 uColor; uniform float uMetal; uniform float uUseTex; uniform sampler2D uTex; uniform vec3 uEye; void main(){vec3 n=normalize(vN);vec3 l=normalize(vec3(-3.4,5.3,6.)-vP);vec3 e=normalize(uEye-vP);vec3 h=normalize(l+e);vec3 l2=normalize(vec3(4.,-1.,2.)-vP);float d=max(dot(n,l),0.);float d2=max(dot(n,l2),0.);float fres=pow(1.-max(dot(n,e),0.),3.);float s=pow(max(dot(n,h),0.),mix(24.,78.,uMetal));vec3 base=mix(uColor,texture2D(uTex,vUV).rgb,uUseTex);vec3 col=base*(.56+.38*d+.13*d2)+vec3(.65,.78,1.)*(s*(.12+.75*uMetal)+fres*.16*uMetal);gl_FragColor=vec4(clamp(col,0.,1.),1.);}`;
function shader(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
let program;
try {program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,vsrc));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fsrc));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));}catch(e){console.warn('3D renderer fallback',e);setupFallback();return}
gl.useProgram(program);const a={pos:gl.getAttribLocation(program,'aPos'),normal:gl.getAttribLocation(program,'aNormal'),uv:gl.getAttribLocation(program,'aUV')},u={mvp:gl.getUniformLocation(program,'uMVP'),model:gl.getUniformLocation(program,'uModel'),color:gl.getUniformLocation(program,'uColor'),metal:gl.getUniformLocation(program,'uMetal'),tex:gl.getUniformLocation(program,'uTex'),use:gl.getUniformLocation(program,'uUseTex'),eye:gl.getUniformLocation(program,'uEye')};
const I=()=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
function mul(a,b){let o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)o[c*4+r]+=a[k*4+r]*b[c*4+k];return o}
const chain=(...ms)=>ms.reduce(mul,I());
function T(x,y,z){let m=I();m[12]=x;m[13]=y;m[14]=z;return m}
function S(x,y,z){let m=I();m[0]=x;m[5]=y;m[10]=z;return m}
function Rx(r){let m=I(),c=Math.cos(r),s=Math.sin(r);m[5]=c;m[6]=s;m[9]=-s;m[10]=c;return m}
function Ry(r){let m=I(),c=Math.cos(r),s=Math.sin(r);m[0]=c;m[2]=-s;m[8]=s;m[10]=c;return m}
function Rz(r){let m=I(),c=Math.cos(r),s=Math.sin(r);m[0]=c;m[1]=s;m[4]=-s;m[5]=c;return m}
function P(aspect){let f=1/Math.tan(Math.PI/7.5),n=.1,z=50;return new Float32Array([f/aspect,0,0,0,0,f,0,0,0,0,(z+n)/(n-z),-1,0,0,2*z*n/(n-z),0])}
function mesh(arr){let b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(arr),gl.STATIC_DRAW);return {b,count:arr.length/8}}
function vert(arr,p,n,uv=[0,0]){arr.push(...p,...n,...uv)}
function quad(arr,ps,n){const idx=[0,1,2,0,2,3],uv=[[0,0],[1,0],[1,1],[0,1]];idx.forEach(i=>vert(arr,ps[i],n,uv[i]))}
let cubeData=[];quad(cubeData,[[-.5,-.5,.5],[.5,-.5,.5],[.5,.5,.5],[-.5,.5,.5]],[0,0,1]);quad(cubeData,[[.5,-.5,-.5],[-.5,-.5,-.5],[-.5,.5,-.5],[.5,.5,-.5]],[0,0,-1]);quad(cubeData,[[.5,-.5,.5],[.5,-.5,-.5],[.5,.5,-.5],[.5,.5,.5]],[1,0,0]);quad(cubeData,[[-.5,-.5,-.5],[-.5,-.5,.5],[-.5,.5,.5],[-.5,.5,-.5]],[-1,0,0]);quad(cubeData,[[-.5,.5,.5],[.5,.5,.5],[.5,.5,-.5],[-.5,.5,-.5]],[0,1,0]);quad(cubeData,[[-.5,-.5,-.5],[.5,-.5,-.5],[.5,-.5,.5],[-.5,-.5,.5]],[0,-1,0]);
const cube=mesh(cubeData);let planeData=[];quad(planeData,[[-.5,-.5,0],[.5,-.5,0],[.5,.5,0],[-.5,.5,0]],[0,0,1]);const plane=mesh(planeData);
function cylinder(r1,r2,len){let a=[],n=56,slope=(r1-r2)/len;for(let i=0;i<n;i++){let t=i/n*Math.PI*2,t2=(i+1)/n*Math.PI*2;let c=Math.cos(t),s=Math.sin(t),c2=Math.cos(t2),s2=Math.sin(t2);let b=[r1*c,-len/2,r1*s],b2=[r1*c2,-len/2,r1*s2],t0=[r2*c,len/2,r2*s],t1=[r2*c2,len/2,r2*s2];let n0=[c,slope,s],n1=[c2,slope,s2];vert(a,b,n0);vert(a,b2,n1);vert(a,t1,n1);vert(a,b,n0);vert(a,t1,n1);vert(a,t0,n0);vert(a,[0,-len/2,0],[0,-1,0]);vert(a,b2,[0,-1,0]);vert(a,b,[0,-1,0]);vert(a,[0,len/2,0],[0,1,0]);vert(a,t0,[0,1,0]);vert(a,t1,[0,1,0]);}return mesh(a)}
const body=cylinder(.106,.117,1.91),cap=cylinder(.122,.122,.16),ring=cylinder(.12,.12,.09),tip=cylinder(.008,.106,.32),nib=cylinder(.012,.023,.09),coinRim=cylinder(.36,.36,.10),coinFace=cylinder(.315,.315,.13);
function ribbon(){let a=[],n=120;function point(t,s){let x=2.65*Math.cos(t),y=.88*Math.sin(t)*Math.cos(t)+s*.15*Math.cos(t*1.5),z=.65*Math.sin(t)+s*.16*Math.sin(t*1.5);return [x,y,z]}for(let i=0;i<n;i++){let t=i/n*Math.PI*2,t2=(i+1)/n*Math.PI*2;let p=[point(t,-1),point(t2,-1),point(t2,1),point(t,1)];let v=p[1].map((x,j)=>x-p[0][j]),w=p[3].map((x,j)=>x-p[0][j]),nrm=[v[1]*w[2]-v[2]*w[1],v[2]*w[0]-v[0]*w[2],v[0]*w[1]-v[1]*w[0]],mag=Math.hypot(...nrm)||1;nrm=nrm.map(x=>x/mag);quad(a,p,nrm)}return mesh(a)}
const band=ribbon();
const orbitNodes=Array.from({length:10},(_,i)=>({angle:(i/10)*Math.PI*2,radius:2.35+(i%3)*0.38,height:((i%4)-1.5)*0.65,speed:0.28+(i%3)*0.11,scale:0.045+(i%3)*0.022}));
const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
const paper=document.createElement('canvas');paper.width=640;paper.height=850;const ctx=paper.getContext('2d');
let stage=window.agreementStage||0, ink=stage>0?1:0, stageStart=0, lastInk=-1, prevStage=stage;
function roundRect(x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r)}
function texture(){const g=ctx.createLinearGradient(0,0,640,850);g.addColorStop(0,'#ffffff');g.addColorStop(1,'#eaf2ff');ctx.fillStyle=g;ctx.fillRect(0,0,640,850);ctx.fillStyle='#1557ee';roundRect(48,44,40,40,9);ctx.fill();ctx.fillStyle='white';ctx.font='bold 27px Arial';ctx.fillText('S',59,74);ctx.fillStyle='#45628d';ctx.font='bold 17px Arial';ctx.fillText('STANDARD ESIGNATURE',103,71);ctx.fillStyle='#d2e0fa';ctx.fillRect(48,110,544,2);ctx.fillStyle='#182b50';ctx.font='bold 67px Arial';ctx.fillText('Service',46,198);ctx.fillText('Agreement',46,268);ctx.fillStyle='#647fa5';ctx.font='bold 15px Arial';ctx.fillText('PREPARED FOR',48,328);ctx.fillText('DOCUMENT',375,328);ctx.fillStyle='#203d69';ctx.font='bold 25px Arial';ctx.fillText('Priya Mehta',48,362);ctx.fillText('SR—026',375,362);ctx.fillStyle='#c5d8f1';for(let i=0;i<5;i++){roundRect(48,414+i*30,i===4?385:544,8,4);ctx.fill();}ctx.fillStyle='#536e96';ctx.font='bold 14px Arial';ctx.fillText('AUTHORIZED SIGNATURE',48,608);ctx.fillStyle=stage===0?'#e4edff':'#e5f1ff';roundRect(48,628,544,111,10);ctx.fill();ctx.strokeStyle='#8db7fc';ctx.lineWidth=2;ctx.setLineDash([9,5]);roundRect(48,628,544,111,10);ctx.stroke();ctx.setLineDash([]);if(stage>0){ctx.fillStyle='#145ae3';ctx.font='italic 52px cursive';ctx.save();ctx.beginPath();ctx.rect(48,628,544*Math.max(.001,ink),111);ctx.clip();ctx.translate(75,702);ctx.rotate(-.08);ctx.fillText('Priya Mehta',0,0);ctx.restore()}else{ctx.fillStyle='#6994e1';ctx.font='bold 20px Arial';ctx.fillText('Sign here',77,693);}ctx.fillStyle=stage===2?'#168659':'#7087a5';ctx.font='bold 17px Arial';ctx.fillText(stage===2?'✓  COMPLETED · RECORD ATTACHED':stage===1?'REVIEW & SIGN':'SECURE SIGNING REQUEST',48,790);ctx.fillStyle='#91a6c3';ctx.font='12px Arial';ctx.fillText('ILLUSTRATIVE AGREEMENT · NOT A LEGAL DOCUMENT',48,822);gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,paper)}
texture();const onStage=e=>{prevStage=stage;stage=e.detail;stageStart=performance.now();ink=stage===0?0:stage===1&&prevStage!==1?0:1;lastInk=-1;texture();status.textContent=['Preparing document','Signature field completed','Verified agreement'][stage]};window.addEventListener('agreementstage',onStage);
const colors={paper:[.86,.91,.98],paper2:[.56,.73,.98],blue:[.03,.23,.91],silver:[.68,.77,.91],dark:[.035,.09,.25],band:[.025,.23,.84]};
let proj=P(1),view=T(0,0,-7.4);let angleX=-.12,angleY=-.32,goalX=angleX,goalY=angleY,drag=false,lastX=0,lastY=0,last=0,visible=true,hoverX=0,hoverY=0,aimX=0,aimY=0;
function size(){let r=canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,1.6);let w=Math.max(1,Math.round(r.width*d)),h=Math.max(1,Math.round(r.height*d));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h)}proj=P(w/h);view=T(0,0,w/h<.85?-8.9:-7.4)}
const resizeObserver=new ResizeObserver(size);resizeObserver.observe(canvas);size();
canvas.addEventListener('pointerdown',e=>{drag=true;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture(e.pointerId)});
canvas.addEventListener('pointermove',e=>{if(!drag){if(e.pointerType==='mouse'){const r=canvas.getBoundingClientRect();aimX=((e.clientY-r.top)/r.height-.5)*.22;aimY=((e.clientX-r.left)/r.width-.5)*.3}return}goalY+=(e.clientX-lastX)*.008;goalX+=(e.clientY-lastY)*.008;goalX=Math.max(-1.15,Math.min(1.15,goalX));lastX=e.clientX;lastY=e.clientY});
canvas.addEventListener('pointerleave',()=>{aimX=0;aimY=0});
['pointerup','pointercancel','lostpointercapture'].forEach(x=>canvas.addEventListener(x,()=>{drag=false}));const canvasResetGl=document.getElementById('canvas-reset');if(canvasResetGl)canvasResetGl.addEventListener('click',()=>{goalX=-.12;goalY=-.32});
canvas.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();if(e.key==='ArrowLeft')goalY-=.12;if(e.key==='ArrowRight')goalY+=.12;if(e.key==='ArrowUp')goalX-=.12;if(e.key==='ArrowDown')goalX+=.12}});
let intersectionObserver;if('IntersectionObserver' in window){intersectionObserver=new IntersectionObserver(es=>{visible=es[0].isIntersecting},{threshold:.01});intersectionObserver.observe(canvas)}
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.clearColor(0,0,0,0);gl.uniform3f(u.eye,0,0,7.4);gl.uniform1i(u.tex,0);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);
function draw(m,model,c,metal=0,useTex=0){let mvp=chain(proj,view,model);gl.uniformMatrix4fv(u.mvp,false,mvp);gl.uniformMatrix4fv(u.model,false,model);gl.uniform3fv(u.color,c);gl.uniform1f(u.metal,metal);gl.uniform1f(u.use,useTex);gl.bindBuffer(gl.ARRAY_BUFFER,m.b);gl.enableVertexAttribArray(a.pos);gl.vertexAttribPointer(a.pos,3,gl.FLOAT,false,32,0);gl.enableVertexAttribArray(a.normal);gl.vertexAttribPointer(a.normal,3,gl.FLOAT,false,32,12);gl.enableVertexAttribArray(a.uv);gl.vertexAttribPointer(a.uv,2,gl.FLOAT,false,32,24);gl.drawArrays(gl.TRIANGLES,0,m.count)}
const smooth=(v)=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)};
let lost=false;canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;setupFallback()},{once:true});
function frame(ms){if(lost)return;frameId=requestAnimationFrame(frame);if(!visible||document.hidden)return;
if(ms-last<22)return;last=ms;let t=ms*.001;const elapsed=stageStart?Math.max(0,ms-stageStart):6000;const phase=reduced?1:smooth(elapsed/1050);
if(stage===1&&!reduced&&ink!==1){ink=phase;if(Math.abs(ink-lastInk)>.025||ink===1){texture();lastInk=ink}}
else if(stage===1&&reduced&&ink!==1){ink=1;texture()}
angleX+=(goalX-angleX)*.105;angleY+=(goalY-angleY)*.105;hoverX+=(aimX-hoverX)*.09;hoverY+=(aimY-hoverY)*.09;
let bob=reduced?0:Math.sin(t*1.15)*.13;let auto=drag||reduced?0:Math.sin(t*.63)*.16;
gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
const root=chain(T(0,bob,0),Rx(angleX+(reduced?0:hoverX)),Ry(angleY+auto+(reduced?0:hoverY)),Rz(-.13+(reduced?0:Math.sin(t*.44)*.025)));
const art=chain(root,T(-.10,0,0));
const wave=reduced?0:Math.sin(t*.85)*.09;
draw(band,chain(root,T(0,-.30,-.28),Ry(-.25+wave),Rx(.25+wave),Rz(.12-wave*.5)),colors.band,.8);
const spread=stage===2?1.35:1;
draw(cube,chain(art,T(.16*spread,-.14*spread,-.21),Rz(.075*spread),S(2.16,2.84,.06)),colors.paper2,.3);
draw(cube,chain(art,T(.08*spread,-.07*spread,-.11),Rz(.023*spread),S(2.16,2.84,.06)),colors.paper,.15);
draw(cube,chain(art,S(2.16,2.84,.06)),[.94,.97,1],.1);
draw(plane,chain(art,T(0,0,.036),S(2.13,2.81,1)),[1,1,1],.0,1);
/* Animate the stylus over the signature box while the signature appears. */
let px=1.64,py=.05,pz=.67,pr=-.60,rx=.17;
if(stage===1){const p=phase;px=.08+p*1.10;py=.23+Math.sin(p*Math.PI*6)*.035;pz=.26;pr=-.60;rx=.17}
if(stage===2){px=1.72;py=.01;pz=.67;pr=-.54}
if(stage!==1&&!reduced)py+=Math.cos(t*1.1)*.075;
let p=chain(root,T(px,py,pz),Rz(pr),Rx(rx));
draw(body,p,colors.blue,.85);draw(cap,chain(p,T(0,.99,0)),colors.silver,.98);draw(ring,chain(p,T(0,-.82,0)),colors.silver,.98);draw(tip,chain(p,T(0,-1.11,0)),colors.silver,.95);draw(nib,chain(p,T(0,-1.30,0)),colors.dark,.9);draw(cube,chain(p,T(.11,.61,.015),S(.035,.52,.055)),colors.silver,.95);
/* Real 3D metallic verification seal: a spring entrance on completion. */
if(stage===2){let k=reduced?1:Math.max(.02,1-Math.exp(-elapsed/210)*Math.cos(elapsed/125));let turn=reduced?0:Math.sin(t*1.1)*.22;const c=chain(root,T(1.15,1.10,.75),Ry(turn),Rx(.10),S(k,k,k));draw(coinRim,chain(c,Rx(Math.PI/2)),colors.silver,.95);draw(coinFace,chain(c,Rx(Math.PI/2)),[.035,.32,.96],.72);draw(cube,chain(c,T(-.085,-.007,.087),Rz(-.72),S(.17,.058,.035)),[.98,1,1],.08);draw(cube,chain(c,T(.068,.051,.087),Rz(.84),S(.28,.058,.035)),[.98,1,1],.08)}
/* Subtle orbiting 3D depth nodes around the agreement studio. */
orbitNodes.forEach((n,i)=>{const a=n.angle+(reduced?0:t*n.speed);const ox=Math.cos(a)*n.radius;const oy=n.height+(reduced?0:Math.sin(t*.9+i)*.16);const oz=Math.sin(a)*1.15-.3;const col=i%2===0?[.52,.78,1]:[.28,.56,.98];draw(cube,chain(root,T(ox,oy,oz),Ry(a),Rx(a*.6),S(n.scale,n.scale,n.scale)),col,.92)});
}frameId=requestAnimationFrame(frame);cleanup=()=>{lost=true;cancelAnimationFrame(frameId);resizeObserver.disconnect();intersectionObserver?.disconnect();window.removeEventListener('agreementstage',onStage);[cube,plane,body,cap,ring,tip,nib,coinRim,coinFace,band].forEach(item=>gl.deleteBuffer(item.b));gl.deleteTexture(tex);gl.deleteProgram(program)};
})();
