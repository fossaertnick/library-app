import { ref } from 'vue';

/** Runs calls to the API: keeps track of whether one is running and of the message when it fails. */
export function useAction() {
  const busy = ref(false);
  const error = ref('');

  async function run(action: () => Promise<unknown>): Promise<boolean> {
    if (busy.value) return false;
    busy.value = true;
    error.value = '';
    try {
      await action();
      return true;
    } catch (e) {
      error.value = (e as Error).message;
      return false;
    } finally {
      busy.value = false;
    }
  }

  return { busy, error, run };
}
