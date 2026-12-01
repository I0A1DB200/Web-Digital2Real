const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

export function createCameraController(camera, canvas, target, {
  home, minRadius, maxRadius, minElevation, maxElevation, direction, zoom,
}) {
  const events = new AbortController();
  let angle, elevation, radius, drag;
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
    if (drag) return;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, pan: event.button === 1 || event.shiftKey };
    canvas.setPointerCapture(event.pointerId);
  });
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
    listen(type, event => { if (drag?.id === event.pointerId) drag = null; });
  }
  listen("pointermove", event => {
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

  return { setPose, focus, home: () => setPose(...home), distance: () => radius, dispose: () => events.abort() };
}
