// Видео-занавес: в одном MP4 сверху цвет, снизу маска прозрачности.
// WebGL склеивает их в картинку с альфой и подсвечивает «рампой» (glow).
// Если WebGL недоступен, вернёт null, и прелоудер покажет CSS-шторы.

const VS = `attribute vec2 p;varying vec2 uv;void main(){uv=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}`;
const FS = `precision mediump float;
varying vec2 uv;uniform sampler2D t;uniform vec2 sc;uniform float glow;uniform float asp;
void main(){
  vec2 q=(uv-.5)*sc+.5;
  float y=clamp(q.y,.001,.999)*.5;
  vec3 c=texture2D(t,vec2(q.x,y)).rgb;
  float a=smoothstep(.04,.96,texture2D(t,vec2(q.x,y+.5)).r);
  vec2 d=(uv-vec2(.5,.42))*vec2(asp,1.);
  float r=length(d);
  float light=mix(.16,1.,glow)*(1.-.38*smoothstep(.25,1.2,r))+glow*.22*exp(-r*r*5.);
  gl_FragColor=vec4(c*light*a,a);
}`;

export type CurtainGL = { draw: (glow: number) => void; resize: () => void; dispose: () => void };

export function createCurtainGL(cv: HTMLCanvasElement, video: HTMLVideoElement): CurtainGL | null {
  let gl: WebGLRenderingContext | null = null;
  try {
    gl = cv.getContext("webgl", { premultipliedAlpha: true, alpha: true, antialias: false }) as WebGLRenderingContext | null;
  } catch {
    gl = null;
  }
  if (!gl) return null;
  const g = gl;
  const sh = (type: number, src: string) => {
    const s = g.createShader(type)!;
    g.shaderSource(s, src);
    g.compileShader(s);
    return g.getShaderParameter(s, g.COMPILE_STATUS) ? s : null;
  };
  const vs = sh(g.VERTEX_SHADER, VS), fs = sh(g.FRAGMENT_SHADER, FS);
  if (!vs || !fs) return null;
  const pr = g.createProgram()!;
  g.attachShader(pr, vs);
  g.attachShader(pr, fs);
  g.linkProgram(pr);
  if (!g.getProgramParameter(pr, g.LINK_STATUS)) return null;
  g.useProgram(pr);
  const buf = g.createBuffer();
  g.bindBuffer(g.ARRAY_BUFFER, buf);
  g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW);
  const loc = g.getAttribLocation(pr, "p");
  g.enableVertexAttribArray(loc);
  g.vertexAttribPointer(loc, 2, g.FLOAT, false, 0, 0);
  const tex = g.createTexture();
  g.bindTexture(g.TEXTURE_2D, tex);
  g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR);
  g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR);
  g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE);
  g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
  const uSc = g.getUniformLocation(pr, "sc"), uGlow = g.getUniformLocation(pr, "glow"), uAsp = g.getUniformLocation(pr, "asp");

  let lastT = -1;
  let n = 0;
  const resize = () => {
    const dpr = Math.min(1.5, window.devicePixelRatio || 1);
    const W = innerWidth, H = innerHeight;
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    g.viewport(0, 0, cv.width, cv.height);
    // показываем кадр целиком, без приближения: по ширине и высоте ровно по экрану
    const sy = H / 1080;
    const sx = W / 1920;
    g.uniform2f(uSc, W / (1920 * sx), H / (1080 * sy));
    g.uniform1f(uAsp, W / H);
  };
  resize();

  return {
    resize,
    draw(glow) {
      if (video.readyState < 2) return;
      // на паузе кадр мог ещё не декодироваться: обновляем текстуру время от времени
      n++;
      if (video.currentTime !== lastT || lastT < 0 || (video.paused && n % 12 === 0)) {
        lastT = video.currentTime;
        g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, video);
      }
      g.uniform1f(uGlow, glow);
      g.clearColor(0, 0, 0, 0);
      g.clear(g.COLOR_BUFFER_BIT);
      g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
    },
    dispose() {
      g.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
