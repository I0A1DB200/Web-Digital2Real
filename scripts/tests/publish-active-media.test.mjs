import assert from "node:assert/strict";
import test from "node:test";
import { retainReleaseMedia } from "../package-experience-engine.mjs";

test("site publish carries cover, stage, evidence and completion media only", () => {
  const visual = { cover_asset_id: "cover", assets: ["cover", "stage", "evidence", "completion", "archived"].map(id => ({ id })) };
  const publicContent = {
    visual,
    stages: [{ media_ids: ["stage"] }, {}],
    evidence: [{ media_ids: ["evidence"] }, {}],
    completion: { media_ids: ["completion"] }
  };
  const artifact = { public: publicContent };
  const ids = result => result.public.visual.assets.map(asset => asset.id);
  const expected = ["cover", "stage", "evidence", "completion"];
  assert.deepEqual(ids(retainReleaseMedia(artifact, "EE-0002", "publish")), expected);
  assert.deepEqual(ids(retainReleaseMedia(artifact, "EE-0039", "preview")), expected);
  assert.equal(retainReleaseMedia(artifact, "EE-0002", "preview"), artifact);
  assert.equal(artifact.public.visual.assets.length, 5);
});
