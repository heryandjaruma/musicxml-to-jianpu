import type { JianpuParsedNote, MeasureAttribute } from "./types";

const SVG_NS = "http://www.w3.org/2000/svg";
const DEFAULT_ELEMENT_BOUND_WIDTH = 16;
const DEFAULT_ELEMENT_BOUND_HEIGHT = 16;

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

function createEightNoteLine(boundsWidth: number) {
  return createSVGElement('line', {
    x1: 0,
    y1: -4,
    x2: boundsWidth,
    y2: -4,
    stroke: 'black',
    'stroke-width': 1
  })
}

function createSixteenthNoteLine(boundsWidth: number) {
  const group = createSVGElement('g', {})
  const line1 = createEightNoteLine(boundsWidth)
  const line2 = createSVGElement('line', {
    x1: 0,
    y1: -6,
    x2: boundsWidth,
    y2: -6,
    stroke: 'black',
    'stroke-width': 1
  })
  group.appendChild(line1)
  group.appendChild(line2)
  return group
}

function createNoteLine(group: SVGGElement, type: string, boundsWidth: number) {
  if (type === 'eighth') {
    group.appendChild(createEightNoteLine(boundsWidth))
  } else if (type === '16th') {
    group.appendChild(createSixteenthNoteLine(boundsWidth))
  }
  return null
}

function getSubnoteType(type: string) {
  if (type === 'quarter') {
    return 'eighth'
  }
  if (type === 'eighth') {
    return '16th'
  }
}

function createMeasureElement(
  element: any,
  x: number = 0,
  y: number = 0,
  boundsWidth: number = DEFAULT_ELEMENT_BOUND_WIDTH,
  boundsHeight: number = DEFAULT_ELEMENT_BOUND_HEIGHT,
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

function createNoteElement(
  element: JianpuParsedNote,
  x: number = 0,
  y: number = 0,
  boundsWidth: number = DEFAULT_ELEMENT_BOUND_WIDTH,
  boundsHeight: number = DEFAULT_ELEMENT_BOUND_HEIGHT
): {elements: HTMLElement[], durationPassed: number} {
  const jianpuNumber = element.jianpuNumber
  const octave = element.octave
  const dot = element.dot
  const slash = element.slash
  const type = element.type

  const groups: HTMLElement[] = []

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

  const jianpuElement = createSVGElement('text', {
    x: boundsWidth / 2,
    y: boundsHeight / 2,
    'font-size': 16,
    'font-family': 'Arial',
    fill: 'black',
    'text-anchor': 'middle',
    'dominant-baseline': 'middle'
  })
  jianpuElement.textContent = `${jianpuNumber}`

  g.appendChild(bounds)
  g.appendChild(jianpuElement)

  if (slash) {
    const slashElement = createSVGElement('line', {
      x1: (boundsWidth / 4),
      y1: (boundsHeight / 4) * 3.5,
      x2: (boundsWidth / 4) * 3.2,
      y2: (boundsHeight / 4) - 4,
      stroke: 'black',
      'stroke-width': 1
    })
    g.appendChild(slashElement)
  }

  if (octave !== undefined) {
    const octaveOffsetY = octave > 0 ? -10 : 10
    const octaveElement = createSVGElement('circle', {
      cx: boundsWidth / 2,
      cy: boundsHeight / 2 + octaveOffsetY,
      r: 1.2,
      fill: 'black'
    })
    g.appendChild(octaveElement)
  }

  // draw lines above the number for note type
  groups.push(createNoteLine(g, type, boundsWidth) || g)


  // check for extended notes
  if (dot) {
    const group = createSVGElement('g', {
      transform: `translate(${x + boundsWidth}, ${y})`
    })
    const dotElement = createSVGElement('circle', {
      cx: boundsWidth / 2,
      cy: boundsHeight / 2 * 1.5,
      r: 1,
      fill: 'black'
    })

    const lines = createNoteLine(group, getSubnoteType(type) || type, boundsWidth)

    group.appendChild(dotElement)
    group.appendChild(lines || createSVGElement('g', {}))
    groups.push(group)
  }

  return { elements: groups, durationPassed: element.duration}
}

function createBarLine(x: number, y: number, height: number) {
  return createSVGElement('line', {
    x1: x,
    y1: y,
    x2: x,
    y2: y + height,
    stroke: 'black',
    'stroke-width': 1
  })
}

export { createSVG, createSVGElement, SVG_NS, createMeasureElement, createNoteElement, createBarLine, DEFAULT_ELEMENT_BOUND_HEIGHT, DEFAULT_ELEMENT_BOUND_WIDTH };