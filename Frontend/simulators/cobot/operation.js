// Nominal browser exercise. The historical scan rows supply motion keyframes,
// not PLC I/O, evidence from a running robot, or a safety-control implementation.
export function createPalletizingOperation(rows) {
  const boxEnds = rows.flatMap((row, i) => row.box_count > (rows[i - 1]?.box_count ?? 0) ? [i] : []);
  if (!boxEnds.length || boxEnds.at(-1) !== rows.length - 1 ||
      boxEnds.some((i, box) => rows[i].box_count !== box + 1)) {
    throw new TypeError("Palletizing requires one recorded endpoint per nominal box.");
  }
  let cursor = 0, boxes = 0, active = false, inBox = false, paused = false;
  let automatic = true, feedEnabled = true, stopAfterBox = false;
  let stopped = false;
  const read = () => ({
    cursor, boxes, active, inBox, paused, automatic, feedEnabled, stopAfterBox,
    state: paused ? "paused" : active
      ? (inBox ? (stopAfterBox ? "stopping" : "running") : "waiting")
      : boxes === boxEnds.length ? "complete" : stopped ? "stopped" : "ready",
  });
  const reset = () => {
    cursor = 0; boxes = 0; active = false; inBox = false; paused = false;
    stopAfterBox = false; stopped = false;
  };
  const beginBox = () => {
    if (!active || paused || !feedEnabled || inBox) return;
    cursor = boxes === 0 ? 0 : boxEnds[boxes - 1] + 1;
    inBox = true;
  };
  return Object.freeze({
    read,
    reset() { reset(); return read(); },
    start() {
      if (active) return read();
      if (boxes === boxEnds.length) reset();
      active = true;
      stopAfterBox = false;
      beginBox();
      return read();
    },
    stop() {
      if (inBox) stopAfterBox = true;
      else if (active) { active = false; paused = false; stopped = true; }
      return read();
    },
    pause() { if (active) paused = true; return read(); },
    resume() { if (active) { paused = false; beginBox(); } return read(); },
    setAutomatic(enabled) { if (!active) automatic = Boolean(enabled); return read(); },
    setFeedEnabled(enabled) {
      feedEnabled = Boolean(enabled);
      beginBox();
      return read();
    },
    advance(scans) {
      if (!Number.isFinite(scans) || scans <= 0 || !active || paused) return read();
      beginBox();
      if (!inBox) return read();
      cursor = Math.min(boxEnds[boxes], cursor + scans);
      if (cursor === boxEnds[boxes]) {
        ++boxes;
        inBox = false;
        if (stopAfterBox || !automatic || boxes === boxEnds.length) {
          active = false; stopAfterBox = false; stopped = true;
        }
      }
      return read();
    },
  });
}
