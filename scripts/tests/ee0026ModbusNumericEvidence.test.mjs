import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { parseExperienceYaml } from '../../experience-engine/adapter/yamlExperienceAdapter.js';
import { resolveExperienceLocalization } from '../../experience-engine/localization/experienceLocalization.js';

const dir = new URL('../../content/experiences/communications/EE-0026-modbus-tcp-wrong-register-data/', import.meta.url);
const yaml = async (path) => parseExperienceYaml(await readFile(new URL(path, dir), 'utf8'));

test('EE-0026 swapped and corrected IEEE-754 examples agree with ES/EN and original visual', async () => {
  const statedOrder = Buffer.from([0x41, 0xC8, 0x00, 0x00]);
  const swappedOrder = Buffer.concat([statedOrder.subarray(2), statedOrder.subarray(0, 2)]);
  assert.equal(statedOrder.readFloatBE().toFixed(1), '25.0');
  assert.equal(swappedOrder.readFloatBE().toExponential(2), '2.36e-41');
  const authored = await yaml('experience.yaml');
  for (const locale of ['es','en']) {
    const localized = resolveExperienceLocalization(authored, await yaml('locales/'+locale+'.yaml'));
    const record = JSON.stringify(localized.public);
    assert.doesNotMatch(record, /2\.35e-41/i);
    assert.match(record, /2\.36e-41/i);
    const art = localized.public.visual.assets.find(x => x.id === 'ART-002');
    assert.match(art.alt, /2\.36e-41/i);
  }
  assert.equal(authored.private.technical_validation.status, 'pending');
});
