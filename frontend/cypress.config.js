import { defineConfig } from 'cypress'

export default defineConfig({
    e2e: {
        baseUrl: 'https://subrscriptionsniper.vercel.app',
        viewportWidth: 1280,
        viewportHeight: 800,
        defaultCommandTimeout: 10000,
        video: true,
        screenshotOnRunFailure: true,
        retries: { runMode: 1, openMode: 0 },
        supportFile: 'cypress/support/e2e.js',
    },
})