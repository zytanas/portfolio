import './assets/main.css'

import { ViteSSG } from 'vite-ssg'
import App from './App.vue'
import { routes, scrollBehavior } from './router'

/* ViteSSG rather than createApp + mount.
 *
 * Every route is rendered to real HTML at build time and hydrated in the
 * browser, so crawlers, ATS parsers and link-preview bots read the whole page
 * without running any JavaScript.
 *
 * The named export is the contract: vite-ssg imports `createApp` from the
 * entry, calls it once per route on the server, and once on the client.
 */
export const createApp = ViteSSG(App, { routes, scrollBehavior })
