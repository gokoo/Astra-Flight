// A radiograph adds light from every layer. Grazing highlights outline the vanes.
export const inspectionFragment = /* glsl */ `
 uniform vec3 coating[16];
 uniform int mode;
 uniform int selected;
 varying vec3 vN;
 varying vec3 vP;
 varying vec2 vId;
 int assembly(float id){
   if(id==0.||id==29.)return 5;
   if(id==30.)return 3;
   if(id>=22.&&id<=28.)return 4;
   if(id==21.||id>=56.)return 2;
   return 1;
 }
 float panel(vec2 r,vec2 d,float width,float blur){
   return 1.-smoothstep(width,width+blur,abs(dot(r,normalize(d))));
 }
 void main(){
   vec3 n=normalize(vN);
   if(n.z<0.)n=-n;
   float nz=abs(n.z);
   float rim=pow(1.-nz,3.4);
   float profile=min(1.,length(fwidth(n))*.86);
   int identity=assembly(floor(vId.x+.5));
   int alloy=int(vId.y+.5);
   bool matchGroup=selected==0||identity==selected;
   bool red=(alloy==9||alloy==10||alloy==12);
   vec3 paper=vec3(.88,.922,.99);
   vec3 hot=vec3(1.,.286,.082);
   if(mode==1){
      float power=.031+.161*rim+.28*profile+.128*pow(1.-nz,4.);
      if(alloy>=5&&alloy<=8)power*=.62;
      vec3 tint=mix(vec3(.44,.59,.76),paper,smoothstep(-1.7,2.1,vP.z));
      if(red) {tint=hot;power*=1.88;}
      float focus=1.-step(.25,abs(float(identity)-float(selected)));
      float filterOn=step(.5,float(selected));
      vec3 marked=mix(hot,vec3(1.,.87,.71),rim*.51);
      vec3 isolate=mix(vec3(.16,.18,.2),marked*1.7,focus);
      float alpha=mix(.71,mix(.076,.71,focus),filterOn);
      gl_FragColor=vec4(power*mix(tint,isolate,filterOn),alpha);
      return;
   }
   if(!matchGroup)discard;
   if(mode==2){
     float fade=smoothstep(-2.,2.,vP.z);
     gl_FragColor=vec4((red?hot:mix(vec3(.20,.25,.32),vec3(.89,.92,.94),fade))*(.47+.42*nz),1.);
     return;
   }
   // Analytic softboxes follow the moving surfaces.
   vec3 r=reflect(vec3(0.,0.,-1.),n);
   vec2 coord=r.xy+.064*vP.xy;
   vec3 base=coating[alloy];
   float diffuse=clamp(dot(n,normalize(vec3(-.36,.73,.51)))*.6+.4,.05,1.);
   vec3 sky=mix(vec3(.11,.12,.145),vec3(.82,.87,.94),smoothstep(-.18,.865,n.y));
   float key=panel(coord-vec2(.27,.36),vec2(1.,.55),.05,.21)*smoothstep(-.35,.53,r.z);
   float top=panel(coord-vec2(-.18,.74),vec2(.42,1.),.062,.16);
   float amber=panel(coord-vec2(-.79,0.),vec2(1.,-.42),.03,.13);
   float lower=panel(coord+vec2(0.,.38),vec2(-.28,1.),.018,.067);
   float depth=mix(.57,1.,smoothstep(-1.51,1.26,vP.z));
   vec3 metal=base*(sky*.61+.38*diffuse+vec3(.24*rim)+vec3(.032)+key*.975+top*.84);
   metal+=(paper*key*.28+top*.14+amber*hot*.48+paper*lower*.49+rim*.20)*(.18+base*.78);
   if(red)metal+=hot*(.21+diffuse*.32);
   gl_FragColor=vec4(clamp(depth*metal,0.,1.),1.);
 }`;
