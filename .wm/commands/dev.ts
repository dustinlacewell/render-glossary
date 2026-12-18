import { cmd } from '@ldlework/workmark/define';

/** Serve the glossary with live reload. */
export default cmd({ interactive: true, handler: (_, { sh }) => sh('pnpm vite') });
