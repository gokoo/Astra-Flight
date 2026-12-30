import {
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
  Euler,
  Matrix4,
  Mesh,
  AddEquation,
  CustomBlending,
  OneFactor,
  NearestFilter,
  OrthographicCamera,
  Quaternion,
  Scene,
  ShaderMaterial,
  Texture,
  Vector2,
  Vector3,
  WebGLRenderer,
  WebGLRenderTarget,
} from 'three';
import { inspectionFragment } from './inspection';
import { clamp, smooth } from '../core/animation';
import { asset } from '../core/nav';
import type { Pose } from './motion';

type Bone = {
  kind:
    | 'near'
    | 'far'
    | 'nearMid'
    | 'farMid'
    | 'nearBone'
    | 'farBone'
    | 'nearBase'
    | 'head'
    | 'tail'
    | 'fixed';
  rank: number;
  pivot: [number, number, number];
};
type Rig = {
  bones: Bone[];
  alloys: [number, number, number][];
  camera: [number, number, number, number];
};

async function getMesh(signal: AbortSignal) {
  const response = await fetch(asset('flight/swift.yfg'), { signal });
  if (!response.ok || !response.body) throw new Error('Rig could not load');
  const stream = response.body.pipeThrough(new DecompressionStream('gzip'));
  const data = await new Response(stream).arrayBuffer();
  const [n, indices] = new Uint32Array(data, 0, 2);
  const offset = 8 + 4 * indices;
  const geometry = new BufferGeometry();
  geometry.setIndex(new BufferAttribute(new Uint32Array(data, 8, indices), 1));
  geometry.setAttribute(
    'position',
    new BufferAttribute(new Int16Array(data, offset, n * 3), 3, true)
  );
  geometry.setAttribute(
    'normal',
    new BufferAttribute(new Int8Array(data, offset + n * 6, n * 3), 3, true)
  );
  geometry.setAttribute(
    'part',
    new BufferAttribute(new Uint8Array(data, offset + n * 9, n * 2), 2)
  );
  return geometry;
}

// A second camera records which individual vanes are visible in the studio photograph.
// A newly exposed face receives a live environment reflection instead of a neighbouring feather's projection.
const surfaceVertex = /* glsl */ `
  attribute vec2 part;
  uniform vec4 framing;
  varying vec2 vUV;
  varying vec2 vId;
  varying float restZ;
  vec2 restView(vec3 xyz){return (xyz.xy-framing.xy)/framing.zw;}
`;
const mapMaterialSource = {
  vertexShader:
    surfaceVertex +
    /* glsl */ `
  void main(){
    vec3 xyz=position*5.;
    gl_Position=vec4(2.*restView(xyz),-xyz.z/7.,1.);
    vId=part; restZ=xyz.z;
  }`,
  fragmentShader: /* glsl */ `
  varying vec2 vId;
  varying float restZ;
  void main(){gl_FragColor=vec4((vId+.5)/128.,.5+restZ/9.,1.);}`,
};
const mainVertex =
  surfaceVertex +
  /* glsl */ `
  uniform mat4 joint[58];
  uniform mat4 world;
  uniform float framingScale;
  varying vec3 vN;
  varying vec3 nBefore;
  varying vec3 vP;
  void main(){
    mat4 total=world*joint[int(part.x)];
    vec3 xyz=position*5.;
    vec3 p=(total*vec4(xyz,1.)).xyz;
    gl_Position=vec4(2.*restView(p)*framingScale/1.26,-p.z/9.,1.);
    vId=part;
    vUV=restView(xyz)+.5;
    restZ=xyz.z;
    vP=p;vN=mat3(total)*normal;nBefore=normal;
  }`;
