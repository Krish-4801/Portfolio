import test from "node:test";
import assert from "node:assert/strict";
import { projects } from "../shared/projects.js";

const requestedRepositories = {
  aicad: "https://github.com/Krish-4801/AICAD",
  finsum: "https://github.com/Neurality10/IITKAI4FINACE",
  narad: "https://github.com/Manik178/NARAD",
  "finance-dashboard": "https://github.com/Krish-4801/Finance-Dashboard",
  searchy: "https://github.com/Searchy-AI/Searchy-AI",
  obliviate: "https://github.com/Kanishkuu/Obliviate",
  "am-i-audible": "https://github.com/vanshika-0305/Am-I-Audible",
  "ann-from-scratch": "https://github.com/Krish-4801/ANN-from-scratch"
};

test("requested projects link directly to their supplied repositories", () => {
  for (const [slug, link] of Object.entries(requestedRepositories)) {
    const project = projects.find(entry => entry.slug === slug);
    assert.ok(project, `Missing project: ${slug}`);
    assert.equal(project.link, link);
    assert.equal(project.linkLabel, "Open repository");
  }
});
