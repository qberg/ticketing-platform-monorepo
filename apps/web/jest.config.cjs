const path = require('path');
const babelConfigPath = path.join(__dirname, 'test-config', 'babel.config.js');

/** @type {import('jest').Config} */
module.exports = {
  testEnvironment: 'jest-environment-jsdom',
  setupFilesAfterEnv: ['<rootDir>/app/setupTests.ts'],
  transform: {
    '^.+\\.(t|j)sx?$': [
      'babel-jest',
      { configFile: babelConfigPath },
    ],
  },
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json'],
  moduleNameMapper: {
    '\\.(css|less|scss|sass)$': 'identity-obj-proxy',
  },
  testMatch: ['<rootDir>/app/**/*.test.tsx', '<rootDir>/app/**/*.test.ts'],
  transformIgnorePatterns: [
    '/node_modules/',
  ],
};
