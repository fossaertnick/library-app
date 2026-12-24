import { onUnmounted } from 'vue';

/** Waits with an action until the user stops typing. */
export function useDebounce(action: () => void, delay = 250): () => void {
  let timer: ReturnType<typeof setTimeout> | undefined;
  onUnmounted(() => clearTimeout(timer));
  return () => {
    clearTimeout(timer);
    timer = setTimeout(action, delay);
  };
}
