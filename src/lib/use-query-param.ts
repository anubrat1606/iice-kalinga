"use client";

import * as React from "react";

/**
 * On mount, read a URL query param (default `q`) and push it into a setter —
 * used so a global-search deep-link (e.g. /admin/students?q=Ananya) pre-fills a
 * manager's search box. Runs client-side only (no SSR hydration mismatch).
 */
export function useQueryParamInit(setValue: (v: string) => void, key = "q") {
  React.useEffect(() => {
    const v = new URLSearchParams(window.location.search).get(key);
    if (v) setValue(v);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
