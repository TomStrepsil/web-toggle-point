export default {
  testEnvironment: "jsdom",
  setupFilesAfterEnv: ["./jest.setup-after-env.js"],
  transform: { "\\.m?[jt]sx?$": ["babel-jest", { rootMode: "upward" }] },
  // dependencies of html-react-parser are only published as ES modules
  transformIgnorePatterns: [
    "/node_modules/(?!(dom-serializer|domelementtype|domhandler|domutils|entities|html-dom-parser|htmlparser2)/)"
  ],
  globals: {
    CLIENT: false
  }
};
