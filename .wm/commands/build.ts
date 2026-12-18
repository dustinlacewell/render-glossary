import { cmd } from '@ldlework/workmark/define';

/** Build the static site into dist/. */
export default cmd({ handler: (_, { sh }) => sh('pnpm vite build') });
