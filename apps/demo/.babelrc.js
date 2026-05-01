// Switching the demo to Babel so the Fixma source-metadata plugin
// runs on every JSX element. SWC (Next's default) doesn't support
// arbitrary JSX visitors, so this is the simplest working route for
// the MVP. Only loads in dev — Next still tree-shakes for prod.

const isDev = process.env.NODE_ENV !== "production";

/** @type {import('next/babel').NextBabelPresetOptions} */
module.exports = {
  presets: ["next/babel"],
  plugins: isDev ? [require.resolve("@fixma/babel-plugin")] : [],
};
