import { useParams } from 'react-router-dom';

/** The id in the address of the page, e.g. /books/12. */
export const useRouteId = (): number => Number(useParams().id);
