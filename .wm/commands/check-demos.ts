import { cmd } from '@ldlework/workmark/define';

/** Compile and draw every demo in a headless browser. Fails on a shader error, a flat picture, or a control that changes nothing. */
export default cmd({ handler: (_, { sh }) => sh('node tools/check-demos.ts', { timeout: 600_000 }) });
