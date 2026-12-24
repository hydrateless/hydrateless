import { onMounted, ref, type Ref } from 'vue';

/**
 * A choice every page shares and the next visit remembers: the code language
 * and the package manager. One module-level ref backs every control, so
 * choosing once updates every example on the page.
 */
export function createPreference<T extends string>(key: string, values: readonly T[]) {
  const current = ref(values[0]) as Ref<T>;
  let hydrated = false;

  function read(): void {
    if (hydrated) return;
    hydrated = true;
    try {
      const stored = window.localStorage.getItem(key) as T | null;
      if (stored && values.includes(stored)) current.value = stored;
    } catch {
      // Storage can be unavailable (private mode, blocked cookies).
    }
  }

  function set(value: T): void {
    current.value = value;
    try {
      window.localStorage.setItem(key, value);
    } catch {
      // The choice still applies to this page.
    }
  }

  /** Call from setup. The stored value applies after mount, to match SSR. */
  function use() {
    const mounted = ref(false);
    onMounted(() => {
      read();
      mounted.value = true;
    });
    return { current, set, mounted };
  }

  return { use, set };
}
