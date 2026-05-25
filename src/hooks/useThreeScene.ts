import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { CONFIG } from '../config';
import type { ConfigState, MaterialKey } from '../types';

type PartMeshes = Record<string, THREE.Mesh[]>;

function applyPart(meshes: PartMeshes, key: string, hex: string, finishKey: MaterialKey) {
  const finish = CONFIG.materials[finishKey];
  (meshes[key] ?? []).forEach(mesh => {
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    mats.forEach(mat => {
      const m = mat as THREE.MeshStandardMaterial;
      if (!m?.color) return;
      m.color.set(hex);
      if ('metalness' in m) m.metalness = finish.metalness;
      if ('roughness' in m) m.roughness = finish.roughness;
      m.needsUpdate = true;
    });
  });
}

function applyAll(meshes: PartMeshes, config: ConfigState) {
  ['frame', 'armrest', 'footrest', 'other', 'caster'].forEach(k =>
    applyPart(meshes, k, config.frame, config.material),
  );
  ['seat', 'backrest'].forEach(k => applyPart(meshes, k, config.seat, 'matte'));
  applyPart(meshes, 'rim', config.rim, 'metallic');
  applyPart(meshes, 'wheel', '#1A1A1A', 'matte');
}

export function useThreeScene(
  canvasRef: React.RefObject<HTMLCanvasElement | null>,
  stageRef: React.RefObject<HTMLDivElement | null>,
  config: ConfigState,
) {
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [autoRotate, setAutoRotate] = useState(false);

  const controlsRef   = useRef<OrbitControls | null>(null);
  const rendererRef   = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef      = useRef<THREE.Scene | null>(null);
  const cameraRef     = useRef<THREE.PerspectiveCamera | null>(null);
  const partMeshesRef = useRef<PartMeshes>({});
  const sceneReadyRef = useRef(false);
  const configRef     = useRef(config);

  // Sync config ref and apply colours whenever config changes
  useEffect(() => {
    configRef.current = config;
    if (sceneReadyRef.current) {
      applyAll(partMeshesRef.current, config);
    }
  }, [config]);

  // One-time Three.js scene initialisation
  useEffect(() => {
    const canvas = canvasRef.current;
    const stage  = stageRef.current;
    if (!canvas || !stage) return;

    // ── Renderer (preserveDrawingBuffer enables canvas screenshots for PDF export)
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      preserveDrawingBuffer: true,
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    rendererRef.current = renderer;

    // ── Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(CONFIG.background);
    sceneRef.current = scene;
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

    // ── Camera & controls
    const camera = new THREE.PerspectiveCamera(40, 1, 0.05, 100);
    const controls = new OrbitControls(camera, canvas);
    controls.enableDamping = true;
    controls.maxPolarAngle = Math.PI * 0.5;
    controlsRef.current = controls;
    cameraRef.current = camera;

    // ── Lights
    const key = new THREE.DirectionalLight(0xffffff, 1.4);
    key.position.set(4, 6, 3);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.bias = -3e-4;
    key.shadow.normalBias = 0.02;
    key.shadow.camera.left = -4; key.shadow.camera.right = 4;
    key.shadow.camera.top  =  4; key.shadow.camera.bottom = -4;
    scene.add(key);

    const fill = new THREE.DirectionalLight(0x9ac0df, 0.45);
    fill.position.set(-4, 3, -3);
    scene.add(fill);

    const warm = new THREE.DirectionalLight(0xffe584, 0.30);
    warm.position.set(0, -1, 0);
    scene.add(warm);

    scene.add(new THREE.HemisphereLight(0xffffff, 0xe0d2bd, 0.4));

    // ── Ground & grid
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(20, 20),
      new THREE.ShadowMaterial({ opacity: 0.15 }),
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    const grid = new THREE.PolarGridHelper(8, 8, 16, 64, 0xccd6d8, 0xdde3e4);
    const gridMat = Array.isArray(grid.material) ? grid.material[0] : grid.material;
    gridMat.opacity = 0.25;
    gridMat.transparent = true;
    grid.position.y = 0.001;
    scene.add(grid);

    // ── Resize
    function resize() {
      if (!stage) return;
      const w = stage.clientWidth, h = stage.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    const ro = new ResizeObserver(resize);
    ro.observe(stage);
    resize();

    // ── Load model
    const loader = new GLTFLoader();
    loader.load(
      CONFIG.modelUrl,
      gltf => {
        const root = gltf.scene;

        root.traverse(o => {
          if (!(o as THREE.Mesh).isMesh) return;
          const mesh = o as THREE.Mesh;
          mesh.castShadow = true;
          mesh.receiveShadow = true;
          mesh.material = Array.isArray(mesh.material)
            ? mesh.material.map(m => m.clone())
            : mesh.material.clone();
        });

        // Normalise size & ground
        const box0 = new THREE.Box3().setFromObject(root);
        const size0 = box0.getSize(new THREE.Vector3());
        const s = 1.5 / Math.max(size0.x, size0.y, size0.z);
        root.scale.setScalar(s);

        const box1 = new THREE.Box3().setFromObject(root);
        const center = box1.getCenter(new THREE.Vector3());
        root.position.x -= center.x;
        root.position.z -= center.z;
        root.position.y -= box1.min.y;
        scene.add(root);

        // Bucket meshes by category keyword
        CONFIG.categories.forEach(c => { partMeshesRef.current[c.key] = []; });
        partMeshesRef.current['other'] = [];
        root.traverse(o => {
          if (!(o as THREE.Mesh).isMesh) return;
          const mesh = o as THREE.Mesh;
          const name = (o.name ?? '').toLowerCase();
          const cat = CONFIG.categories.find(c => c.patterns.some(p => name.includes(p)));
          (cat ? partMeshesRef.current[cat.key] : partMeshesRef.current['other']).push(mesh);
        });

        // Frame camera to model bbox
        const box2 = new THREE.Box3().setFromObject(root);
        const fc   = box2.getCenter(new THREE.Vector3());
        const fs   = box2.getSize(new THREE.Vector3());
        const r    = Math.max(fs.x, fs.y, fs.z) * 0.55;
        const dist = (r / Math.tan(THREE.MathUtils.degToRad(camera.fov) * 0.5)) * 1.4;
        camera.position.set(fc.x + dist * 0.55, fc.y + dist * 0.35, fc.z + dist * 0.75);
        controls.target.copy(fc);
        controls.minDistance = r * 1.0;
        controls.maxDistance = r * 6;
        controls.update();

        sceneReadyRef.current = true;
        applyAll(partMeshesRef.current, configRef.current);
        setLoading(false);
      },
      e => {
        const p = e.total ? Math.round((e.loaded / e.total) * 100) : 0;
        setProgress(p);
      },
      () => {
        setError('Model yüklenemedi. Lütfen sayfayı yenileyin.');
      },
    );

    renderer.setAnimationLoop(() => {
      controls.update();
      renderer.render(scene, camera);
    });

    return () => {
      renderer.setAnimationLoop(null);
      ro.disconnect();
      renderer.dispose();
      controlsRef.current = null;
      rendererRef.current = null;
      sceneRef.current = null;
      cameraRef.current = null;
      sceneReadyRef.current = false;
      partMeshesRef.current = {};
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleAutoRotate = () => {
    const ctrl = controlsRef.current;
    if (!ctrl) return;
    const next = !ctrl.autoRotate;
    ctrl.autoRotate = next;
    ctrl.autoRotateSpeed = 1.5;
    setAutoRotate(next);
  };

  /**
   * Capture the current 3D view as a PNG data URL.
   * Forces a render so the framebuffer is fresh before readback.
   */
  const capture = (): string | null => {
    const renderer = rendererRef.current;
    const scene    = sceneRef.current;
    const camera   = cameraRef.current;
    if (!renderer || !scene || !camera || !sceneReadyRef.current) return null;
    renderer.render(scene, camera);
    return renderer.domElement.toDataURL('image/png');
  };

  return { loading, progress, error, autoRotate, toggleAutoRotate, capture };
}
