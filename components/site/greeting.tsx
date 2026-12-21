"use client";

import { useSyncExternalStore } from "react";

const never = () => () => {};
const greet = () => {
  const h = new Date().getHours();
  return h < 5 ? "Hello" : h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
};

/* Morning, afternoon or evening for the reader, not for the server. */
export function Greeting() {
  const word = useSyncExternalStore(never, greet, () => "Hello");
  return <>{word} 👋</>;
}
