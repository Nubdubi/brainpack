import { useEffect, useState } from "react";
import { create } from "zustand";
import { QueryClientProvider } from "@tanstack/react-query";

const useStore = create(() => ({ ready: true }));

export function App() {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(useStore.getState().ready), []);
  return <QueryClientProvider client={{} as never}>{ready ? "Ready" : "Loading"}</QueryClientProvider>;
}
