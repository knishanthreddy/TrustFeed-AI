// babel.config.js
module.exports = function (api) {
  api.cache(true);

  const babelPresetExpoPath = require.resolve("babel-preset-expo", {
    paths: [process.cwd(), require.resolve("expo")],
  });
  const nativewindBabelPath = require.resolve("nativewind/babel", {
    paths: [process.cwd()],
  });

  return {
    presets: [
      [babelPresetExpoPath, { jsxImportSource: "nativewind" }],
      nativewindBabelPath,
    ],
  };
};
