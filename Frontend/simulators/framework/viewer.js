export function resizeViewer(renderer, camera, viewport, onResize) {
  const observer = new ResizeObserver(() => {
    const { clientWidth: width, clientHeight: height } = viewport;
    if (!width || !height) return;
    renderer.setSize(width, height);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    onResize?.();
  });
  observer.observe(viewport);
  return () => observer.disconnect();
}

export function manageViewer(renderer, scene, cleanup) {
  const canvas = renderer.domElement;
  const message = document.createElement("div");
  message.className = "d2r-webgl-error";
  message.setAttribute("role", "status");
  message.hidden = true;
  canvas.after(message);
  canvas.addEventListener("webglcontextlost", event => {
    event.preventDefault();
    message.textContent = "WebGL interrumpido / WebGL interrupted";
    message.hidden = false;
  });
  canvas.addEventListener("webglcontextrestored", () => { message.hidden = true; });
  window.addEventListener("pagehide", event => {
    if (event.persisted) return;
    cleanup();
    const resources = new Set([scene.environment]);
    scene.traverse(object => {
      resources.add(object.geometry);
      for (const material of [object.material].flat().filter(Boolean)) {
        resources.add(material);
        for (const value of Object.values(material)) if (value?.isTexture) resources.add(value);
      }
    });
    for (const resource of resources) resource?.dispose?.();
    renderer.dispose();
  });
}

export function selectComponent({ three, canvas, camera, components, select }) {
  const events = new AbortController();
  const ray = new three.Raycaster();
  const position = new three.Vector2();
  const targets = new Map(Object.entries(components).map(([id, mesh]) => [mesh, id]));
  let down;
  canvas.addEventListener("pointerdown", event => {
    if (event.button === 0) down = { id: event.pointerId, x: event.clientX, y: event.clientY };
  }, { signal: events.signal });
  canvas.addEventListener("pointerup", event => {
    if (down?.id !== event.pointerId) return;
    const origin = down;
    down = undefined;
    if (event.shiftKey || Math.hypot(event.clientX - origin.x, event.clientY - origin.y) > 5) return;
    const bounds = canvas.getBoundingClientRect();
    position.set((event.clientX - bounds.left) / bounds.width * 2 - 1,
      1 - (event.clientY - bounds.top) / bounds.height * 2);
    ray.setFromCamera(position, camera);
    for (const { object } of ray.intersectObjects([...targets.keys()], true)) {
      for (let node = object; node; node = node.parent) {
        if (!targets.has(node)) continue;
        select(targets.get(node));
        return;
      }
    }
  }, { signal: events.signal });
  canvas.addEventListener("pointercancel", () => { down = undefined; }, { signal: events.signal });
  return () => events.abort();
}
