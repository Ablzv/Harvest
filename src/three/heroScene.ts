import * as THREE from "three";

export type HeroTheme = "dark" | "light";

export type HeroHandle = {
  dispose: () => void;
  setTheme: (theme: HeroTheme) => void;
};

type HeroSceneOptions = {
  /** 0 — hero boshida, 1 — hero oxirida (scroll progress). */
  getProgress: () => number;
  /** Joriy rang rejimi. */
  getTheme: () => HeroTheme;
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

function glowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    gradient.addColorStop(0, "rgba(255,255,255,1)");
    gradient.addColorStop(0.28, "rgba(255,255,255,0.5)");
    gradient.addColorStop(0.6, "rgba(255,255,255,0.12)");
    gradient.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 128, 128);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function leafTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.clearRect(0, 0, 128, 128);
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(64, 6);
    ctx.bezierCurveTo(116, 30, 116, 96, 64, 122);
    ctx.bezierCurveTo(12, 96, 12, 30, 64, 6);
    ctx.closePath();
    ctx.fill();
    ctx.globalCompositeOperation = "destination-out";
    ctx.strokeStyle = "#000000";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(64, 18);
    ctx.lineTo(64, 110);
    ctx.stroke();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

const PRODUCE_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uPhase;
  varying vec3 vNormalView;
  varying vec3 vViewDir;
  varying float vWave;

  void main() {
    vec3 displaced = position;
    float wave = sin(position.y * 3.6 + uTime * 1.15 + uPhase) * 0.034
               + sin(position.x * 4.8 - uTime * 0.85 + uPhase * 1.7) * 0.024;
    displaced += normal * wave;

    vec4 mvPosition = modelViewMatrix * vec4(displaced, 1.0);
    vNormalView = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPosition.xyz);
    vWave = wave;
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const PRODUCE_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uRim;
  uniform float uBoost;
  varying vec3 vNormalView;
  varying vec3 vViewDir;
  varying float vWave;

  void main() {
    vec3 n = normalize(vNormalView);
    float diffuse = clamp(dot(n, normalize(vec3(0.45, 0.95, 0.7))), 0.0, 1.0);
    float rim = pow(1.0 - clamp(dot(n, normalize(vViewDir)), 0.0, 1.0), 2.5);

    vec3 color = uColor * (0.2 + 0.8 * diffuse);
    color += uRim * rim * 1.5;
    color += uRim * smoothstep(0.0, 0.045, abs(vWave)) * 0.4;
    color += uRim * uBoost * (0.35 + rim);

    gl_FragColor = vec4(color, 1.0);
  }
`;

const CORE_VERTEX = /* glsl */ `
  varying vec3 vNormalView;
  varying vec3 vViewDir;
  varying vec3 vLocal;

  void main() {
    vLocal = position;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vNormalView = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPosition.xyz);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const CORE_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uRim;
  uniform float uTime;
  varying vec3 vNormalView;
  varying vec3 vViewDir;
  varying vec3 vLocal;

  void main() {
    vec3 n = normalize(vNormalView);
    float rim = pow(1.0 - clamp(dot(n, normalize(vViewDir)), 0.0, 1.0), 2.2);
    float bands = 0.5 + 0.5 * sin(vLocal.y * 26.0 + uTime * 1.4);
    float grain = 0.5 + 0.5 * sin(vLocal.x * 42.0 - vLocal.z * 30.0 + uTime * 0.6);

    vec3 color = uColor * (0.55 + 0.45 * grain);
    color += uRim * rim * 1.9;
    color += uRim * bands * 0.12;

    gl_FragColor = vec4(color, 1.0);
  }
