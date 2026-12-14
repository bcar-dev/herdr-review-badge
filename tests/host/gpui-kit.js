import { ElementKind, element } from "./elements.js";

export class View {}
export function div() {
  return element(ElementKind.DIV);
}
