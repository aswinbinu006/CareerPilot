import React, { useEffect, useRef, useState } from 'react';

const VERT_SRC = `
attribute vec2 a_position;
void main() {
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

// Calm, organic topographic deep-emerald shader (no neon, no gimmicky blobs).
const FRAG_SRC = `
precision mediump float;
uniform vec2 u_resolution;
uniform float u_time;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float value = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 4; i++) {
    value += amp * noise(p);
    p *= 2.02;
    amp *= 0.5;
  }
  return value;
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution.xy;
  vec2 p = (uv - 0.5) * vec2(u_resolution.x / max(u_resolution.y, 1.0), 1.0);

  float t = u_time * 0.14;
  float n = fbm(p * 2.1 + vec2(t * 0.7, -t * 0.45));
  float n2 = fbm(p * 3.4 - vec2(t * 0.4, t * 0.55) + n * 0.8);

  // Subtle topographic contour lines
  float contour = abs(fract(n2 * 6.5) - 0.5);
  float line = smoothstep(0.055, 0.012, contour);

  vec3 base = vec3(0.023, 0.172, 0.137);     // #062C23
  vec3 deep = vec3(0.012, 0.105, 0.082);     // darker emerald
  vec3 emerald = vec3(0.020, 0.588, 0.412);  // #059669
  vec3 mint = vec3(0.204, 0.827, 0.600);     // #34D399

  vec3 col = mix(deep, base, smoothstep(0.15, 0.85, n));
  col += emerald * n2 * 0.16;
  col += mint * line * 0.10;

  // Soft edge vignette so foreground text remains ultra-legible
  float vig = smoothstep(1.25, 0.25, length(p * vec2(0.85, 1.0)));
  col = mix(deep, col, mix(0.55, 1.0, vig));

  gl_FragColor = vec4(col, 1.0);
}
`;

/**
 * Lightweight WebGL GLSL topographic emerald shader background.
 * - Zero external 3D dependencies
 * - Capped DPR (<= 1.5) for crisp low-power rendering
 * - Pauses automatically when offscreen (IntersectionObserver)
 * - Falls back gracefully on mobile, reduced-motion, or devices without WebGL
 */
export default function EmeraldShaderCanvas({ className = '' }) {
  const canvasRef = useRef(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isSmall = window.matchMedia('(max-width: 767px)').matches;
    if (reduced || isSmall) {
      setFallback(true);
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;

    let gl;
    try {
      gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' })
        || canvas.getContext('experimental-webgl');
    } catch {
      gl = null;
    }

    if (!gl) {
      setFallback(true);
      return;
    }

    const compile = (type, src) => {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, src);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const vert = compile(gl.VERTEX_SHADER, VERT_SRC);
    const frag = compile(gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vert || !frag) {
      setFallback(true);
      return;
    }

    const program = gl.createProgram();
    gl.attachShader(program, vert);
    gl.attachShader(program, frag);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      setFallback(true);
      return;
    }
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(program, 'a_position');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const resLoc = gl.getUniformLocation(program, 'u_resolution');
    const timeLoc = gl.getUniformLocation(program, 'u_time');

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(1, Math.floor(canvas.clientWidth * dpr));
      const h = Math.max(1, Math.floor(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
    };

    resize();
    window.addEventListener('resize', resize);

    let rafId = 0;
    let visible = true;
    const start = performance.now();

    const observer = new IntersectionObserver(
      (entries) => {
        visible = entries.some((entry) => entry.isIntersecting);
      },
      { threshold: 0.05 }
    );
    observer.observe(canvas);

    const render = (now) => {
      rafId = requestAnimationFrame(render);
      if (!visible) return;
      gl.uniform2f(resLoc, canvas.width, canvas.height);
      gl.uniform1f(timeLoc, (now - start) / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };
    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('resize', resize);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vert);
      gl.deleteShader(frag);
    };
  }, []);

  if (fallback) {
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 bg-[#062C23] grid-texture-dark ${className}`}
      />
    );
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 w-full h-full opacity-95 ${className}`}
    />
  );
}
