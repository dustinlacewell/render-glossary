import { cmd } from '@ldlework/workmark/define';

/** Type-check, then run the unit tests and the content checks. */
export default cmd({ handler: (_, { sh }) => sh(['pnpm tsc', 'pnpm vitest run']) });
