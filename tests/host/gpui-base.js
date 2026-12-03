import { element } from "./elements.js";

export function h_flex() {
  return element("h_flex");
}
export function v_flex() {
  return element("v_flex");
}
export const HoverCard = { new: (id) => element("HoverCard", id).id(id) };
