module.exports = {
  preset: '@react-native/jest-preset',
  modulePaths: ['<rootDir>/node_modules'],
  moduleNameMapper: {'^react$': '<rootDir>/node_modules/react', '^react-native$': '<rootDir>/node_modules/react-native', '^@babel/runtime/(.*)$': '<rootDir>/node_modules/@babel/runtime/$1'},
  transform: {'^.+\\.[jt]sx?$': ['babel-jest', {presets: ['module:@react-native/babel-preset']}]},
  transformIgnorePatterns: ['node_modules/(?!((jest-)?react-native|@react-native(-community)?|@antauth|\\.pnpm)/)'],
};
