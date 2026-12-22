// Minimal type for the one react-dom function the prototype uses.
declare module "react-dom" {
  import type { ReactNode, ReactPortal } from "react";
  export function flushSync<R>(fn: () => R): R;
  export function createPortal(children: ReactNode, container: Element | DocumentFragment): ReactPortal;
}
