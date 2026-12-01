const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

export function createCameraController(camera, canvas, target, {
  home, minRadius, maxRadius, minElevation, maxElevation, direction, zoom,
}) {
  const events = new AbortController();
  let angle, elevation, radius, drag;
  const fingers = new Map();
  const separation = () => {
    const [left, right] = fingers.values();
    return right ? Math.hypot(left.x - right.x, left.y - right.y) : 0;
  };
  const update = () => {
    const horizontal = radius * Math.cos(elevation);
    camera.position.set(
      target.x + horizontal * Math.sin(angle),
      target.y + radius * Math.sin(elevation),
      target.z + horizontal * Math.cos(angle),
    );
    camera.lookAt(target);
  };
  const setPose = (position, center) => {
    target.set(...center);
    const [x, y, z] = position.map((value, index) => value - center[index]);
    radius = Math.hypot(x, y, z);
    angle = Math.atan2(x, z);
    elevation = Math.asin(y / radius);
    update();
  };
  const focus = (point, distance = radius) => {
    target.copy(point);
    radius = distance;
    update();
  };
  setPose(...home);

  const listen = (type, callback, options) => canvas.addEventListener(type, callback, { signal: events.signal, ...options });
  listen("pointerdown", event => {
    if (event.pointerType === "touch") fingers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (drag) return;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, pan: event.button === 1 || event.shiftKey };
    canvas.setPointerCapture(event.pointerId);
  });
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
    listen(type, event => {
      const wasPinching = fingers.size > 1;
      fingers.delete(event.pointerId);
      if (drag?.id === event.pointerId || wasPinching) drag = null;
    });
  }
  listen("pointermove", event => {
    if (fingers.has(event.pointerId)) {
      const previous = separation();
      fingers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      const current = separation();
      if (previous && current) {
        radius = clamp(radius * previous / current, minRadius, maxRadius);
        update();
        return;
      }
    }
    if (drag?.id !== event.pointerId) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    drag.x = event.clientX;
    drag.y = event.clientY;
    if (drag.pan) {
      const scale = radius / Math.max(canvas.clientHeight, 1);
      target.x -= Math.cos(angle) * dx * scale;
      target.z += Math.sin(angle) * dx * scale;
      target.y += dy * scale;
    } else {
      angle += dx * direction * .006;
      elevation = clamp(elevation + dy * .006, minElevation, maxElevation);
    }
    update();
  });
  listen("wheel", event => {
    event.preventDefault();
    radius = clamp(zoom(radius, Math.sign(event.deltaY)), minRadius, maxRadius);
    update();
  }, { passive: false });

  canvas.tabIndex = 0;
  listen("keydown", event => {
    switch (event.key) {
      case "ArrowLeft": angle -= .12; break;
      case "ArrowRight": angle += .12; break;
      case "ArrowUp": elevation = clamp(elevation + .1, minElevation, maxElevation); break;
      case "ArrowDown": elevation = clamp(elevation - .1, minElevation, maxElevation); break;
      case "+": case "=": radius = clamp(zoom(radius, -1), minRadius, maxRadius); break;
      case "-": radius = clamp(zoom(radius, 1), minRadius, maxRadius); break;
      case "Home": setPose(...home); break;
      default: return;
    }
    event.preventDefault();
    update();
  });

  return { setPose, focus, home: () => setPose(...home), distance: () => radius, dispose: () => events.abort() };
}
