module.exports = function (config) {
  config.set({
    logLevel: config.LOG_INFO,

    frameworks: ['jasmine', '@angular-devkit/build-angular'],

    // IMPORTANT: load plugins (Angular CLI + Jasmine + Chrome)
    plugins: [
      require('karma-jasmine'),
      require('karma-chrome-launcher'),
      require('karma-coverage'),
      require('@angular-devkit/build-angular/plugins/karma'),
    ],

    reporters: ['progress'],

    // Single run, no watch/reloads
    singleRun: true,
    autoWatch: false,
    restartOnFileChange: false,
    client: { clearContext: true },

    // Launch ONLY headless Chrome
    browsers: ['ChromeHeadlessNoSandbox'],
    customLaunchers: {
      ChromeHeadlessNoSandbox: {
        base: 'ChromeHeadless',
        flags: [
          '--no-sandbox',
          '--disable-gpu',
          '--disable-dev-shm-usage',
          '--remote-debugging-port=9222',
        ],
      },
    },

    // Relaxed timeouts to avoid noisy disconnects
    captureTimeout: 60000,
    browserNoActivityTimeout: 60000,
    browserDisconnectTimeout: 20000,
    browserDisconnectTolerance: 3,
    pingTimeout: 60000,
  });
};
