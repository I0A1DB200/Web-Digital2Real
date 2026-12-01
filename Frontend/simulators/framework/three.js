export const threeVersion = "0.164.1";

export function loadThree() {
  return import(`../d2r-inspection-cell/vendor/three-${threeVersion}/three.module.min.js`);
}

export function showViewerError() {
  const error = document.createElement("p");
  error.className = "d2r-webgl-error";
  error.setAttribute("role", "alert");
  error.textContent = "Escena 3D no disponible. Comprueba WebGL y recarga. / 3D scene unavailable. Check WebGL and reload.";
  document.body.append(error);
}
