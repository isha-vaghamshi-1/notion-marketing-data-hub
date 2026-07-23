import type { CreateDatabaseParameters } from "@notionhq/client/build/src/api-endpoints.js";

type PropertyConfig = CreateDatabaseParameters["properties"][string];

type NotionColor =
  | "default"
  | "gray"
  | "brown"
  | "orange"
  | "yellow"
  | "green"
  | "blue"
  | "purple"
  | "pink"
  | "red";

export function titleProp(): PropertyConfig {
  return { title: {} };
}

export function richTextProp(): PropertyConfig {
  return { rich_text: {} };
}

export function urlProp(): PropertyConfig {
  return { url: {} };
}

export function numberProp(): PropertyConfig {
  return { number: { format: "number" } };
}

export function checkboxProp(): PropertyConfig {
  return { checkbox: {} };
}

export function dateProp(): PropertyConfig {
  return { date: {} };
}

export function selectProp(
  options: Array<{ name: string; color?: NotionColor }>,
): PropertyConfig {
  return {
    select: {
      options: options.map((o) => ({
        name: o.name,
        color: o.color ?? "default",
      })),
    },
  };
}

export function multiSelectProp(
  options: Array<{ name: string; color?: NotionColor }>,
): PropertyConfig {
  return {
    multi_select: {
      options: options.map((o) => ({
        name: o.name,
        color: o.color ?? "default",
      })),
    },
  };
}

export function relationProp(databaseId: string): PropertyConfig {
  return {
    relation: {
      database_id: databaseId,
      single_property: {},
    },
  };
}

export const dataSourceOptions: Array<{ name: string; color: NotionColor }> = [
  { name: "Live API", color: "green" },
  { name: "CSV Upload", color: "blue" },
  { name: "Demo", color: "yellow" },
];
