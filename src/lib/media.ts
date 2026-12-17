import { bi, projectAssets, type Content, type ProjectAsset } from "./content";

// Use the same cover and attachment order in the editor and on library deletion.
export function projectMedia([cover, ...rest]: ProjectAsset[]) {
  return {
    image: cover?.image ?? "",
    alt: cover?.alt ?? bi(),
    video: cover?.video,
    attachments: rest.length ? rest : undefined,
  };
}

export function withoutFile(content: Content, file: string): Content {
  const next = structuredClone(content);
  if (next.aboutImage === file) {
    next.aboutImage = "";
    next.aboutAlt = bi();
  }
  if (next.factoryImage === file) {
    next.factoryImage = "";
    next.factoryAlt = bi();
  }
  if (next.greeting.image === file) next.greeting.image = "";
  for (const item of [...next.services, ...next.products, ...next.members]) {
    if (item.image !== file) continue;
    item.image = "";
    item.alt = bi();
  }
  for (const item of next.gallery) {
    if (item.image !== file && item.video?.file !== file) continue;
    // Keep the caption for replacement. Never publish a poster as a standalone photo.
    item.visible = false;
    item.image = "";
    item.alt = bi();
    if (item.video?.file === file) delete item.video;
  }
  for (const project of next.projects) {
    const assets = projectAssets(project);
    const remaining = assets.filter((asset) => asset.image !== file && asset.video?.file !== file);
    if (remaining.length !== assets.length) Object.assign(project, projectMedia(remaining));
  }
  return next;
}
