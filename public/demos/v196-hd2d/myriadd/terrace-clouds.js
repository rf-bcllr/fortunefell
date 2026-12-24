(() => {
  'use strict';

  // One transparent pass at screen density, so the crests are smooth. Created only when the terraces are visible.
  const height = 132, density = 4;
  const fragment = `
    precision highp float;
    uniform vec2 origin;
    uniform vec2 size;
    uniform float time;

    float hash(float n) {
      return fract(sin(n * 131.37 + 0.31) * 43758.5453);
    }

    // Height field of intersecting domes, with a discrete light and shadow palette.
    float dome(float x, float center, float radius, float up, float bottom) {
      float d = (x - center) / radius;
      return abs(d) < 1.0 ? bottom - up * sqrt(1.0 - d*d) : 1000.0;
    }

    vec3 crest(float x, float col, float band, float spread, float seed, float depth) {
      float unit = hash(col + seed);
      float height = 10.0 + 10.0*unit + depth*6.0;
      float center = spread*(.37 + .21*unit);
      float bottom = band + 3.0*sin(time*.53+col*.81+seed) + (hash(col*2.7+seed)-.5)*13.0;
      float profile = min(
        dome(x,center,spread*.37,height,bottom),
        min(dome(x,center - spread*.29,spread*.24,height*.62,bottom+4.0),
            dome(x,center + spread*.33,spread*.29,height*.70,bottom+3.0))
      );
      return vec3(profile, (x-center)/spread, height);
    }

    vec3 layer(vec3 old, vec2 p, float band, float spread, float seed, float speed, float depth) {
      float lateral = p.x + time*speed + seed*13.0;
      float col = floor(lateral/spread);
      float x = mod(lateral, spread);
      vec3 roll = crest(x,col,band,spread,seed,depth);
      if (x < spread*.26) {
        vec3 prev = crest(x+spread,col-1.0,band,spread,seed,depth);
        if (prev.x < roll.x) roll = prev;
      } else if (x > spread*.74) {
        vec3 next = crest(x-spread,col+1.0,band,spread,seed,depth);
        if (next.x < roll.x) roll = next;
      }
      float profile = min(roll.x,band - 2.0 + 2.0*sin(lateral*.09));
      float height = roll.z;
      float h = p.y - profile;
      vec3 lilac = mix(vec3(.55,.50,.67),vec3(.67,.58,.72),depth);
      vec3 body = mix(vec3(.78,.74,.84),vec3(.94,.80,.74),depth);
      vec3 lit = mix(vec3(.95,.91,.87),vec3(1.0,.96,.85),depth);
      vec3 shade = mix(vec3(.69,.66,.80),vec3(.78,.66,.76),depth);
      if (h >= 0.0) {
        float curve = roll.y;
        float lightEdge = 2.0 + 5.0*max(0.0,.45-curve);
        if (h < lightEdge) return lit;
        if (h < height*(.78+.62*sin((curve+.6)*2.15))) return mix(body,lit,.23);
        if (h < height*1.25) return shade;
        return lilac;
      }

      // The branch begins inside its own boll. Only the portion above the rim is drawn.
      float unit = hash(col+seed);
      if (depth > .35 && unit > .43) {
        float center = spread*(.37 + .21*unit);
        float root = crest(center,col,band,spread,seed,depth).x;
        float v = root - p.y;
        float stem = center + v*(.22 + .13*sin(time*1.6+col*.72));
        if (v>0.0 && v<10.0) {
          float a = x-stem;
          vec2 left = vec2((a+2.9 + .48*(v-6.0))/3.6,(v-6.3)/1.9);
          vec2 right = vec2((a-2.6 - .55*(v-4.0))/3.4,(v-4.0)/1.8);
          if (dot(left,left)<1.0 || dot(right,right)<1.0) {
            return v>5.0 ? vec3(.56,.60,.31) : vec3(.38,.45,.29);
          }
          if (abs(a)<.70 && v<7.5) return vec3(.36,.42,.26);
        }
      }
      return old;
    }

    vec4 cloud(vec2 p) {
      // One low elevation in world space, independent of camera and platform heights.
      float curve = 406.0 + 6.0*sin(p.x*.008) + 10.0*(1.0-smoothstep(125.0,225.0,p.x));
      vec3 c = vec3(-1.0);
      float distance = p.y - curve;
      if (distance > -37.0 && distance < 27.0) c = layer(c,p,curve,52.0,13.0,5.0,.13);
      if (distance > -23.0 && distance < 47.0) c = layer(c,p,curve+16.0,66.0,27.0,8.0,.48);
      if (distance > -5.0 && distance < 72.0) c = layer(c,p,curve+36.0,86.0,42.0,11.0,.77);
      if (distance > 17.0) c = layer(c,p,curve+61.0,106.0,76.0,14.0,1.0);
      return c.r < 0.0 ? vec4(0.0) : vec4(c,1.0);
    }

    void main() {
      vec2 p = vec2(gl_FragCoord.x, size.y-gl_FragCoord.y);
      gl_FragColor = (cloud((p+vec2(-.13,-.38))/4.0+origin) + cloud((p+vec2(.38,-.13))/4.0+origin)
        + cloud((p+vec2(.13,.38))/4.0+origin) + cloud((p+vec2(-.38,.13))/4.0+origin)) * .25;
    }
  `;

  function makePass(width) {
    const canvas = typeof OffscreenCanvas === 'function' ? new OffscreenCanvas(width*density, height*density) : document.createElement('canvas');
    const canTransfer = typeof canvas.transferToImageBitmap === 'function';
    canvas.width = width*density;
    canvas.height = height*density;
    const gl = canvas.getContext('webgl', {
      alpha: true, antialias: false, depth: false, stencil: false, premultipliedAlpha: true, preserveDrawingBuffer: !canTransfer,
    });
    if (!gl) return null;
    const program = gl.createProgram();
    function attach(type, source) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    attach(gl.VERTEX_SHADER, 'attribute vec2 vertex; void main() { gl_Position=vec4(vertex,0.,1.); }');
    attach(gl.FRAGMENT_SHADER, fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.warn('Cloud Terraces shader:', gl.getProgramInfoLog(program));
      return null;
    }
    gl.useProgram(program);

    const triangle = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, triangle);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,3,-1,-1,3]), gl.STATIC_DRAW);
    const vertex = gl.getAttribLocation(program, 'vertex');
    gl.enableVertexAttribArray(vertex);
    gl.vertexAttribPointer(vertex, 2, gl.FLOAT, false, 0, 0);
    gl.viewport(0, 0, width*density, height*density);
    gl.uniform2f(gl.getUniformLocation(program, 'size'), width*density, height*density);
    const origin = gl.getUniformLocation(program, 'origin'), time = gl.getUniformLocation(program, 'time');

    let lastX, lastY, lastTick, bitmap;
    return {
      lost: () => gl.isContextLost(),
      draw(ctx, x, y, dstY, tick) {
        if (x !== lastX || y !== lastY || tick !== lastTick) {
          gl.uniform2f(origin, x, y);
          gl.uniform1f(time, tick/60);
          gl.drawArrays(gl.TRIANGLES, 0, 3);
          if (canTransfer) {
            bitmap?.close();
            bitmap = canvas.transferToImageBitmap();
          }
          lastX = x;
          lastY = y;
          lastTick = tick;
        }
        ctx.drawImage(bitmap || canvas, 0, dstY, width, height);
      },
    };
  }

  let pass;
  window.FFTerraceClouds = (back, camera, width, viewHeight, tick, ctx = back) => {
    const x = Math.round(camera.x), y = Math.round(camera.y);
    // Keep ample space above the brightest crest for the wind and the attached leaves.
    const worldTop = Math.max(y + viewHeight - height, 355);
    const screenTop = worldTop - y;
    if (screenTop >= viewHeight) return;
    if (pass === undefined) pass = makePass(width);
    if (!pass || pass.lost()) {
      const bank=window.__ff?.Art?.get('terrace181');
      if(bank)ctx.drawImage(bank,-x-Math.round(15*(1-Math.cos(tick*.005))),355-y);
      return;
    }
    pass.draw(ctx, x, worldTop, screenTop, tick);
  };
})();
