import type { Content } from "./content";

export const collections = ["services", "products", "projects", "members", "gallery"] as const;
export type Collection = (typeof collections)[number];

// Deleting a record never deletes its files or changes the order of the remaining records.
export function withoutItem(content: Content, section: Collection, id: string): Content {
  const rows = content[section];
  const remaining = rows.filter((row) => row.id !== id);
  return rows.length === remaining.length ? content : { ...content, [section]: remaining };
}
