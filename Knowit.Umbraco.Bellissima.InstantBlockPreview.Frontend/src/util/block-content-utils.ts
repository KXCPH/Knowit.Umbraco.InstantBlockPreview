import { UmbBlockDataType } from "@umbraco-cms/backoffice/block";
import { DataTypeResponseModel } from "../api";

export function marryContentAndValue(
  content: UmbBlockDataType,
  values: any,
  culture: string | null | undefined,
  segment: string | null | undefined
) {
  const mutableContent = JSON.parse(JSON.stringify(content));

  values.forEach((v: { alias: string | number; value: any; culture?: string | null; segment?: string | null; }) => {
    // Check if culture and segment match or are null
    const cultureMatches = !v.culture || v.culture === culture;
    const segmentMatches = !v.segment || v.segment === segment;

    if (cultureMatches && segmentMatches) {
      mutableContent[v.alias] = v.value;
    }
  });

  return mutableContent as UmbBlockDataType;
}

/**
 * Converts a value from the backoffice editor format to the format the server-side value converters read.
 * Empty values (null/undefined) stay empty, so a block with an empty picker still renders its preview.
 */
function toStorageFormat(editorAlias: string, value: any): any {
  switch (editorAlias) {
    case "Umbraco.Tags":
    case "Umbraco.Decimal":
    case "Umbraco.DropDown.Flexible":
    case "Umbraco.CheckBoxList":
      return JSON.stringify(value);

    case "Umbraco.ContentPicker":
      if (value === null || value === undefined || value === "") return null;
      return typeof value === "string" && value.startsWith("umb://") ? value : `umb://document/${value}`;

    case "Umbraco.MultipleTextstring":
      return Array.isArray(value) ? value.join("\n") : value ?? "";

    case "Umbraco.MultiNodeTreePicker":
      if (!Array.isArray(value)) return value ?? "";
      return value
        .map((item: any) => (typeof item === "string" ? item : `umb://${item.type}/${item.unique}`))
        .join(",");

    default:
      // Nested block editors (a Block List or Grid inside a block) hold their own values in editor format.
      return normaliseNestedBlockValue(value);
  }
}

/**
 * Block values nested inside a block keep their properties as { alias, editorAlias, value } entries in
 * editor format. Convert them the same way as the top level, recursively, so that for example content
 * pickers inside a nested Block List resolve on the server instead of rendering as empty.
 */
function normaliseNestedBlockValue(value: any): any {
  if (!value || typeof value !== "object" || Array.isArray(value)) return value;
  if (!Array.isArray(value.contentData) && !Array.isArray(value.settingsData)) return value;

  const copy = JSON.parse(JSON.stringify(value));
  for (const data of [...(copy.contentData ?? []), ...(copy.settingsData ?? [])]) {
    for (const entry of data?.values ?? []) {
      if (entry && typeof entry.editorAlias === "string") {
        entry.value = toStorageFormat(entry.editorAlias, entry.value);
      }
    }
  }
  return copy;
}

export function parseBadKeys(content: UmbBlockDataType | undefined, typeDefinitions: { [editorAlias: string]: DataTypeResponseModel }) {
  const mutableContent = JSON.parse(JSON.stringify(content));
  for (const key in mutableContent) {
    const editorAlias = typeDefinitions[key]?.editorAlias;
    if (editorAlias) {
      mutableContent[key] = toStorageFormat(editorAlias, mutableContent[key]);
    }
  }
  return mutableContent as UmbBlockDataType;
}
