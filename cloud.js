// Public PanoWorld 2.0 cutaway, downsampled for an interactive RGB illustration.
(async()=>{
 const canvas=document.querySelector('.art canvas'),fallback=document.querySelector('.art img'),reset=document.querySelector('#reset');
 const gl=canvas.getContext('webgl2',{antialias:true,alpha:true});if(!gl)return;
 const response=await fetch('cloud.bin');if(!response.ok)return;
 const buffer=await response.arrayBuffer();
 // xyz (3 x int16), source RGB and size variation (4 x uint8)
 const stride=10;
 if(buffer.byteLength!==173786*stride)return;
 const program=gl.createProgram();
 for(const [type,src] of [[gl.VERTEX_SHADER,`#version 300 es
 layout(location=0) in vec3 pos;
 layout(location=1) in vec4 rgbSize;
 uniform vec2 angle;
 uniform vec2 scale;
 uniform float radius;
 out vec4 tint;
 void main(){
 float a=angle.x,b=angle.y;
 vec3 u=vec3(cos(a),sin(a),0.),v=vec3(-u.y*sin(b),u.x*sin(b),cos(b));
 float z=dot(pos,cross(u,v));
 gl_Position=vec4(vec2(dot(pos,u),dot(pos,v))*scale,-z*.000065,1.);
 gl_PointSize=radius*(.83+.34*rgbSize.w);
 tint=vec4(rgbSize.rgb,.95);
 }`],[gl.FRAGMENT_SHADER,`#version 300 es
 precision highp float;in vec4 tint;out vec4 color;
 void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;float a=tint.a*(1.-smoothstep(.29,.55,d));color=vec4(tint.rgb*a,a);}`]]){
 const shader=gl.createShader(type);gl.shaderSource(shader,src);gl.compileShader(shader);if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))return;gl.attachShader(program,shader)
 }
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))return;gl.useProgram(program);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,buffer,gl.STATIC_DRAW);
 gl.vertexAttribPointer(0,3,gl.SHORT,false,stride,0);gl.vertexAttribPointer(1,4,gl.UNSIGNED_BYTE,true,stride,6);
 gl.enableVertexAttribArray(0);gl.enableVertexAttribArray(1);gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 const U=k=>gl.getUniformLocation(program,k),ang=U('angle'),scale=U('scale'),rad=U('radius');
 let a=1.02,b=.73,pending=false,drag;
 function draw(){
 pending=false;
 const w=canvas.width,h=canvas.height;
 gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 const s=Math.min(.000106,h/w/(3850+3750*Math.abs(Math.cos(a))*Math.sin(b)+1200*Math.sin(b)));
 gl.uniform2f(ang,a,b);gl.uniform2f(scale,s,s*w/h);
 gl.uniform1f(rad,Math.max(1.55,w/370));gl.drawArrays(gl.POINTS,0,buffer.byteLength/stride)
 }
 function paint(){if(!pending){pending=true;requestAnimationFrame(draw)}}
 function resize(){const ratio=Math.min(2.5,Math.max(1.6,devicePixelRatio));canvas.width=Math.round(canvas.clientWidth*ratio);canvas.height=Math.round(canvas.clientHeight*ratio);paint()}
 function turn(x,y){a+=x;b=Math.min(1.52,Math.max(.16,b+y));paint()}
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=e};
 canvas.onpointermove=e=>{if(!drag||!canvas.hasPointerCapture(e.pointerId))return;turn((e.clientX-drag.clientX)*.009,(e.clientY-drag.clientY)*.006);drag=e};
 canvas.onlostpointercapture=()=>{drag=null};
 reset.onclick=canvas.ondblclick=()=>{a=1.02;b=.73;paint()};
 canvas.onkeydown=e=>{if(e.key==='Home')reset.click();if(!e.key.startsWith('Arrow'))return;e.preventDefault();turn(e.key==='ArrowRight'?.13:e.key==='ArrowLeft'?-.13:0,e.key==='ArrowDown'?.08:e.key==='ArrowUp'?-.08:0)};
 canvas.onwebglcontextlost=()=>{canvas.hidden=reset.hidden=true;fallback.hidden=false};
 canvas.hidden=reset.hidden=false;fallback.hidden=true;resize();new ResizeObserver(resize).observe(canvas)
})().catch(()=>{ /* Static projection remains available offline. */ });
