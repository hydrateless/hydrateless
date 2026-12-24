import { createPreference } from './preference';

/** The code flavors the docs can show for any example, in display order. */
export const FRAMEWORKS = ['html', 'react', 'vue', 'svelte'] as const;
export type Framework = (typeof FRAMEWORKS)[number];

/** Human-readable labels for each framework. */
export const FRAMEWORK_LABELS: Record<Framework, string> = {
  html: 'HTML',
  react: 'React',
  vue: 'Vue',
  svelte: 'Svelte',
};

/** Fenced-code language used when highlighting each framework's snippet. */
export const FRAMEWORK_LANGS: Record<Framework, string> = {
  html: 'html',
  react: 'tsx',
  vue: 'vue',
  svelte: 'svelte',
};

const preference = createPreference<Framework>('hl-docs-framework', FRAMEWORKS);

/** Shared, persisted framework choice; every example reads the same one. */
export function useFramework() {
  const { current, set } = preference.use();
  return { framework: current, setFramework: set };
}
