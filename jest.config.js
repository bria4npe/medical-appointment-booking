/** @type {import('jest').Config} */
module.exports = {
  preset: "ts-jest",
  testEnvironment: "node",
  roots: ["<rootDir>/test"],
  testMatch: ["**/*.test.ts"],
  collectCoverageFrom: ["src/domain/**/*.ts", "src/application/**/*.ts", "src/shared/**/*.ts"],
  coveragePathIgnorePatterns: ["\\.interface\\.ts$"],
};