const mainFragment = /* glsl */ `
  uniform sampler2D reference;
  uniform sampler2D visible;
  uniform vec3 coating[16];
  uniform vec2 beam;
  uniform float shine;
  uniform float opened;
  varying vec2 vUV;
  varying vec2 vId;
  varying vec3 vN;
  varying vec3 nBefore;
  varying vec3 vP;
  varying float restZ;

  float softbox(vec3 n,vec3 p){
     vec3 r=reflect(vec3(0.,0.,-1.),n);
     vec2 uv=r.xy+vec2(.014*p.x,.025*p.y);
     float windowLight=smoothstep(.08,.45,uv.y)*.66;
     float rim=pow(1.-abs(n.z),3.)*.65;
     float strip=exp(-90.*pow(abs(uv.x*.9+uv.y*.26-.24),2.))*.54;
     float studio=.20+.64*max(0.,dot(n,normalize(vec3(-.38,.67,.65))));
     return studio+strip+windowLight+rim;
  }
  void main(){
    vec3 n=normalize(vN);
    vec3 before=normalize(nBefore);
    if(n.z<0.)n=-n;
    if(before.z<0.)before=-before;
    vec4 print=texture2D(reference,vUV);
    vec3 stamp=texture2D(visible,vUV).rgb;
    float exposure=1.-smoothstep(.032,.095,abs(stamp.z-.5-restZ/9.));
    float same=1.-step(.9,abs(floor(stamp.x*128.)-vId.x));
    float usePhoto=clamp(same+exposure,0.,1.)*smoothstep(.0,.38,print.a);
    vec3 alloy=coating[int(vId.y)];
    float metal=softbox(n,vP);
    vec3 underneath=alloy*(.14+.52*metal)+vec3(.05*metal);
    vec3 albedo=mix(underneath,print.rgb,usePhoto);
    float shift=clamp(metal-softbox(before,vP),-.56,.6);
    albedo*=1.+shift*.29;
    albedo+=max(shift,0.)*.105;
    float band=exp(-.88*pow(abs(vP.x-.45*vP.y-beam.x),2.));
    float catchlight=pow(max(0.,dot(n,normalize(vec3(.12*beam.x,.12*beam.y,.82)))),6.);
    albedo+=vec3(.99,.98,.95)*(.21*band*catchlight*shine);
    albedo+=opened*.038*pow(1.-abs(n.z),2.)*vec3(1.,.93,.8);
    gl_FragColor=vec4(clamp(albedo,0.,1.),1.);
  }`;

