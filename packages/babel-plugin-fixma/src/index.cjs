"use strict";

/**
 * Babel plugin that injects data-fixma-* attributes onto every JSX
 * opening element in dev mode. The Fixma picker overlay reads these
 * attributes to map a clicked DOM node back to its source location.
 *
 * Production builds must not load this plugin — the metadata leaks
 * file paths and is meaningless without the editor.
 *
 * Injected attributes:
 *   data-fixma-id     unique-per-build id (file + line + column hash)
 *   data-fixma-file   relative source path
 *   data-fixma-line   1-based line number
 *   data-fixma-column 1-based column number
 *   data-fixma-tag    JSX element name (lowercase if intrinsic)
 */

const path = require("path");

const SKIP_TAGS = new Set(["Fragment", "React.Fragment"]);

function shortHash(input) {
  // Tiny, stable, non-cryptographic hash. Good enough for picker ids.
  let h = 5381;
  for (let i = 0; i < input.length; i++) {
    h = ((h << 5) + h) ^ input.charCodeAt(i);
  }
  return (h >>> 0).toString(36);
}

module.exports = function fixmaBabelPlugin({ types: t }) {
  return {
    name: "fixma-source-metadata",
    visitor: {
      JSXOpeningElement(nodePath, state) {
        const node = nodePath.node;
        if (!node.loc) return;

        const filename = state.file.opts.filename;
        if (!filename) return;

        const cwd = state.file.opts.cwd || process.cwd();
        const relFile = path
          .relative(cwd, filename)
          .split(path.sep)
          .join("/");

        // Only treat sources inside the project as editable. Skip
        // node_modules and Fixma's own internals.
        if (relFile.startsWith("..") || relFile.includes("node_modules")) return;

        // Resolve a tag name string for the metadata.
        let tag = "Unknown";
        if (t.isJSXIdentifier(node.name)) {
          tag = node.name.name;
        } else if (t.isJSXMemberExpression(node.name)) {
          // e.g. Foo.Bar -> "Foo.Bar"
          const parts = [];
          let cur = node.name;
          while (t.isJSXMemberExpression(cur)) {
            parts.unshift(cur.property.name);
            cur = cur.object;
          }
          if (t.isJSXIdentifier(cur)) parts.unshift(cur.name);
          tag = parts.join(".");
        }

        if (SKIP_TAGS.has(tag)) return;

        const line = node.loc.start.line;
        const column = node.loc.start.column + 1;
        const id = shortHash(`${relFile}:${line}:${column}`);

        // Don't double-stamp if the plugin runs twice.
        for (const attr of node.attributes) {
          if (
            t.isJSXAttribute(attr) &&
            t.isJSXIdentifier(attr.name) &&
            attr.name.name === "data-fixma-id"
          ) {
            return;
          }
        }

        const attrs = [
          ["data-fixma-id", id],
          ["data-fixma-file", relFile],
          ["data-fixma-line", String(line)],
          ["data-fixma-column", String(column)],
          ["data-fixma-tag", tag],
        ];

        for (const [name, value] of attrs) {
          node.attributes.push(
            t.jsxAttribute(t.jsxIdentifier(name), t.stringLiteral(value))
          );
        }
      },
    },
  };
};
