const SVG_NS = "http://www.w3.org/2000/svg";

function createSVGElement(type: any, attributes: Record<string, string | number>) {
  const element = document.createElementNS(SVG_NS, type);
  for (let [key, value] of Object.entries(attributes)) {
    element.setAttribute(key, value.toString());
  }
  return element;
}

// Example: Draw a circle
// const circle = createSVGElement("circle", {
//   cx: 50,
//   cy: 50,
//   r: 20,
//   fill: "blue"
// });