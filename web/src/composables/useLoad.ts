import { onMounted, ref, type Ref } from 'vue';

/** Loads data when the screen opens; "reload" fetches it again, e.g. after a change or another filter. */
export function useLoad<T>(fetchData: () => Promise<T>) {
  const data = ref(null) as Ref<T | null>;
  const loadError = ref('');
  let latest = 0;

  async function reload(): Promise<void> {
    const request = ++latest;
    try {
      const result = await fetchData();
      // an older answer must not replace a newer one
      if (request === latest) data.value = result;
      loadError.value = '';
    } catch (e) {
      if (request === latest) loadError.value = (e as Error).message;
    }
  }

  onMounted(reload);
  return { data, loadError, reload };
}
