import { chapterSource } from "../../../Frontend/simulators/framework/engineering-r02.js";

export function draftChapter(dossier, index, language) {
  return chapterSource(dossier, index, language, { maturity: "M0" });
}
