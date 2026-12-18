import { cmd } from '@ldlework/workmark/define';

/** Draw one still of every demo into public/stills/, for the picture tiles. */
export default cmd({ handler: (_, { sh }) => sh('node tools/render-stills.ts', { timeout: 600_000 }) });
