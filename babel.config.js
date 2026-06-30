module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    // Reanimated 4 delegates to worklets — must be listed last.
    plugins: ['react-native-worklets/plugin'],
  };
};
