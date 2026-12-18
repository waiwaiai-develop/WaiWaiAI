import { createHonuMesh } from './honuMesh';

const vertex = `
attribute vec3 position, normal, style, lift;
attribute vec2 paper;
uniform vec4 swim;
uniform vec3 destination;
varying float transfer;
uniform vec2 viewport, origin, tilt;
uniform float time, size, spread, explode, turntable, density, lines;
varying vec3 N, P, rest, kind, tile;
mat2 turn(float a) {
  float c = cos(a), s = sin(a);
  return mat2(c,s,-s,c);
}
void main() {
  vec3 p=position, n=normal;
  transfer=0.;
  kind=style;
  rest=p;
  tile=lift;
  float seed=fract(sin(dot(p,vec3(64.33,14.19,33.73)))*4321.03);
  if(style.x==7.){
    float u=style.y;
    float side=sign(p.z);
    float wave=time*1.66-u*.95+side*.12;
    float stroke=(.55*sin(wave)-.07)*smoothstep(.0,.73,u);
    float twist=(cos(wave)*.26-.12)*u;
    vec2 pivot=vec2(-.51-.53*u+1.145*u*u,-.08);
    p.xy=turn(twist)*(p.xy-pivot)+pivot;
    n.xy=turn(twist)*n.xy;
    pivot=vec2(-.079,side*.35);
    p.yz=turn(side*stroke)*(p.yz-pivot)+pivot;
    n.yz=turn(side*stroke)*n.yz;
    p.x+=.12*sin(wave-1.4)*u;
  }
  if(style.x==8.) p.y+=.057*sin(time*1.66-1.1)*smoothstep(.48,1.1,p.x);
  if(style.x>=9.) p.y+=.034*cos(time*1.3)*smoothstep(.7,1.,-p.x);
  p+=lift*explode*(1.+.06*sin(time*1.3+lift.x*14.));
  p.y-=.22*explode;
  float yaw=-.57+tilt.x*.48+sin(time*.34)*.21+turntable+spread*1.35;
  float pitch=.762+tilt.y*.32+cos(time*.48)*.095-.255*explode;
  float bank=-.45+sin(time*.49)*.095+.17*explode;
  if(swim.w>0.){
    yaw+=swim.x;
    pitch+=swim.y;
    bank+=swim.z;
  }
  p.xz=turn(yaw)*p.xz;
  n.xz=turn(yaw)*n.xz;
  p.yz=turn(pitch)*p.yz;
  n.yz=turn(pitch)*n.yz;
  p.xy=turn(bank)*p.xy;
  n.xy=turn(bank)*n.xy;
  p.y+=.048*sin(time*1.36);
  if(lines>2.5) p+=spread*vec3(seed-.5,fract(seed*54.9)-.5,fract(seed*21.2)-.5)*3.25;
  N=n;
  P=p;
  float depth=1.-p.z/6.;
  gl_Position=vec4(origin*depth+p.xy*size/viewport,-p.z*.16,depth);
  if(lines>.5) gl_Position.z-=.0035;
  gl_PointSize=max(1.,density*(.9+seed*2.1));
  if (swim.w>0.) {
    // A travelling front lifts the mesh into the current, starting at the tail.
    float t=swim.w;
    float wait=clamp((1.15-position.x)*.109,0.,.29);
    transfer=clamp((t-wait)/.7,0.,1.);
    if(lines>2.5){
      float f=smoothstep(0.,1.,clamp((transfer-seed*.12)*1.14,0.,1.));
      float arc=4.*f*(1.-f);
      vec2 path=mix(gl_Position.xy/depth,destination.xy+paper*destination.z/viewport,f);
      float theta=position.x*3.6+position.z*2.5+f*5.+time*.6+seed*.59;
      float radius=arc*(.22+.47*fract(seed*29.2)+.35*seed*seed);
      path+=size/viewport*vec2(radius*cos(theta),radius*sin(theta)+.36*arc*sin(f*6.283));
      gl_Position=vec4(path,0.,1.);
      gl_PointSize=max(1.,density*(.9+seed*2.1+.8*arc));
    }
  }
}`;

