import { h, Fragment } from './react';

export { Fragment };
export function jsx(type: any, props: any) {
  return h(type, props);
}
export const jsxs = jsx;
export const jsxDEV = jsx;
