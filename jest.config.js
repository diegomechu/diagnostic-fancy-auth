module.exports = {
  testEnvironment: 'node',
  testMatch: ['**/__tests__/**/*.test.js'],
  collectCoverageFrom: [
    'api/**/*.js',
    '!api/server.js'
  ],
  coverageDirectory: 'coverage',
  verbose: true
};

