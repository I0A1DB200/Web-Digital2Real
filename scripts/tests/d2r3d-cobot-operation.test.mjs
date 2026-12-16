import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { createPalletizingOperation } from '../../Frontend/simulators/cobot/operation.js';

const html = await readFile(new URL('../../Frontend/simulators/cobot/index.html', import.meta.url), 'utf8');
const frames = JSON.parse(html.match(/^const TRACE=(\[.*\]);$/m)[1]);
const create = () => createPalletizingOperation(frames);

test('START and AUTO operate six boxes; RESET does not start the machine', () => {
  const model = create();
  assert.equal(model.advance(10).state, 'ready');
  assert.equal(model.start().state, 'running');
  for (let box = 1; box <= 6; box++) assert.equal(model.advance(1000).boxes, box);
  assert.equal(model.read().state, 'complete');
  assert.deepEqual([model.reset().boxes, model.advance(20).state], [0, 'ready']);
});

test('one-cycle mode and STOP both stop at the current box boundary', () => {
  const model = create();
  model.setAutomatic(false);
  assert.equal(model.start().state, 'running');
  assert.equal(model.advance(1000).state, 'stopped');
  assert.equal(model.advance(1000).boxes, 1);
  model.setAutomatic(true);
  model.start();
  model.advance(5.5);
  assert.equal(model.stop().state, 'stopping');
  assert.equal(model.advance(1000).state, 'stopped');
  assert.equal(model.advance(1000).boxes, 2);
});

test('loss of virtual box feed holds the process, without false production', () => {
  const model = create();
  model.setFeedEnabled(false);
  assert.equal(model.start().state, 'waiting');
  assert.deepEqual([model.advance(999).boxes, model.read().cursor], [0, 0]);
  assert.equal(model.setFeedEnabled(true).state, 'running');
  model.advance(1000);
  model.setFeedEnabled(false);
  assert.equal(model.advance(1000).boxes, 1);
  assert.equal(model.read().state, 'waiting');
  assert.equal(model.stop().state, 'stopped');
});

test('pause freezes model movement and preserves pending stop and feed interlock', () => {
  const model = create();
  model.start();
  const cursor = model.advance(6).cursor;
  model.pause();
  model.stop();
  assert.equal(model.advance(299).cursor, cursor);
  assert.equal(model.resume().state, 'stopping');
  assert.equal(model.advance(299).boxes, 1);
  assert.equal(model.read().state, 'stopped');
  model.setFeedEnabled(false);
  model.start();
  model.pause();
  model.setFeedEnabled(true);
  assert.equal(model.read().inBox, false);
  assert.equal(model.resume().state, 'running');
});

test('reported cycle endpoints must agree with the historical box counter', () => {
  assert.throws(() => createPalletizingOperation([]), /endpoint/);
  assert.throws(() => createPalletizingOperation([{ box_count: 2 }]), /endpoint/);
});
