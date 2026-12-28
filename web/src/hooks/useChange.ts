import { useAction } from './useAction';

/** Like useAction, with "change": runs a call to the API and then loads the data of the screen again. */
export function useChange(reload: () => Promise<void>) {
  const action = useAction();
  const change = (call: () => Promise<unknown>): Promise<boolean> =>
    action.run(async () => {
      await call();
      await reload();
    });
  return { ...action, change };
}
