import { projectAssets, type Content, type Item, type Text } from "./content";

// Copy complete values at a language switch or save, never on individual IME keystrokes.
export function fillLanguages(input: Content, published: Content): Content {
  const content = structuredClone(input);

  function fill(value: Text, previous?: Text) {
    // Optional fields may be deliberately cleared in one language after publication.
    if (previous?.ko.trim() || previous?.en.trim()) return;
    if (value.ko.trim() && !value.en.trim()) value.en = value.ko;
    else if (value.en.trim() && !value.ko.trim()) value.ko = value.en;
  }

  for (const value of Object.values(content.copy)) fill(value);
  for (const page of Object.values(content.seo)) {
    fill(page.title);
    fill(page.description);
  }
  for (const key of Object.keys(content.company) as (keyof Content["company"])[]) {
    fill(content.company[key], published.company[key]);
  }
  fill(content.greeting.name, published.greeting.name);
  fill(content.greeting.message);
  fill(content.aboutAlt);
  fill(content.factoryAlt);

  for (const key of ["services", "products", "projects", "members", "gallery"] as const) {
    // A reorder must not pair a new member or photo with the previous occupant of its row.
    const prior = new Map<string, Item>(published[key].map((row) => [row.id, row]));
    const optional = key === "members" || key === "gallery";
    for (const row of content[key]) {
      if (row.seo) {
        const previous = prior.get(row.id)?.seo;
        fill(row.seo.title, previous?.title);
        fill(row.seo.description, previous?.description);
      }
      const old = optional ? prior.get(row.id) : undefined;
      fill(row.title);
      fill(row.summary, old?.summary);
      fill(row.detail, old?.detail);
      if (key !== "projects") fill(row.alt, old?.image === row.image ? old.alt : undefined);
    }
  }
  for (const project of content.projects) {
    const previous = published.projects.find((row) => row.id === project.id);
    const old = new Map((previous ? projectAssets(previous) : []).map((asset) => [asset.image, asset.alt]));
    for (const asset of projectAssets(project)) {
      fill(asset.alt, old.get(asset.image));
    }
  }
  return content;
}
