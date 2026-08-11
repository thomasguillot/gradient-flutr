export const VERT_SRC = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'

export const FRAG_SRC = /* glsl */ `
precision highp float;
uniform vec2 u_res; uniform float u_grain; uniform float u_grainSize; uniform float u_count;
uniform vec2 u_pts[8]; uniform vec3 u_cols[8];
uniform float u_pw[8]; uniform float u_sx[8]; uniform float u_sy[8];
uniform float u_rot[8]; uniform float u_inf[8];
uniform float u_quantity,u_fluteDepth,u_fluteSharp;
uniform float u_bezierSharp,u_blend,u_mute,u_angle;
float hash21(vec2 p){ vec3 q=fract(vec3(p.xyx)*0.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
vec3 field(vec2 q){
  vec2 asp=vec2(u_res.x/u_res.y,1.0);
  vec3 col=vec3(0.); float ws=0.;
  for(int i=0;i<8;i++){
    if(float(i)>=u_count) break;
    vec2 d=(q-u_pts[i])*asp;
    float a=u_rot[i]; float ca=cos(a), sa=sin(a);
    d=mat2(ca,sa,-sa,ca)*d;
    d*=vec2(u_sx[i],u_sy[i]);
    float p=u_pw[i];
    float dist=pow(pow(abs(d.x),p)+pow(abs(d.y),p)+1e-6, 1.0/p);
    float sig=max(u_blend*0.6,0.02);
    float w=u_inf[i]*exp(-(dist*dist)/(2.0*sig*sig));
    col+=u_cols[i]*w; ws+=w;
  }
  col/=max(ws,1e-4);
  float e=mix(0.0,0.35,u_bezierSharp);
  col=mix(col, smoothstep(vec3(e),vec3(1.0-e),col), u_bezierSharp);
  return col;
}
vec3 lensSample(vec2 fragCoord){
  vec2 uv=fragCoord/u_res;
  vec2 asp=vec2(u_res.x/u_res.y,1.0); vec2 puv=uv*asp;
  vec2 dir = vec2(cos(u_angle), sin(u_angle));
  float axis = dot(puv, dir);
  float cols=max(u_quantity,1.0);
  float fx=axis*cols; float cell=fract(fx);
  float lens=(cell-0.5)*2.0;
  float prof=sign(lens)*pow(abs(lens), mix(1.0,0.12,u_fluteSharp));
  float perp=prof*u_fluteDepth*0.35;
  vec2 disp = perp * dir;
  return field(uv+disp);
}
void main(){
  // 4-tap rotated-grid supersample: the flute displacement is discontinuous at
  // each fract() cell boundary, which aliases badly on non-axis-aligned angles.
  vec3 col=0.25*(
    lensSample(gl_FragCoord.xy+vec2( 0.125, 0.375))+
    lensSample(gl_FragCoord.xy+vec2( 0.375,-0.125))+
    lensSample(gl_FragCoord.xy+vec2(-0.125,-0.375))+
    lensSample(gl_FragCoord.xy+vec2(-0.375, 0.125)));
  float luma=dot(col,vec3(0.299,0.587,0.114));
  col=mix(col, vec3(luma), u_mute);
  vec2 gp=floor(gl_FragCoord.xy/max(u_grainSize,1.0));
  float gr=hash21(gp+0.5);
  col+=(gr-0.5)*u_grain;
  gl_FragColor=vec4(clamp(col,0.0,1.0),1.0);
}
`