`;

export function createHeroScene(
  canvas: HTMLCanvasElement,
  options: HeroSceneOptions,
): HeroHandle {
  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.8));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 120);
  camera.position.set(0, 0.35, 9.6);
  const lookTarget = new THREE.Vector3(0, 0, 0);

  const world = new THREE.Group();
  scene.add(world);

  const outerRing = new THREE.Group();
  const innerRing = new THREE.Group();
  outerRing.rotation.x = 0.24;
  innerRing.rotation.x = -0.32;
  world.add(outerRing, innerRing);

  const disposables: { dispose: () => void }[] = [];
  const geometries = new Set<THREE.BufferGeometry>();
  const animatedMaterials: THREE.ShaderMaterial[] = [];

  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const glow = track(glowTexture());
  const dot = track(glowTexture());
  const leaf = track(leafTexture());

  /* ---------- yadro ---------- */
  const coreGeometry = track(new THREE.IcosahedronGeometry(1, 3));
  geometries.add(coreGeometry);

  const coreMaterial = track(
    new THREE.ShaderMaterial({
      vertexShader: CORE_VERTEX,
      fragmentShader: CORE_FRAGMENT,
      uniforms: {
        uColor: { value: new THREE.Color("#0E2A18") },
        uRim: { value: new THREE.Color("#C6F24E") },
        uTime: { value: 0 },
      },
    }),
  );
  animatedMaterials.push(coreMaterial);

  const core = new THREE.Mesh(coreGeometry, coreMaterial);
  world.add(core);

  const shellGeometry = track(
    new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(1.08, 1)),
  );
  geometries.add(shellGeometry);
  const shellMaterial = track(
    new THREE.LineBasicMaterial({
      color: new THREE.Color("#B8F04A"),
      transparent: true,
      opacity: 0.16,
    }),
  );
  const shell = new THREE.LineSegments(shellGeometry, shellMaterial);
  world.add(shell);

  const coreGlowMaterial = track(
    new THREE.SpriteMaterial({
      map: glow,
      color: new THREE.Color("#7CE04F"),
      transparent: true,
      opacity: 0.5,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  const coreGlow = new THREE.Sprite(coreGlowMaterial);
  coreGlow.scale.setScalar(7.4);
  coreGlow.position.z = -2.4;
  world.add(coreGlow);

  /* ---------- hosil donalari ---------- */
  const palette = [
    { body: "#C8452B", rim: "#FF9E6B" },
    { body: "#1F8F52", rim: "#B6F77A" },
    { body: "#B98219", rim: "#FFD277" },
    { body: "#2E7C4F", rim: "#9BE87A" },
    { body: "#7A2E1F", rim: "#FF8763" },
    { body: "#3D6B1F", rim: "#D2F26A" },
    { body: "#8E5B12", rim: "#FFC24B" },
  ];

  const produceGeometries = [
    track(new THREE.IcosahedronGeometry(1, 1)),
    track(new THREE.DodecahedronGeometry(1, 0)),
    track(new THREE.TorusGeometry(0.62, 0.3, 10, 22)),
    track(new THREE.CapsuleGeometry(0.46, 0.72, 4, 12)),
    track(new THREE.SphereGeometry(1, 18, 12)),
    track(new THREE.BoxGeometry(1.15, 1.15, 1.15)),
  ];
  produceGeometries.forEach((geometry) => geometries.add(geometry));

  type OrbitItem = {
    mesh: THREE.Mesh;
    sprite: THREE.Sprite;
    material: THREE.ShaderMaterial;
    baseScale: number;
    baseY: number;
    speed: number;
    phase: number;
    spinX: number;
    spinY: number;
    hover: number;
  };

  const items: OrbitItem[] = [];

  const glowMaterial = track(
    new THREE.SpriteMaterial({
      map: glow,
      color: new THREE.Color("#A9F26A"),
      transparent: true,
      opacity: 0.34,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );

  const buildRing = (
    group: THREE.Group,
    count: number,
    radius: number,
    scaleBase: number,
    variant: number,
  ) => {
    for (let index = 0; index < count; index += 1) {
      const angle = (index / count) * Math.PI * 2 + variant * 0.85;
      const geometry =
        produceGeometries[(index + variant * 3) % produceGeometries.length];
      const color = palette[(index + variant) % palette.length];
      const material = track(
        new THREE.ShaderMaterial({
          vertexShader: PRODUCE_VERTEX,
          fragmentShader: PRODUCE_FRAGMENT,
          uniforms: {
            uColor: { value: new THREE.Color(color.body) },
            uRim: { value: new THREE.Color(color.rim) },
            uTime: { value: 0 },
            uPhase: { value: variant * 1.7 + index },
            uBoost: { value: 0 },
          },
        }),
      );
      animatedMaterials.push(material);

      const mesh = new THREE.Mesh(geometry, material);
      const size = scaleBase * (0.72 + ((index * 37) % 10) / 18);
      mesh.scale.setScalar(size);
      mesh.position.set(
        Math.cos(angle) * radius,
        (((index * 53) % 11) - 5) / 9,
        Math.sin(angle) * radius,
      );
      mesh.rotation.set(index * 0.7, index * 0.4, index * 0.2);
      group.add(mesh);

      const sprite = new THREE.Sprite(glowMaterial);
      sprite.position.copy(mesh.position);
      sprite.scale.setScalar(size * 3.4);
      group.add(sprite);

      items.push({
        mesh,
        sprite,
        material,
        baseScale: size,
        baseY: mesh.position.y,
        speed: 0.5 + ((index * 29) % 9) / 10,
        phase: index * 0.9 + variant * 0.85,
        spinX: 0.12 + ((index * 13) % 7) / 40,
        spinY: 0.16 + ((index * 17) % 5) / 30,
        hover: 0,
      });
    }
  };

  buildRing(outerRing, 11, 3.2, 0.2, 0);
  buildRing(innerRing, 7, 2.05, 0.13, 1);

  /* ---------- chang ---------- */
  const dustCount = 1100;
  const dustPositions = new Float32Array(dustCount * 3);
  const dustSpeed = new Float32Array(dustCount);

  for (let i = 0; i < dustCount; i += 1) {
    dustPositions[i * 3] = (Math.random() - 0.5) * 20;
    dustPositions[i * 3 + 1] = (Math.random() - 0.5) * 14;
    dustPositions[i * 3 + 2] = (Math.random() - 0.5) * 12 - 1.5;
    dustSpeed[i] = 0.12 + Math.random() * 0.28;
  }

  const dustGeometry = track(new THREE.BufferGeometry());
  geometries.add(dustGeometry);
  dustGeometry.setAttribute(
    "position",
    new THREE.BufferAttribute(dustPositions, 3),
  );

  const dustMaterial = track(
    new THREE.PointsMaterial({
      map: dot,
      size: 0.075,
      color: new THREE.Color("#CFEFA6"),
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    }),
  );
  const dust = new THREE.Points(dustGeometry, dustMaterial);
  world.add(dust);

  /* ---------- barglar ---------- */
  const leafGeometry = track(new THREE.PlaneGeometry(0.52, 0.52));
  geometries.add(leafGeometry);

  const leafMaterials = [
    track(
      new THREE.MeshBasicMaterial({
        map: leaf,
        alphaMap: leaf,
        transparent: true,
        color: "#A7E06A",
        depthWrite: false,
        side: THREE.DoubleSide,
        opacity: 0.85,
      }),
    ),
    track(
      new THREE.MeshBasicMaterial({
        map: leaf,
        alphaMap: leaf,
        transparent: true,
        color: "#4FAE6B",
        depthWrite: false,
        side: THREE.DoubleSide,
        opacity: 0.6,
      }),
    ),
    track(
      new THREE.MeshBasicMaterial({
        map: leaf,
        alphaMap: leaf,
        transparent: true,
        color: "#D8F59A",
        depthWrite: false,
        side: THREE.DoubleSide,
        opacity: 0.45,
      }),
    ),
  ];

  type LeafItem = {
    mesh: THREE.Mesh;
    speed: number;
    tumble: number;
    phase: number;
  };

  const leaves: LeafItem[] = [];

  for (let i = 0; i < 22; i += 1) {
    const mesh = new THREE.Mesh(
      leafGeometry,
      leafMaterials[i % leafMaterials.length],
    );
    mesh.position.set(
      (Math.random() - 0.5) * 13,
      (Math.random() - 0.5) * 9,
      (Math.random() - 0.5) * 7 - 1,
    );
    mesh.rotation.set(
      Math.random() * Math.PI,
      Math.random() * Math.PI,
      Math.random() * Math.PI,
    );
    mesh.scale.setScalar(0.7 + Math.random() * 1.1);
    world.add(mesh);
    leaves.push({
      mesh,
      speed: 0.18 + Math.random() * 0.32,
      tumble: 0.15 + Math.random() * 0.4,
      phase: Math.random() * Math.PI * 2,
    });
  }

  /* ---------- portlash zarralari ---------- */
  const BURST_COUNT = 260;
  const burstPositions = new Float32Array(BURST_COUNT * 3);
  const burstColors = new Float32Array(BURST_COUNT * 3);

  for (let i = 0; i < BURST_COUNT; i += 1) {
    burstPositions[i * 3 + 1] = -1000;
  }

  const burstGeometry = track(new THREE.BufferGeometry());
  geometries.add(burstGeometry);
  burstGeometry.setAttribute(
    "position",
    new THREE.BufferAttribute(burstPositions, 3),
  );
  burstGeometry.setAttribute(
    "color",
    new THREE.BufferAttribute(burstColors, 3),
  );

  const burstMaterial = track(
    new THREE.PointsMaterial({
      map: dot,
      size: 0.08,
      transparent: true,
      vertexColors: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    }),
  );
  const burst = new THREE.Points(burstGeometry, burstMaterial);
  world.add(burst);

  const burstVelocity = Array.from(
    { length: BURST_COUNT },
    () => new THREE.Vector3(),
  );
  const burstLife = new Float32Array(BURST_COUNT);
  const burstMaxLife = new Float32Array(BURST_COUNT);
  const burstBase = new Float32Array(BURST_COUNT * 3);
  const burstPalette = [
    new THREE.Color("#C6F24E"),
    new THREE.Color("#8BE06A"),
    new THREE.Color("#FFC24B"),
    new THREE.Color("#FF8E6A"),
  ];
  let burstCursor = 0;

  const ripples = Array.from({ length: 4 }, () => {
    const material = track(
      new THREE.SpriteMaterial({
        map: glow,
        color: new THREE.Color("#B9F26A"),
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    const sprite = new THREE.Sprite(material);
    sprite.scale.setScalar(0.1);
    sprite.position.set(0, -1000, 0);
    world.add(sprite);
    return { sprite, material, life: 0 };
  });
  let rippleCursor = 0;
  let pulse = 0;

  /* ---------- o'lcham ---------- */
  const setSize = () => {
    const width = canvas.clientWidth || 1;
    const height = canvas.clientHeight || 1;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.fov = width < 720 ? 58 : 42;
    camera.updateProjectionMatrix();
  };
  setSize();

  const resizeObserver = new ResizeObserver(setSize);
  resizeObserver.observe(canvas);

  /* ---------- kursor ---------- */
  const pointer = { x: 0, y: 0 };
  const smoothPointer = { x: 0, y: 0 };
  const pointerPoint = new THREE.Vector3();
  const pointerDirection = new THREE.Vector3();
  const pointerWorld = new THREE.Vector3();
  const projected = new THREE.Vector3();
  const worldPosition = new THREE.Vector3();

  const onPointerMove = (event: PointerEvent) => {
    pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
    pointer.y = (event.clientY / window.innerHeight) * 2 - 1;
  };
  window.addEventListener("pointermove", onPointerMove, { passive: true });

  const pointerToWorld = (target: THREE.Vector3) => {
    pointerPoint.set(pointer.x, -pointer.y, 0.2).unproject(camera);
    pointerDirection
      .copy(pointerPoint)
      .sub(camera.position)
      .normalize();
    target.copy(camera.position).addScaledVector(pointerDirection, 4.6);
    return target;
  };

  const spawnBurst = (point: THREE.Vector3) => {
    for (let n = 0; n < 54; n += 1) {
      const index = burstCursor;
      burstCursor = (burstCursor + 1) % BURST_COUNT;

      burstPositions[index * 3] = point.x + (Math.random() - 0.5) * 0.14;
      burstPositions[index * 3 + 1] = point.y + (Math.random() - 0.5) * 0.14;
      burstPositions[index * 3 + 2] = point.z + (Math.random() - 0.5) * 0.14;

      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const speed = 0.9 + Math.random() * 2.6;
      burstVelocity[index].set(
        Math.sin(phi) * Math.cos(theta) * speed,
        Math.cos(phi) * speed * 0.8 + 0.45,
        Math.sin(phi) * Math.sin(theta) * speed,
      );

      const maxLife = 0.75 + Math.random() * 0.7;
      burstLife[index] = maxLife;
      burstMaxLife[index] = maxLife;

      const color = burstPalette[Math.floor(Math.random() * burstPalette.length)];
      burstBase[index * 3] = color.r;
      burstBase[index * 3 + 1] = color.g;
      burstBase[index * 3 + 2] = color.b;
      burstColors[index * 3] = color.r;
      burstColors[index * 3 + 1] = color.g;
      burstColors[index * 3 + 2] = color.b;
    }

    const ripple = ripples[rippleCursor];
    rippleCursor = (rippleCursor + 1) % ripples.length;
    ripple.sprite.position.copy(point);
    ripple.life = 1;
    ripple.material.opacity = 0.5;
  };

  const onPointerDown = (event: PointerEvent) => {
    const target = event.target;
    if (target instanceof Element && target.closest("a, button, [role='button']")) {
      return;
    }
    if (!inView || options.getProgress() > 0.92) return;

    pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
    pointer.y = (event.clientY / window.innerHeight) * 2 - 1;

    pointerToWorld(pointerWorld);
    spawnBurst(pointerWorld);
    pulse = 1;
  };
  window.addEventListener("pointerdown", onPointerDown, { passive: true });

  /* ---------- ko'rinish ---------- */
  let inView = true;
  const visibilityObserver = new IntersectionObserver(
    (entries) => {
      inView = entries.some((entry) => entry.isIntersecting);
    },
    { threshold: 0 },
  );
  visibilityObserver.observe(canvas);

  /* ---------- mavzu ---------- */
  const applyTheme = (theme: HeroTheme) => {
    const light = theme === "light";

    coreMaterial.uniforms.uColor.value.set(light ? "#1B3F23" : "#0E2A18");
    coreMaterial.uniforms.uRim.value.set(light ? "#5E8A14" : "#C6F24E");

    coreGlowMaterial.color.set(light ? "#8EA66A" : "#7CE04F");
    coreGlowMaterial.opacity = light ? 0.2 : 0.5;

    glowMaterial.color.set(light ? "#9DB476" : "#A9F26A");
    glowMaterial.opacity = light ? 0.16 : 0.34;

    dustMaterial.color.set(light ? "#6E7F58" : "#CFEFA6");
    dustMaterial.opacity = light ? 0.42 : 0.72;

    shellMaterial.color.set(light ? "#6F8A2A" : "#B8F04A");
    shellMaterial.opacity = light ? 0.22 : 0.16;
  };
  applyTheme(options.getTheme());

  /* ---------- animatsiya ---------- */
  const clock = new THREE.Clock();
  let frame = 0;
  let disposed = false;
  let lastProgress = 0;
  let scrollEnergy = 0;

  const render = () => {
    if (disposed) return;
    frame = requestAnimationFrame(render);

    const delta = Math.min(clock.getDelta(), 0.05);
    const time = clock.elapsedTime;

    if (!inView) return;

    const progress = reducedMotion
      ? 0
      : Math.min(1, Math.max(0, options.getProgress()));
    const eased = easeOut(progress);

    const drift = Math.abs(progress - lastProgress);
    lastProgress = progress;
    scrollEnergy = Math.min(1.4, scrollEnergy + drift * 26);
    scrollEnergy = Math.max(0, scrollEnergy - delta * 1.8);
    pulse = Math.max(0, pulse - delta * 2.2);

    smoothPointer.x = lerp(smoothPointer.x, pointer.x, 0.045);
    smoothPointer.y = lerp(smoothPointer.y, pointer.y, 0.045);

    camera.position.z = lerp(9.6, 5.4, eased);
    camera.position.x = smoothPointer.x * 0.55 * (1 - eased * 0.45);
    camera.position.y =
      lerp(0.35, 1.5, eased) + smoothPointer.y * -0.28 * (1 - eased * 0.35);
    lookTarget.set(0, lerp(0, 0.55, eased) + smoothPointer.y * -0.12, 0);
    camera.lookAt(lookTarget);

    if (!reducedMotion) {
      world.rotation.y = time * 0.05 + progress * 0.5 + smoothPointer.x * 0.05;
      world.rotation.x = smoothPointer.y * 0.06;
      world.position.z = -progress * 1.6;

      core.rotation.y += delta * 0.16;
      core.rotation.x = Math.sin(time * 0.32) * 0.14;
      core.scale.setScalar(
        1 + progress * 0.16 + Math.sin(time * 0.7) * 0.012 + pulse * 0.09,
      );

      shell.rotation.y -= delta * 0.22;
      shell.rotation.z += delta * 0.05;

      coreGlow.scale.setScalar(
        7.4 + Math.sin(time * 0.8) * 0.5 + scrollEnergy * 1.6 + pulse * 2.4,
      );

      outerRing.rotation.y += delta * (0.1 + scrollEnergy * 0.55);
      innerRing.rotation.y -= delta * (0.16 + scrollEnergy * 0.4);

      const pointerNdcX = pointer.x;
      const pointerNdcY = -pointer.y;

      for (const item of items) {
        item.mesh.rotation.x += delta * item.spinX;
        item.mesh.rotation.y += delta * item.spinY;
        item.mesh.position.y =
          item.baseY + Math.sin(time * item.speed + item.phase) * 0.12;

        item.mesh.getWorldPosition(worldPosition);
        projected.copy(worldPosition).project(camera);
        const dx = projected.x - pointerNdcX;
        const dy = projected.y - pointerNdcY;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const target = distance < 0.34 ? Math.pow(1 - distance / 0.34, 2) : 0;

        item.hover += (target - item.hover) * Math.min(1, delta * 6);
        item.mesh.scale.setScalar(item.baseScale * (1 + item.hover * 0.42));
        item.sprite.position.copy(item.mesh.position);
        item.sprite.scale.setScalar(
          item.baseScale * 3.4 * (1 + item.hover * 1.5),
        );
        item.material.uniforms.uBoost.value =
          item.hover * 1.5 + scrollEnergy * 0.75;
      }

      const dustAttribute = dustGeometry.getAttribute(
        "position",
      ) as THREE.BufferAttribute;
      const array = dustAttribute.array as Float32Array;
      for (let i = 0; i < dustCount; i += 1) {
        array[i * 3 + 1] += dustSpeed[i] * delta;
        array[i * 3] += Math.sin(time * 0.4 + i) * delta * 0.06;
        if (array[i * 3 + 1] > 7) {
          array[i * 3 + 1] = -7;
        }
      }
      dustAttribute.needsUpdate = true;

      for (const item of leaves) {
        item.mesh.position.y += item.speed * delta * 0.6;
        item.mesh.position.x += Math.sin(time * 0.35 + item.phase) * delta * 0.16;
        item.mesh.rotation.x += delta * item.tumble * 0.5;
        item.mesh.rotation.z += delta * item.tumble * 0.3;
        if (item.mesh.position.y > 5) {
          item.mesh.position.y = -5;
        }
      }
    }

    for (let i = 0; i < BURST_COUNT; i += 1) {
      if (burstLife[i] <= 0) continue;

      burstLife[i] -= delta;

      if (burstLife[i] <= 0) {
        burstLife[i] = 0;
        burstPositions[i * 3 + 1] = -1000;
        burstColors[i * 3] = 0;
        burstColors[i * 3 + 1] = 0;
        burstColors[i * 3 + 2] = 0;
        continue;
      }

      burstVelocity[i].y -= delta * 1.2;
      burstVelocity[i].multiplyScalar(0.985);
      burstPositions[i * 3] += burstVelocity[i].x * delta;
      burstPositions[i * 3 + 1] += burstVelocity[i].y * delta;
      burstPositions[i * 3 + 2] += burstVelocity[i].z * delta;

      const fade = burstLife[i] / burstMaxLife[i];
      burstColors[i * 3] = burstBase[i * 3] * fade;
      burstColors[i * 3 + 1] = burstBase[i * 3 + 1] * fade;
      burstColors[i * 3 + 2] = burstBase[i * 3 + 2] * fade;
    }

    (burstGeometry.getAttribute("position") as THREE.BufferAttribute).needsUpdate =
      true;
    (burstGeometry.getAttribute("color") as THREE.BufferAttribute).needsUpdate =
      true;

    for (const ripple of ripples) {
      if (ripple.life <= 0) continue;

      ripple.life -= delta * 1.35;

      if (ripple.life <= 0) {
        ripple.life = 0;
        ripple.material.opacity = 0;
        ripple.sprite.position.set(0, -1000, 0);
        continue;
      }

      const grow = 1 - ripple.life;
      ripple.sprite.scale.setScalar(0.5 + grow * 3.4);
      ripple.material.opacity = ripple.life * 0.5;
    }

    for (const material of animatedMaterials) {
      material.uniforms.uTime.value = time;
    }

    renderer.render(scene, camera);
  };

  render();

  return {
    setTheme: applyTheme,
    dispose: () => {
      disposed = true;
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      for (const item of disposables) item.dispose();
      geometries.forEach((geometry) => geometry.dispose());
      scene.clear();
      renderer.dispose();
    },
  };
}
