import { useRoute } from 'vue-router';

/** The id in the address of the page, e.g. /books/12. */
export const useRouteId = (): number => Number(useRoute().params.id);
