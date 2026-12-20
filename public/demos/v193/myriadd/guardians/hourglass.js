import * as T from './three.module.min.js';

// Empty orthographic glass, composited over independently simulated Codixel sand.
export function makeHourglass() {
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: false, preserveDrawingBuffer: true, powerPreference: 'low-power' });
  renderer.setSize(76, 112, false);
  renderer.setClearColor(0, 0);
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-38, 38, 56, -56, 1, 160);
  camera.position.set(0, 0, 100);
  const curve = [[0,-54],[25,-53],[34,-47],[34,-39],[27,-29],[16,-17],[6,-8],[3,0],
    [6,8],[16,17],[27,29],[34,39],[34,47],[25,53],[0,54]].map(([x,y])=>new T.Vector2(x,y));
  const geometry = new T.LatheGeometry(curve, 20);
  const material = new T.ShaderMaterial({
    vertexShader:`varying vec3 n; varying vec3 p;
      void main(){ n=normal; p=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader:`varying vec3 n; varying vec3 p;
      void main(){
        float rim=1.-abs(normalize(n).z);
        float lit=smoothstep(.25,.72,n.y*.36 - n.x*.63 + .35);
        float bands=floor(rim*5.)*.2;
        vec3 glass=mix(vec3(.20,.12,.34),vec3(.78,.61,.96),bands*.58+lit*.23);
        float reflected=(.07+bands*.38)*(.48+.52*lit);
        gl_FragColor=vec4(glass,reflected);
      }`
  });
  scene.add(new T.Mesh(geometry, material));
  let dirty=true, lost=false;
  renderer.domElement.addEventListener('webglcontextlost', e => {e.preventDefault(); lost=true;});
  renderer.domElement.addEventListener('webglcontextrestored', () => {lost=false; dirty=true;});
  const paint = ctx => {
    if(lost) return false;
    if(dirty){
      renderer.render(scene,camera);
      dirty=false;
    }
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(renderer.domElement,-38,-56);
    return true;
  };
  paint.dispose = () => {
    lost = true;
    geometry.dispose();
    material.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
  };
  return paint;
}
