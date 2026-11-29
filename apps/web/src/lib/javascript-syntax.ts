import { HighlightStyle } from "@codemirror/language";
import { tags } from "@lezer/highlight";

const commonSyntax = [
  { tag: tags.comment, color: "var(--code-comment)" },
  { tag: tags.number, color: "var(--code-number)" },
];

export const javascriptSyntax = HighlightStyle.define([
  ...commonSyntax,
  { tag: tags.keyword, color: "var(--code-keyword)" },
  { tag: tags.string, color: "var(--code-string)" },
]);

export const typescriptSyntax = HighlightStyle.define([
  ...commonSyntax,
  { tag: [tags.keyword, tags.modifier], color: "var(--code-tsx-keyword)" },
  {
    tag: [tags.variableName, tags.propertyName],
    color: "var(--code-tsx-identifier)",
  },
  {
    tag: [tags.function(tags.variableName), tags.function(tags.propertyName)],
    color: "var(--code-tsx-function)",
  },
  { tag: tags.typeName, color: "var(--code-tsx-type)" },
  { tag: tags.tagName, color: "var(--code-tsx-tag)" },
  { tag: tags.attributeName, color: "var(--code-tsx-attribute)" },
  { tag: [tags.string, tags.attributeValue], color: "var(--code-tsx-string)" },
  { tag: [tags.bool, tags.null], color: "var(--code-number)" },
]);
