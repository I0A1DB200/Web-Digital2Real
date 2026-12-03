import { formatRoute } from "../../../navigation/labRoutes.js";

export function renderTheoryBlocks(documentRef, section, mediaById, figureNumbers, baseUrl, locale) {
  const content = documentRef.createDocumentFragment?.() ?? documentRef.createElement("div");
  const blocks = section.blocks ?? [
    ...section.body.split(/\n\s*\n/u).map(text => ({ type: "paragraph", text })),
    ...section.media_ids.map(id => ({ type: "figure", id }))
  ];
  for (const block of blocks) {
    switch (block.type) {
      case "heading":
      case "paragraph":
        content.appendChild(textElement(documentRef, block.type === "heading" ? "h3" : "p", block.text));
        break;
      case "figure": {
        const media = mediaById.get(block.id);
        if (!media) break;
        const figure = documentRef.createElement("figure");
        const image = documentRef.createElement("img");
        image.className = "experience-media__asset";
        image.src = `${baseUrl}/${media.src}`;
        image.alt = media.alt;
        image.loading = "lazy";
        figure.appendChild(image);
        if (media.caption) {
          const label = locale === "es" ? "Figura" : "Figure";
          figure.appendChild(textElement(documentRef, "figcaption",
            `${label} ${figureNumbers.get(block.id)}. ${media.caption}`));
        }
        content.appendChild(figure);
        break;
      }
      case "example":
      case "formula": {
        const box = documentRef.createElement("div");
        box.className = `theory-${block.type}`;
        box.appendChild(textElement(documentRef, block.type === "example" ? "h4" : "code",
          block.title ?? block.expression));
        box.appendChild(textElement(documentRef, "p", block.text));
        content.appendChild(box);
        break;
      }
      case "table": {
        const container = documentRef.createElement("div");
        container.className = "theory-table";
        const table = documentRef.createElement("table");
        table.appendChild(textElement(documentRef, "caption", block.title));
        const head = documentRef.createElement("thead");
        head.appendChild(tableRow(documentRef, block.headers, "th"));
        table.appendChild(head);
        const body = documentRef.createElement("tbody");
        for (const row of block.rows) body.appendChild(tableRow(documentRef, row, "td"));
        table.appendChild(body);
        container.appendChild(table);
        content.appendChild(container);
        break;
      }
      case "notebook": {
        const paragraph = documentRef.createElement("p");
        paragraph.className = "theory-notebook";
        const link = textElement(documentRef, "a", block.text);
        link.href = formatRoute({ view: "engineering-notes", note: block.slug });
        paragraph.appendChild(link);
        content.appendChild(paragraph);
        break;
      }
    }
  }
  return content;
}

function tableRow(documentRef, cells, tag) {
  const row = documentRef.createElement("tr");
  for (const value of cells) {
    const cell = textElement(documentRef, tag, value);
    if (tag === "th") cell.setAttribute("scope", "col");
    row.appendChild(cell);
  }
  return row;
}

function textElement(documentRef, tag, text) {
  const element = documentRef.createElement(tag);
  element.textContent = text;
  return element;
}
