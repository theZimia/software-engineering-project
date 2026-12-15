// hooks/useApi.js
// A small reusable "custom hook" that loads data from the API for a page.
// It replaces the same loading / error / retry code that every page would
// otherwise repeat.
//
//   const { data, loading, error, reload, setData } = useApi(
//     () => menuApi.getFoods({ category }),   // 1) the request to make
//     [category]                              // 2) re-run it when these values change
//   );
//
//   loading : true while the request is running
//   error   : the error message (or '') when it failed
//   data    : what the API returned (the previous data is kept while reloading)
//   reload(): run the request again (for "Try again" buttons)
//   setData : change the data locally (e.g. after the admin edits a row)

import { useEffect, useState } from 'react';

export function useApi(request, inputs = []) {
  // `requestKey` identifies "which request is the current one". Loading is simply
  // "the stored answer belongs to an older request".
  const [state, setState] = useState({ requestKey: null, data: null, error: '' });
  const [reloadCount, setReloadCount] = useState(0);
  const requestKey = `${JSON.stringify(inputs)}#${reloadCount}`;

  useEffect(() => {
    let ignore = false; // set to true when a newer request replaced this one

    request().then(
      (data) => {
        if (!ignore) setState({ requestKey, data, error: '' });
      },
      (error) => {
        if (!ignore) setState((current) => ({ requestKey, data: current.data, error: error.message }));
      }
    );

    return () => {
      ignore = true; // the answer of an outdated request is thrown away
    };
  }, [requestKey]); // eslint-disable-line react-hooks/exhaustive-deps -- `request` is rebuilt every render; requestKey says when it really changed

  const loading = state.requestKey !== requestKey;

  return {
    data: state.data,
    loading,
    error: loading ? '' : state.error,
    reload: () => setReloadCount((count) => count + 1),
    setData: (updater) =>
      setState((current) => ({ ...current, data: typeof updater === 'function' ? updater(current.data) : updater })),
  };
}
