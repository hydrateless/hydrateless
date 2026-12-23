import { createPreference } from './preference';

/** Package managers the install commands cover, in display order. */
export const MANAGERS = ['npm', 'pnpm', 'yarn', 'bun'] as const;
export type PackageManager = (typeof MANAGERS)[number];

const preference = createPreference<PackageManager>('hl-docs-package-manager', MANAGERS);

/** Shared, persisted package manager choice. */
export function usePackageManager() {
  const { current, set, mounted } = preference.use();
  return { manager: current, setManager: set, mounted };
}