const fragment = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec3 N, P, rest, kind, tile;
uniform float time, lines, blueprint, explode, spread;
uniform vec4 swim;
varying float transfer;
float sat(float a){return clamp(a,0.,1.);}
float hash(vec2 p){
  vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
}
// Small, irregular enamel inlays on the cheeks and fins.
vec2 scales(vec2 q) {
  vec2 st=fract(q), cell=floor(q);
  float nearest=9., second=9., id=0.;
  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
    vec2 b=vec2(float(i),float(j));
    vec2 f=b+.21+.58*vec2(hash(cell+b),hash(cell+b+31.3))-st;
    float d=dot(f,f);
    if(d<nearest){second=nearest;nearest=d;id=hash(cell+b+7.);}
    else if(d<second)second=d;
  }
  return vec2(sqrt(second)-sqrt(nearest),id);
}
float gloss(float a,float n){ return pow(max(.00001,a),n); }
void main() {
  vec3 view=normalize(vec3(0.,0.,6.)-P);
  vec3 n=normalize(N);
  if(dot(n,view)<0.)n=-n;
  float rim=gloss(1.-sat(dot(n,view)),2.3);
  vec3 light=normalize(vec3(-.38,.81,.47));
  float direct=dot(n,light);
  float sun=.5+.5*direct;
  float id=kind.x;
  vec3 aqua=vec3(.16,.94,.92), amber=vec3(1.,.73,.34);
  if(swim.w>0. && lines>2.5) {
    float dotLight=1.-smoothstep(.06,.5,length(gl_PointCoord-.5));
    float hot=hash(rest.xz*59.+rest.y);
    vec3 glow=mix(vec3(.11,.86,1.),vec3(.85,1.,.99),hot);
    if(hot>.88) glow=vec3(1.,.68,.24);
    float strength=smoothstep(0.,.075,transfer)*(.30+.50*hot);
    gl_FragColor=vec4(glow,dotLight*strength);
    return;
  }
  if (transfer>.12) discard;
  if(lines>0.5) {
    float w=.52+.45*sin(P.x*5.-time*2.1);
    vec3 line=mix(vec3(.13,.60,.94),aqua,sat(.5+P.z*.57));
    if(id>2.5 && id<6.5 && kind.y>.9)line=mix(line,amber,w);
    float alpha=.56*blueprint*(.77+P.z*.23);
    if(lines>1.5)alpha=.52*explode;
    if(lines>2.5){
      float d=length(gl_PointCoord-.5);
      alpha=(1.-smoothstep(.1,.5,d))*(.18*blueprint+.08*exp(-spread*2.)+1.45*spread);
      if(hash(rest.xz*24.)>.94)line=amber;
    }
    gl_FragColor=vec4(line,alpha);
    return;
  }
  vec3 ref=reflect(-view,n);
  float edge=sat(.5+ref.y*.5);
  float shine=gloss(dot(ref,light),60.)+.35*gloss(dot(ref,light),9.);
  float strip=gloss(1.-abs(ref.y-.49+.19*ref.x),22.);
  float side=gloss(dot(ref,normalize(vec3(.63,.42,-.68))),13.);
  // Reflected water, a moving caustic and transmission along the bevels.
  vec2 q=P.xy*3.+P.z*1.2;
  float caustic=sin(q.x*3.3+time*.79+1.72*sin(q.y*2.4-time*.64));
  caustic+=cos(q.y*3.4+sin(q.x*1.8+time*.41)+time*.67);
  caustic=gloss(1.-.55*abs(caustic),8.);
  float veins=sin(rest.x*32.+rest.z*16.+sin(16.*rest.z)*3.);
  vec3 base=vec3(.012,.25,.34);
  float gold=0., emissive=0.;
  if(id<1.5){
    float r=length(rest.xz);
    base=vec3(.024,.14,.21);
    float band=gloss(1.-abs(sin(46.*r)),5.);
    emissive=explode*(band*.75+.36+gloss(1.-r,5.));
  }else if(id<2.5) {
    base=mix(vec3(.12,.5,.5),vec3(.88,.94,.77),sun);
  }else if(id<3.5){
    gold=1.;
  }else if(id<5.5){
    float r=kind.y;
    float stone=hash(tile.xz*211.);
    vec3 lagoon=mix(vec3(.013,.21,.35),vec3(.04,.69,.61),stone);
    base=mix(vec3(.012,.123,.24),lagoon,.67+.22*veins);
    float ripples=.5+.5*sin(19.*r+4.*sin(15.*rest.z)+1.4*veins);
    base+=vec3(.035,.08,.06)*ripples*sun;
    base+=aqua*(.09+.16*stone)*gloss(1.-r,1.7);
    emissive=.29*gloss(1.-abs(r-.805),48.)+.21*gloss(1.-abs(r-.87),66.);
    gold=smoothstep(.91,.96,r);
    if(kind.z>.75)gold=.88;
    if(id>4.5)base*=1.3;
  }else if(id<10.5){
    vec2 st=abs(id-7.)<.5?rest.xz*14.:rest.xz*16.;
    if(id>8.5)st=vec2(kind.y*10.,kind.z*17.);
    vec2 cell=scales(st);
    float crack=1.-smoothstep(.018,.098,cell.x);
    base=mix(vec3(.018,.21,.255),vec3(.08,.55,.5),cell.y);
    base=mix(base,vec3(.72,.93,.75),crack*.77);
    if(id<8.5) {
      float fin=abs(id<7.5?cos(kind.z*6.283185):sin(kind.z*6.283185));
      gold=smoothstep(.983,.998,fin)*.93;
      base+=aqua*.24*kind.y;
    }else base=mix(vec3(.78,.85,.66),base,smoothstep(-.05,.08,rest.y));
  }else if(id<11.5){
    base=vec3(.74,.835,.67);
  }else if(id>12.5&&id<13.5){base=vec3(.002,.009,.021);}
  else if(id>13.5){base=vec3(1.);}
  else base=vec3(.005,.035,.055);

  vec3 col=base*(vec3(.17,.28,.36)+sun*sun*vec3(.9,1.,.89));
  col+=aqua*(.28*rim+.35*emissive+.18*caustic*sun);
  col+=vec3(.81,1.,1.)*(shine*.75+strip*.22+side*.5);
  if(id>11.5)col=base+.44*shine+.043*rim;
  vec3 metal=mix(vec3(.22,.085,.028),vec3(1.,.66,.235),edge);
  metal+=vec3(.97,.72,.41)*(.43*rim+.52*strip+.9*shine+side+.28*caustic);
  col=mix(col,metal,gold);
  col+=vec3(.04,.12,.18)*max(0.,-P.z);
  col=mix(col,vec3(.018,.122,.18)*(.41+sun)+aqua*rim*.5,blueprint);
  col+=smoothstep(.0,.11,transfer)*vec3(.63,1.35,1.5);
  float opacity=1.-smoothstep(.0,.08,spread);
  gl_FragColor=vec4(col*opacity,opacity);
}`;

type Swim = {
  x: number;
  y: number;
  width: number;
  yaw: number;
  pitch: number;
  bank: number;
  transfer: number;
  paperWidth: number;
  paperX: number;
  paperY: number;
};

export function createHologram(
  canvas: HTMLCanvasElement,
  layout?: (count: number) => Float32Array,
) {
  const gl = canvas.getContext('webgl', { alpha: true, antialias: true, depth: true });
  if (!gl) return;
  const program = gl.createProgram()!;
  for (const [kind, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(kind)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return;
  }
  const model = createHonuMesh();
  const buffer = gl.createBuffer(),
    index = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, model.vertices, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, index);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, model.indices, gl.STATIC_DRAW);
  gl.useProgram(program);
  ['position', 'normal', 'style', 'lift'].forEach((attr, i) => {
    const loc = gl.getAttribLocation(program, attr);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 3, gl.FLOAT, false, model.stride * 4, i * 12);
  });
  const paperBuffer = layout && gl.createBuffer();
  if (paperBuffer && layout) {
    const loc = gl.getAttribLocation(program, 'paper');
    gl.bindBuffer(gl.ARRAY_BUFFER, paperBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, layout(model.vertices.length / model.stride), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  }
  const uniforms = Object.fromEntries(
    [
      'swim',
      'destination',
      'time',
      'viewport',
      'origin',
      'size',
      'tilt',
      'spread',
      'density',
      'turntable',
      'explode',
      'blueprint',
      'lines',
    ].map((k) => [k, gl.getUniformLocation(program, k)]),
  );
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
  canvas.dataset.ready = '';
  return {
    draw(
      w: number,
      h: number,
      scale: number,
      phone: boolean,
      t: number,
      x: number,
      y: number,
      d: number,
      space: number,
      mode = 0,
      angle = 0,
      exhibit = false,
      swim?: Swim,
    ) {
      if (canvas.width !== Math.round(w * scale) || canvas.height !== Math.round(h * scale)) {
        canvas.width = Math.round(w * scale);
        canvas.height = Math.round(h * scale);
        gl.viewport(0, 0, canvas.width, canvas.height);
      }
      const explode = 1 - Math.abs(mode - 1);
      const wire = Math.max(0, mode - 1);
      const spread = Math.min(1, Math.max(0, Math.abs(d) - 0.22) ** 2 * 7.2);
      const top = space < 232 ? space - 86 : space - 119;
      const width = swim
        ? swim.width
        : exhibit
          ? Math.min(w * 0.636, h * 0.481)
          : phone
            ? Math.min(w * 0.63, Math.max(80, top) * 0.637)
            : Math.min(w * 0.326, h * 0.421);
      gl.depthMask(true);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform2f(uniforms.viewport, w, h);
      if (swim) {
        gl.uniform2f(uniforms.origin, swim.x, swim.y);
        gl.uniform4f(
          uniforms.swim,
          swim.yaw,
          swim.pitch,
          swim.bank,
          Math.max(0.00001, swim.transfer),
        );
        gl.uniform3f(uniforms.destination, swim.paperX, swim.paperY, swim.paperWidth);
      } else if (exhibit) gl.uniform2f(uniforms.origin, 0, 0.07);
      else
        gl.uniform2f(
          uniforms.origin,
          phone ? 0 : 0.43,
          phone ? 1 - (space + (space < 232 ? 74 : 21)) / h : 0.119,
        );
      gl.uniform1f(uniforms.size, width * (1 - 0.115 * explode));
      gl.uniform1f(uniforms.density, scale * Math.max(0.47, width / 460));
      gl.uniform2f(uniforms.tilt, x, y);
      gl.uniform1f(uniforms.time, t);
      gl.uniform1f(uniforms.spread, spread);
      gl.uniform1f(uniforms.turntable, angle);
      gl.uniform1f(uniforms.explode, explode);
      gl.uniform1f(uniforms.blueprint, wire);
      if (spread < 0.08 && (!swim || swim.transfer < 0.41)) {
        gl.enable(gl.DEPTH_TEST);
        gl.disable(gl.BLEND);
        gl.uniform1f(uniforms.lines, 0);
        gl.drawElements(gl.TRIANGLES, model.solids, gl.UNSIGNED_SHORT, 0);
      }
      gl.depthMask(false);
      gl.disable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      if (explode > 0.001 && spread < 0.001) {
        gl.uniform1f(uniforms.lines, 2);
        gl.drawElements(
          gl.LINES,
          model.guides,
          gl.UNSIGNED_SHORT,
          (model.solids + model.wires) * 2,
        );
      }
      if (swim && swim.transfer > 0) {
        gl.uniform1f(uniforms.lines, 3);
        gl.drawArrays(gl.POINTS, 0, model.vertices.length / model.stride);
      } else if (wire > 0.001 || spread > 0.0001) {
        if (spread < 0.08) {
          gl.enable(gl.DEPTH_TEST);
          gl.uniform1f(uniforms.lines, 1);
          gl.drawElements(gl.LINES, model.wires, gl.UNSIGNED_SHORT, model.solids * 2);
        }
        if (spread > 0.001) gl.disable(gl.DEPTH_TEST);
        gl.uniform1f(uniforms.lines, 3);
        gl.drawArrays(gl.POINTS, 0, model.vertices.length / model.stride);
      }
    },
    release() {
      if (paperBuffer) gl.deleteBuffer(paperBuffer);
      gl.deleteBuffer(buffer);
      gl.deleteBuffer(index);
      gl.deleteProgram(program);
      delete canvas.dataset.ready;
    },
  };
}
