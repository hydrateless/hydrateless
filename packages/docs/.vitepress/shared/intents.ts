/** The roles every intent color has, by token suffix. */
export const INTENT_ROLES: { suffix: string; description: string }[] = [
  { suffix: '', description: 'Solid backgrounds.' },
  { suffix: '-hover', description: 'Solid backgrounds on hover.' },
  { suffix: '-active', description: 'Solid backgrounds while pressed.' },
  { suffix: '-fg', description: 'Text on a solid background.' },
  { suffix: '-subtle', description: 'Soft backgrounds, as in badges and alerts.' },
  { suffix: '-subtle-fg', description: 'Text on a soft background.' },
];
