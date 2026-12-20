import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import test from 'node:test';
import { parseExperienceYaml } from '../../experience-engine/adapter/yamlExperienceAdapter.js';
import { validateExperienceDefinition } from '../../experience-engine/validation/experienceDefinitionValidator.js';
import { validateEnvironmentDefinition } from '../../experience-engine/validation/environmentDefinitionValidator.js';
import { resolveExperienceLocalization } from '../../experience-engine/localization/experienceLocalization.js';
import { packageExperience } from '../../experience-engine/packaging/experiencePackagingPipeline.js';
import { validateGeneratedWebArtifact } from '../../experience-engine/validation/generatedWebArtifactValidator.js';
import { ExperiencePlayer } from '../../experience-engine/player/experiencePlayer.js';
import { getNotebook } from '../../content/notebooks/notebook.js';

const root = 'docs/implementation/ENV-004/';
const mapping = JSON.parse(await readFile(`${root}mapping.json`, 'utf8'));
const trace = JSON.parse(await readFile(`${root}decision-trace.json`, 'utf8'));
const source = await readFile(`${root}source-editorial-es.md`, 'utf8');
const envRoot = 'content/environments/ENV-004-industrial-electrical-systems/';
const yaml = async p => parseExperienceYaml(await readFile(p, 'utf8'));
const plain = s => s.replace(/\*\*|`/gu, '').trim();
const hash = bytes => createHash('sha256').update(bytes).digest('hex');

test('ENV-004 preserves the original cover, all ten approved coordinates and real destinations', async () => {
  const env = await yaml(`${envRoot}environment.yaml`);
  const theory = await yaml(`${envRoot}theory.yaml`);
  const en = await yaml(`${envRoot}locales/theory.en.yaml`);
  const validation = validateEnvironmentDefinition(env, {
    experienceEditorialIds: mapping.experiences.map(e => e.canonical_editorial_id),
    theory, theoryLocales: { en }
  });
  assert.equal(validation.valid, true, JSON.stringify(validation.incidents));
  assert.equal(env.environment.lifecycle, 'published');
  assert.equal(env.hotspots.length, 10);
  assert.equal(new Set(env.hotspots.map(h => h.experience_editorial_id)).size, 10);
  const expected = [[65.2,30.5],[28.3,57.3],[87.7,66.3],[26.8,19.7],[40.4,31],[39,81.7],[55.5,56.4],[93.4,56],[65,80.3],[27.1,81.8]];
  assert.deepEqual(env.hotspots.map(h => [h.x, h.y]), expected);
  assert.deepEqual(env.hotspots.map(h => h.experience_editorial_id), mapping.experiences.map(e => e.canonical_editorial_id));
  const image = await readFile(`${envRoot}${env.visual.background}`);
  assert.equal(hash(image), mapping.cover_sha256);
  assert.deepEqual([image.readUInt32BE(16), image.readUInt32BE(20)], [1672,941]);
  assert.equal(theory.sections.length, 11);
  assert.deepEqual(theory.sections.map(s => s.id), en.sections.map(s => s.id));
  assert.equal(theory.media.length, 11);
  assert.deepEqual(theory.media.map(m => m.id), en.media.map(m => m.id));
  const localized = [theory, en];
  for (const [i, media] of theory.media.entries()) {
    assert.equal(media.src, `media/electrical-${String(i+1).padStart(2,'0')}.png`);
    for (const page of localized) {
      assert.deepEqual(page.sections[i].media_ids, [media.id]);
      assert.ok(page.media[i].alt.trim());
      for (const note of mapping.notebooks) assert.ok(!page.sections[i].body.includes(note.canonical_id));
    }
    const mobile = await readFile(`${envRoot}${media.src.replace(/\.png$/u,'-mobile.webp')}`);
    assert.equal(mobile.toString('ascii', 8, 12), 'WEBP');
  }
  assert.doesNotMatch(JSON.stringify(env), /Review_Only/);
});

test('ENV004 historical Notebook associations remain documented after authorized catalog withdrawal', () => {
  assert.equal(mapping.notebooks.length,25);
  const withdrawn = Array.from({length:25}, (_,i) => `article-${String(i+9).padStart(3,'0')}`);
  assert.deepEqual(mapping.notebooks.map(n => n.canonical_id).sort(), withdrawn);
  for (const locale of ['es','en']) {
    assert.ok(getNotebook(locale).every(n => !withdrawn.includes(n.id)));
    assert.equal(getNotebook(locale).filter(note => !note.referenceId).length,8);
  }
  // The source and ENV/Experience associations are historical technical content, not broken navigation URLs.
  for (const n of mapping.notebooks) assert.ok(source.includes(n.editorial_id));
});

test('source trace accounts for exactly 50 moments and 150 unchanged option meanings', () => {
  assert.equal(trace.length,150);
  assert.equal(new Set(trace.map(t => `${t.source_experience}:${t.source_decision}`)).size,50);
  assert.equal(trace.filter(t => t.correct).length,50);
  for (const row of trace) {
    assert.ok(plain(source).includes(row.action_es), row.action_es);
    assert.ok(['A','B','C'].includes(row.option));
  }
});

for (const entry of mapping.experiences) {
  for (const locale of ['es','en']) {
    test(`${entry.canonical_editorial_id} ${locale}: complete schema, retry, evidence order and verified completion`, async () => {
      const author = await yaml(`${entry.path}/experience.yaml`);
      const document = await yaml(`${entry.path}/locales/${locale}.yaml`);
      const validation = validateExperienceDefinition(author);
      assert.equal(validation.valid,true,JSON.stringify(validation.incidents));
      assert.equal(author.metadata.status,'published');
      assert.equal(author.private.technical_validation.status,'pass');
      assert.equal(author.public.stages.length,5);
      assert.equal(author.public.decisions.length,15);
      assert.equal(author.private.decision_logic.filter(d => d.is_correct).length,5);
      assert.equal(author.public.evidence.length,6);
      const expectedAssets = {'EE-0031':6,'EE-0032':5,'EE-0033':6,'EE-0034':6,'EE-0035':7,'EE-0036':7,'EE-0037':7,'EE-0038':7,'EE-0039':12,'EE-0040':12}[entry.canonical_editorial_id] ?? 0;
      assert.equal(author.public.visual.assets.length, expectedAssets);
      assert.equal(author.public.visual.representation, expectedAssets ? 'available' : 'planned');
      const local = resolveExperienceLocalization(author,document);
      const artifact = packageExperience(local);
      assert.equal(validateGeneratedWebArtifact(artifact).valid,true);
      assert.equal(artifact.public.evidence.length,5); // Initial context stays in Incident Brief.
      assert.equal(artifact.public.interactions.length,15);
      assert.doesNotMatch(JSON.stringify(artifact), /root_cause|decision_logic|is_correct|rationale|"private"/);
      const revision = entry.canonical_editorial_id==='EE-0033'
        ? JSON.parse(await readFile(`${entry.path}/media-source/visual-intake.json`,'utf8')).case_revision : null;
      for (const row of trace.filter(t => t.canonical_id===entry.technical_id)) {
        const action = local.public.decisions.find(d => d.id===row.decision_id).action;
        const expectedAction=revision?.decision_action_overrides?.[row.decision_id]?.[locale] ?? row[`action_${locale}`];
        assert.ok(action.startsWith(expectedAction), action);
        assert.equal(author.private.decision_logic.find(d => d.decision_id===row.decision_id).is_correct,row.correct);
      }
      for (const evidence of author.public.evidence.filter(e => e.revealed_by.length)) {
        for (const did of evidence.revealed_by) assert.ok(author.private.decision_logic.find(d => d.decision_id===did).evidence_revealed.includes(evidence.id));
      }
      const player = new ExperiencePlayer({experience:artifact});
      player.start(); player.continue();
      for (const [index, stage] of author.public.stages.entries()) {
        assert.equal(player.getState().currentStage.id,stage.id);
        assert.notEqual(player.getState().completionStatus,'completed');
        for (const did of stage.decision_ids.filter(id => !author.private.decision_logic.find(d => d.decision_id===id).is_correct)) {
          const before = player.getState();
          const retry = player.selectDecision(did);
          assert.equal(retry.currentStage.id,stage.id);
          assert.equal(retry.interaction,'stage');
          assert.deepEqual(retry.unlockedEvidence,before.unlockedEvidence);
          assert.deepEqual(retry.progress,before.progress);
          assert.notEqual(retry.completionStatus,'completed');
          const feedback=document.translations.retry_feedback[did];
          assert.ok(feedback.length>60);
          assert.ok(feedback.includes(document.translations.evidence[`EVID-${String(index).padStart(2,'0')}-RECORD`].content));
        }
        const correct=author.private.decision_logic.find(d => d.stage_id===stage.id && d.is_correct);
        player.selectDecision(correct.decision_id);
        if(player.getState().interaction==='result') player.continue();
        const after=player.getState();
        assert.equal(after.unlockedEvidence.length,index+1);
        if(index<4) assert.notEqual(after.completionStatus,'completed');
        else { assert.equal(after.completionStatus,'completed'); assert.equal(after.interaction,'completion'); }
      }
      const cleanPlayer=new ExperiencePlayer({experience:artifact});cleanPlayer.start();cleanPlayer.continue();
      for(const did of author.private.diagnostic_model.critical_path) {
        cleanPlayer.selectDecision(did);
        if(cleanPlayer.getState().interaction==='result') cleanPlayer.continue();
      }
      assert.equal(cleanPlayer.getState().completionStatus,'completed');
      const manifest=await yaml(`${entry.path}/media-source/evidence-manifest.yaml`);
      assert.equal(manifest.families.length,4);assert.equal(manifest.slots.length,({'EE-0032':5,'EE-0033':6,'EE-0034':6,'EE-0035':7,'EE-0036':7,'EE-0037':7,'EE-0038':7,'EE-0039':12,'EE-0040':12}[entry.canonical_editorial_id] ?? 7));
      const intake = manifest.asset_intake_manifest
        ? JSON.parse(await readFile(`${entry.path}/media-source/${manifest.asset_intake_manifest}`, 'utf8'))
        : { assets: [] };
      assert.equal(manifest.supplied_evidence_images, intake.assets.length);
      assert.equal(manifest.required_missing_minimum, Math.max(0, manifest.expected_asset_range[0] - intake.assets.length));
      const storedPngs = (await readdir(`${entry.path}/assets`)).filter(f => f.endsWith('.png')).sort();
      const revisions = manifest.binding_manifest
        ? JSON.parse(await readFile(`${entry.path}/media-source/${manifest.binding_manifest}`, 'utf8')).assets : [];
      assert.deepEqual(storedPngs, intake.assets.map(a => a.canonical_file.split('/').at(-1)).sort());
      if (['EE-0034','EE-0035','EE-0036','EE-0037','EE-0038','EE-0039','EE-0040'].includes(entry.canonical_editorial_id)) {
        assert.equal(intake.status,'DRAFT_INTEGRATED_PUBLICATION_BLOCKED_HUMAN_QA');
        assert.equal(intake.publication_allowed,false);
        assert.equal(manifest.runtime_registered_images, expectedAssets);
        assert.equal(manifest.runtime_presented_images, intake.assets.filter(a=>a.runtime_presented).length);
      } else if (entry.canonical_editorial_id==='EE-0033') {
        assert.equal(intake.status,'DRAFT_INTEGRATED_PUBLICATION_BLOCKED_HUMAN_QA');
        assert.equal(intake.publication_allowed,false);
        assert.equal(manifest.runtime_registered_images,6);
        assert.equal(manifest.runtime_presented_images,6);
      } else if (entry.canonical_editorial_id==='EE-0032') {
        assert.equal(intake.status,'DRAFT_INTEGRATED_HUMAN_TECHNICAL_REVIEW_PENDING');
        assert.equal(intake.publication_allowed,false);
        assert.equal(manifest.runtime_registered_images,5);
        assert.equal(manifest.runtime_presented_images,5);
      } else if (intake.assets.length) {
        assert.equal(intake.status, 'MIXED_ORIGINAL_AND_DETERMINISTIC_PREVIEW_HUMAN_REVIEW_PENDING');
        assert.equal(intake.new_visual_publication_allowed, false);
        assert.equal(manifest.runtime_registered_images, revisions.length);
      }
      for(const id of entry.notebooks) assert.ok(mapping.notebooks.some(n => n.canonical_id===id)); // Preserved authored reference to a withdrawn Note, not a live catalog entry.
    });
  }
}

test('technical quantities and terminal numbers remain equivalent across ES/EN', () => {
  const quantities = text => (text.match(/\d+(?:[.,]\d+)?/gu) ?? []).map(value => String(Number(value.replace(',', '.'))));
  for(const row of trace) assert.deepEqual(quantities(row.action_en).sort(),quantities(row.action_es).sort(),`${row.canonical_id}.${row.decision_id}`);
});
