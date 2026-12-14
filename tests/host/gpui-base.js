import { ElementKind, element } from "./elements.js";

export function h_flex() {
  return element(ElementKind.H_FLEX);
}
export function v_flex() {
  return element(ElementKind.V_FLEX);
}
export const HoverCard = { new: (id) => element(ElementKind.HOVER_CARD, id).id(id) };
