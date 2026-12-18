import { cmd } from '@ldlework/workmark/define';

/** Draw the home page's link preview picture into public/social/. Run after `stills`. */
export default cmd({ handler: (_, { sh }) => sh('node tools/render-social.ts', { timeout: 300_000 }) });