export async function createFlight(
  canvas: HTMLCanvasElement,
  image: HTMLImageElement,
  signal: AbortSignal,
  studio = false
) {
  // CSS srcset carries a density that is different from the pixel extent.
  // Use the unscaled source for three's immutable GPU texture.
  const full = new Image();
  if (!studio) full.src = image.currentSrc || image.src;
  const [geometry, rig] = await Promise.all([
    getMesh(signal),
    fetch(asset('flight/rig.json'), { signal }).then((r) => r.json() as Promise<Rig>),
    studio ? undefined : full.decode(),
  ]);
  if (signal.aborted) {
    geometry.dispose();
    return;
  }
  const ctx = canvas.getContext('webgl2', {
    antialias: true,
    alpha: true,
    powerPreference: 'low-power',
    premultipliedAlpha: false,
  });
  if (!ctx) {
    geometry.dispose();
    return;
  }
  const renderer = new WebGLRenderer({
    canvas,
    context: ctx,
    antialias: true,
    alpha: true,
    premultipliedAlpha: false,
  });
  renderer.setClearColor(0, 0);
  const scene = new Scene(),
    camera = new OrthographicCamera(-6, 6, 5, -5, 0.1, 22);
  const reference = new Texture(full);
  reference.needsUpdate = true;
  reference.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  const targetWidth = innerWidth < 800 ? 1250 : 1875;
  const map = new WebGLRenderTarget(targetWidth, Math.round(targetWidth * 0.8), {
    minFilter: NearestFilter,
    magFilter: NearestFilter,
  });
  const framing = { value: rig.camera };
  const first = new ShaderMaterial({
    ...mapMaterialSource,
    side: DoubleSide,
    uniforms: { framing },
  });
  const object = new Mesh(geometry, first);
  object.frustumCulled = false;
  scene.add(object);
  if (!studio) {
    renderer.setRenderTarget(map);
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
  }
  const joint = Array.from({ length: 58 }, () => new Matrix4());
  const world = new Matrix4();
  const palette = Array.from(
    { length: 16 },
    (_, idx) => new Color(...(rig.alloys[idx] ?? [0, 0, 0]))
  );
  const light = { value: new Vector2() },
    shine = { value: 0 },
    opened = { value: 0 };
  const framingScale = { value: 1 },
    mode = { value: 0 },
    selected = { value: 0 };
  const surface = new ShaderMaterial({
    vertexShader: mainVertex,
    fragmentShader: mainFragment,
    side: DoubleSide,
    toneMapped: false,
    uniforms: {
      framing,
      framingScale,
      reference: { value: reference },
      visible: { value: map.texture },
      joint: { value: joint },
      world: { value: world },
      coating: { value: palette },
      beam: light,
      shine,
      opened,
    },
  });
  const inspections = studio
    ? [0, 1, 2].map((view) => {
        const radiograph = view === 1;
        const material = new ShaderMaterial({
          vertexShader: mainVertex,
          fragmentShader: inspectionFragment,
          side: DoubleSide,
          uniforms: {
            framing,
            framingScale,
            joint: { value: joint },
            world: { value: world },
            coating: { value: palette },
            mode,
            selected,
          },
          wireframe: view === 2,
          transparent: radiograph,
          depthTest: !radiograph,
          depthWrite: !radiograph,
          ...(radiograph
            ? {
                blending: CustomBlending,
                blendEquation: AddEquation,
                blendSrc: OneFactor,
                blendDst: OneFactor,
              }
            : {}),
        });
        material.forceSinglePass = true;
        return material;
      })
    : [];
  object.material = surface;
  first.dispose();
  let lastWidth = 0;
  function resize() {
    const dpr = Math.min(
      studio ? 1.82 : 2.1,
      Math.max(studio ? 1.35 : 1, window.devicePixelRatio || 1)
    );
    const width = Math.min(2490, Math.max(300, Math.ceil(canvas.clientWidth * dpr)));
    if (lastWidth !== width) {
      renderer.setSize(width, Math.round(0.8 * width), false);
      lastWidth = width;
    }
  }
  resize();
  const resizer = new ResizeObserver(resize);
  resizer.observe(canvas);

  const origin = new Vector3(...rig.camera.slice(0, 2), 0);
  const q = new Quaternion(),
    euler = new Euler(),
    pos = new Vector3(),
    delta = new Vector3(),
    unit = new Vector3(1, 1, 1);
  const pivots = rig.bones.map((b) => new Vector3(...b.pivot));
  function rotateAt(
    matrix: Matrix4,
    pivot: Vector3,
    x: number,
    y: number,
    z: number,
    dx = 0,
    dy = 0,
    dz = 0
  ) {
    q.setFromEuler(euler.set(x, y, z, 'YXZ'));
    pos.copy(pivot).sub(delta.copy(pivot).applyQuaternion(q));
    pos.x += dx;
    pos.y += dy;
    pos.z += dz;
    matrix.compose(pos, q, unit);
  }
  function draw(pose: Pose) {
    const { x, y, dragX, dragY, beat, open, scroll, glow, sweep, time, breath, enter } = pose;
    const pick = smooth(0.05, 0.93, scroll);
    const downstroke = Math.sin(smooth(0.025, 0.725, scroll) * 2.16 * pi);
    const flex =
      beat * 0.83 + dragY * 0.3 + breath * 0.028 + enter * 0.72 + downstroke * 0.75 * (1 - open);
    const inside = clamp(0.5 - x * 0.54);
    rotateAt(
      world,
      origin,
      -0.066 * y + 0.18 * dragY - 0.07 * pick,
      0.096 * x + dragX * 0.32 + pick * 0.18,
      -0.021 * y + dragX * 0.032 + 0.022 * flex + pick * 0.098 - enter * 0.078,
      0,
      0.029 * breath + pick * 0.2,
      0
    );
    if (studio && pose.viewer) {
      const view = pose.viewer;
      object.material = inspections[view.mode];
      mode.value = view.mode;
      selected.value = view.part;
      framingScale.value = view.zoom;
      rotateAt(world, origin, view.tilt, view.yaw, 0.039 * flex, 0, 0.062 * breath, 0);
    }
    for (let i = 0; i < rig.bones.length; i++) {
      const { kind, rank } = rig.bones[i],
        mat = joint[i],
        pivot = pivots[i];
      const near = kind.startsWith('near');
      const side = near ? 1 : -1;
      if (kind === 'tail') {
        const amount = rank / 6 - 0.45;
        rotateAt(
          mat,
          pivot,
          -0.07 * flex - 0.035 * y,
          0.03 * x + 0.14 * dragX,
          0.24 * amount * open + (0.08 + amount * 0.04) * flex + 0.03 * y,
          -0.31 * open - 0.4 * pick,
          -0.2 * open + amount * 0.22 * open,
          amount * open * 0.47
        );
      } else if (kind === 'head') {
        rotateAt(
          mat,
          pivot,
          -y * 0.055 - dragY * 0.08,
          -0.083 * x + dragX * 0.05,
          -y * 0.084 - 0.034 * beat + 0.04 * pick,
          0.36 * open,
          0.12 * open,
          0.05 * open
        );
      } else if (kind === 'near' || kind === 'far' || kind === 'nearMid' || kind === 'farMid') {
        const mid = kind.endsWith('Mid');
        const t = rank / (near ? (mid ? 10 : 13) : mid ? 7 : 11);
        const factor = mid ? 0.56 : 1;
        const reach = Math.exp(-22 * (t - (near ? inside : 1 - inside)) ** 2) * glow;
        const ripple =
          Math.sin(2.14 * pi * smooth(0.018, 0.725, scroll) - t * 1.23) * smooth(0, 0.21, scroll);
        const feather =
          ripple * 0.115 +
          0.011 * Math.sin(time * 2.1 - t * 3.4) * breath +
          reach * 0.11 +
          open * (t - 0.43) * 0.15;
        const fold = (0.19 + 0.1 * Math.sin(pi * t)) * flex * factor;
        const gap = side * factor * (open + 0.41 * pick);
        rotateAt(
          mat,
          pivot,
          side * (0.37 * flex * factor + 0.07 * y * factor - 0.105 * open + 0.02 * t * open) +
            feather * 0.38,
          factor * (0.053 * (1 - t) * x - 0.08 * flex) + feather * 0.22,
          side * (fold + (0.48 - t) * open * -0.116 + feather * 0.24 + (0.5 - t) * pick * 0.16),
          -gap * (0.19 + 0.27 * t) - side * 0.046 * reach * factor,
          Math.sin((1.16 - t) * 1.9) * 0.2 * Math.abs(gap) + 0.065 * reach,
          gap * (0.49 + 0.08 * Math.cos(t * 4)) - side * 0.32 * pick * factor
        );
      } else if (kind === 'nearBone' || kind === 'farBone' || kind === 'nearBase') {
        const intensity = kind === 'nearBase' ? 0.21 : 0.48;
        rotateAt(
          mat,
          pivot,
          side * flex * 0.26 * intensity,
          0,
          side * flex * 0.19 * intensity,
          -side * intensity * 0.16 * open,
          intensity * 0.15 * open,
          side * intensity * 0.75 * open
        );
      }
    }
    shine.value = glow + beat * 0.38 + enter * 0.4;
    opened.value = open;
    light.value.set(sweep, y * 4);
    renderer.render(scene, camera);
  }
  function snapshot(pose: Pose, width = 2380) {
    const target = document.createElement('canvas');
    target.width = width;
    target.height = Math.round(0.8 * width);
    renderer.setSize(target.width, target.height, false);
    draw(pose);
    target.getContext('2d')!.drawImage(canvas, 0, 0);
    lastWidth = 0;
    resize();
    draw(pose);
    return target;
  }
  function teardown() {
    resizer.disconnect();
    geometry.dispose();
    map.dispose();
    surface.dispose();
    reference.dispose();
    inspections.forEach((item) => item.dispose());
    renderer.dispose();
    if (!canvas.isConnected && !renderer.getContext().isContextLost()) renderer.forceContextLoss();
  }
  return { draw, teardown, snapshot };
}
const pi = Math.PI;
