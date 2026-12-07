import { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

export default function EvidenceScene({ onError }) {
  const host = useRef(null);

  useEffect(() => {
    const mount = host.current;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      onError();
      return;
    }

    const canvas = renderer.domElement;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.07;
    mount.append(canvas);
    const scene = new THREE.Scene();
    const room = new RoomEnvironment();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const environment = pmrem.fromScene(room, 0.045);
    room.dispose();
    pmrem.dispose();
    scene.environment = environment.texture;
    scene.environmentIntensity = 1.15;
    const camera = new THREE.OrthographicCamera(-3, 3, 2, -2, 0.1, 35);
    camera.position.set(0, 3.7, 5.4);
    camera.lookAt(0, 0, 0);
    const subject = new THREE.Group();
    scene.add(subject, new THREE.HemisphereLight(0xc9f4cd, 0x25312a, 0.8));
    const key = new THREE.DirectionalLight(0xf0ffce, 2.4);
    key.position.set(4, 5, 3);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xb6db66, 2);
    rim.position.set(-4, 1, -2);
    scene.add(rim);

    let model;
    let disposed = false;
    let frame = 0;
    let visible = false;
    let started = 0;
    let slides = [];
    const pointer = [0, 0];

    const release = (node) => {
      const materials = new Set();
      node.traverse((part) => {
        if (!part.isMesh) return;
        part.geometry.dispose();
        for (const material of [part.material].flat()) materials.add(material);
      });
      materials.forEach((material) => material.dispose());
    };

    function draw(time) {
      frame = 0;
      if (!model || !visible || document.hidden) return;
      const reduced = motion.matches;
      const elapsed = reduced ? 1 : Math.min(1, (time - started) / 1050);
      const eased = 1 - (1 - elapsed) ** 3;
      for (const [slide, baseline] of slides) slide.rotation.y = baseline * (0.25 + eased * 0.75);
      const x = reduced ? 0 : pointer[1] * 0.19;
      const y = reduced ? 0 : pointer[0] * 0.23;
      subject.rotation.x = reduced ? 0 : THREE.MathUtils.lerp(subject.rotation.x, x, 0.12);
      subject.rotation.y = reduced ? 0 : THREE.MathUtils.lerp(subject.rotation.y, y, 0.12);
      renderer.render(scene, camera);
      canvas.dataset.rendered = "true";
      if (!reduced && (elapsed < 1 || Math.abs(subject.rotation.x - x) + Math.abs(subject.rotation.y - y) > 0.001)) queue();
    }

    function queue() {
      if (!disposed && !frame && visible && !document.hidden) frame = requestAnimationFrame(draw);
    }

    const resize = () => {
      const width = mount.clientWidth || 1;
      const height = mount.clientHeight || 1;
      const aspect = width / height;
      const spread = Math.max(2.15, 2.2 / aspect);
      camera.left = -spread * aspect;
      camera.right = spread * aspect;
      camera.top = spread;
      camera.bottom = -spread;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
      queue();
    };

    const loader = new GLTFLoader();
    loader.load(`${import.meta.env.BASE_URL}editorial/evidence-slides.glb`, ({ scene: loaded }) => {
      if (disposed) return release(loaded);
      model = loaded;
      const center = new THREE.Box3().setFromObject(model).getCenter(new THREE.Vector3());
      model.position.sub(center);
      model.traverse((node) => {
        if (node.name.startsWith("Slide_")) slides.push([node, node.rotation.y]);
        if (node.isMesh) {
          for (const material of [node.material].flat()) {
            if (material.name === "Glass") {
              material.color.setHex(0x12372a);
              material.roughness = 0.14;
              material.metalness = 0.72;
            }
          }
        }
      });
      subject.add(model);
      started = performance.now();
      queue();
    }, undefined, () => { if (!disposed) onError(); });

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(mount);
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      queue();
    });
    intersection.observe(mount);
    const move = (event) => {
      const rect = mount.getBoundingClientRect();
      pointer[0] = (event.clientX - rect.left) / rect.width * 2 - 1;
      pointer[1] = (event.clientY - rect.top) / rect.height * 2 - 1;
      queue();
    };
    const reset = () => { pointer.fill(0); queue(); };
    const lost = (event) => { event.preventDefault(); onError(); };
    mount.addEventListener("pointermove", move);
    mount.addEventListener("pointerleave", reset);
    canvas.addEventListener("webglcontextlost", lost);
    motion.addEventListener("change", queue);
    document.addEventListener("visibilitychange", queue);
    resize();

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      intersection.disconnect();
      mount.removeEventListener("pointermove", move);
      mount.removeEventListener("pointerleave", reset);
      canvas.removeEventListener("webglcontextlost", lost);
      motion.removeEventListener("change", queue);
      document.removeEventListener("visibilitychange", queue);
      if (model) release(model);
      environment.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    };
  }, [onError]);

  return <div className="evidence-canvas" ref={host} aria-hidden="true" />;
}
