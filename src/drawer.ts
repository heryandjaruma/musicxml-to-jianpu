const SVG_NS = "http://www.w3.org/2000/svg";
const DEFAULT_ELEMENT_BOUND_WIDTH = 50;
const DEFAULT_ELEMENT_BOUND_HEIGHT = 30;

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

function createSVG(width: number, height: number) {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("width", width.toString());
  svg.setAttribute("height", height.toString());
  return svg;
}

function createMeasureElement(
  element: any,
  x: number = 0, 
  y: number = 0,
  boundsWidth: number = DEFAULT_ELEMENT_BOUND_WIDTH,
  boundsHeight: number = DEFAULT_ELEMENT_BOUND_HEIGHT
) {
  const beats = element.beats
  const beatType = element['beat-type']

  const bounds = createSVGElement('rect', {
    x: 0,
    y: 0,
    width: boundsWidth,
    height: boundsHeight,
    fill: 'none',
  })

  const g = createSVGElement('g', {
    transform: `translate(${x}, ${y})`
  })

  const beatsElement = createSVGElement('text', {
    x: 0,
    y: 0,
    'font-size': 10,
    'font-family': 'Arial',
    fill: 'black',
    'text-anchor': 'middle',
    'dominant-baseline': 'middle'
  })
  beatsElement.textContent = `${beats}`

  const divider = createSVGElement('line', {
    x1: -2,
    y1: 12,
    x2: 8,
    y2: 0,
    stroke: 'black',
    'stroke-width': 1
  })

  const beatTypeElement = createSVGElement('text', {
    x: 6,
    y: 12,
    'font-size': 10,
    'font-family': 'Arial',
    fill: 'black',
    'text-anchor': 'middle',
    'dominant-baseline': 'middle'
  })
  beatTypeElement.textContent = `${beatType}`

  g.appendChild(bounds)
  g.appendChild(beatsElement)
  g.appendChild(divider)
  g.appendChild(beatTypeElement)

  return g
}

export { createSVG, createSVGElement, SVG_NS, createMeasureElement };