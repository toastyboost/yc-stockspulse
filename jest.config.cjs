module.exports = {
  testEnvironment: "node",
  testMatch: ["<rootDir>/src/**/*.test.ts"],
  extensionsToTreatAsEsm: [".ts"],
  transform: {
    "^.+\\.tsx?$": [
      require.resolve("ts-jest"),
      {
        useESM: true,
        tsconfig: { module: "ESNext", target: "ES2022", strict: true, esModuleInterop: true },
      },
    ],
  },
  moduleNameMapper: {
    "^#utils/(.*)$": "<rootDir>/src/utils/$1",
    "^(\\.{1,2}/.*)\\.js$": "$1",
  },
};
