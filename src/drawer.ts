import type { JianpuParsedNote, MeasureAttribute, RehearsalMark } from "./types";

const SVG_NS = "http://www.w3.org/2000/svg";
const DEFAULT_ELEMENT_BOUND_WIDTH = 20;
const DEFAULT_ELEMENT_BOUND_HEIGHT = 50;

function createSVGElement(type: any, attributes: Record<string, string | number>) {
  const element = document.createElementNS(SVG_NS, type);
  for (let [key, value] of Object.entries(attributes)) {
    element.setAttribute(key, value.toString());
  }
  return element;
}

function createSVG(width: number, height: number) {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("width", width.toString());
  svg.setAttribute("height", height.toString());
  return svg;
}

function createEightNoteLine(boundsWidth: number, boundsHeight: number) {
  return createSVGElement('line', {
    x1: 0,
    y1: boundsHeight / 2 - 21,
    x2: boundsWidth,
    y2: boundsHeight / 2 - 21,
    stroke: 'black',
    'stroke-width': 1
  })
}

function createSixteenthNoteLine(boundsWidth: number, boundsHeight: number) {
  const group = createSVGElement('g', {})
  const line1 = createEightNoteLine(boundsWidth, boundsHeight)
  const line2 = createSVGElement('line', {
    x1: 0,
    y1: boundsHeight / 2 - 18,
    x2: boundsWidth,
    y2: boundsHeight / 2 - 18,
    stroke: 'black',
    'stroke-width': 1
  })
  group.appendChild(line1)
  group.appendChild(line2)
  return group
}

function createNoteLine(group: SVGGElement, type: string, boundsWidth: number, boundsHeight: number) {
  if (type === 'eighth') {
    group.appendChild(createEightNoteLine(boundsWidth, boundsHeight))
  } else if (type === '16th') {
    group.appendChild(createSixteenthNoteLine(boundsWidth, boundsHeight))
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

  const g2 = createSVGElement('g', {
    transform: `translate(${x}, ${y}) scale(0.8)`
  })

  const bounds = createSVGElement('rect', {
    x: 0,
    y: 0,
    width: boundsWidth,
    height: boundsHeight,
    fill: 'none',
  })

  const g = createSVGElement('g', {
    transform: `translate(${boundsWidth / 3 * 2}, ${y})`
  })

  const beatsElement = createSVGElement('text', {
    x: boundsWidth / 4,
    y: boundsHeight / 4,
    'font-size': 11,
    'font-family': 'Arial',
    'font-weight': 'bold',
    fill: 'black',
    'text-anchor': 'middle',
    'dominant-baseline': 'middle'
  })
  beatsElement.textContent = `${beats}`

  const divider = createSVGElement('line', {
    x1: boundsWidth / 10,
    y1: boundsHeight / 10 * 8,
    x2: boundsWidth / 10 * 9,
    y2: boundsHeight / 10 * 2,
    stroke: 'black',
    'stroke-width': 1
  })

  const beatTypeElement = createSVGElement('text', {
    x: boundsWidth / 4 * 3,
    y: boundsHeight / 4 * 3,
    'font-size': 11,
    'font-family': 'Arial',
    'font-weight': 'bold',
    fill: 'black',
    'text-anchor': 'middle',
    'dominant-baseline': 'middle'
  })
  beatTypeElement.textContent = `${beatType}`

  g.appendChild(bounds)
  g.appendChild(beatsElement)
  g.appendChild(divider)
  g.appendChild(beatTypeElement)
  g2.appendChild(g)

  return g2
}

function translateNoteTypeIntoBeatsType(type: string): number {
  switch (type) {
    case 'whole':
      return 1;
    case 'half':
      return 2;
    case 'quarter':
      return 4;
    case 'eighth':
      return 8;
    case '16th':
      return 16;
    default:
      return 4;
  }
}

function createNoteElement(
  attribute: MeasureAttribute,
  element: JianpuParsedNote,
  originalElementArray: JianpuParsedNote[] = [],
  x: number = 0,
  y: number = 0,
  elementIndexX: number = 0,
  elementIndexY: number = 0,
  boundsWidth: number = DEFAULT_ELEMENT_BOUND_WIDTH,
  boundsHeight: number = DEFAULT_ELEMENT_BOUND_HEIGHT,
): { elements: HTMLElement[], durationPassed: number, elementsIndexXPassed: number } {
  const jianpuNumber = element.jianpuNumber
  const octave = element.octave
  const dot = element.dot
  const slash = element.slash
  const type = element.type
  let currentX = x

  const groups: HTMLElement[] = []

  // when note is a rest
  if (element.noteOrRest === 'rest') {
    console.log('rest found')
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
    jianpuElement.textContent = `0`

    g.appendChild(bounds)
    g.appendChild(jianpuElement)
    groups.push(g)
  }
  // when note is tied to next note, skip the next note drawing
  else if (element.tied === 'continue' || element.tied === 'stop') {
    const bounds = createSVGElement('rect', {
      x: 0,
      y: 0,
      width: boundsWidth,
      height: boundsHeight,
      fill: 'none',
    })
    const group = createSVGElement('g', {
      transform: `translate(${x}, ${y})`
    })
    const dotElement = createSVGElement('circle', {
      cx: boundsWidth / 2,
      cy: boundsHeight / 2 * 1.3,
      r: 1,
      fill: 'black'
    })
    group.appendChild(bounds)
    group.appendChild(dotElement)
    groups.push(group)

    // draw lines above the number for note type
    groups.push(createNoteLine(group, type, boundsWidth, boundsHeight) || group)
  }
  // when note is a normal note
  else {
    // create bounds and group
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
        y1: (boundsHeight / 4) * 2.5,
        x2: (boundsWidth / 4) * 3,
        y2: (boundsHeight / 4),
        stroke: 'black',
        'stroke-width': 1
      })
      g.appendChild(slashElement)
    }

    if (octave !== undefined) {
      const octaveOffsetY = octave > 0 ? -12 : 10
      const octaveElement = createSVGElement('circle', {
        cx: boundsWidth / 2,
        cy: boundsHeight / 2 + octaveOffsetY,
        r: 1.3,
        fill: 'black'
      })
      g.appendChild(octaveElement)
    }

    // draw lines above the number for note type
    groups.push(createNoteLine(g, type, boundsWidth, boundsHeight) || g)
  }

  currentX += boundsWidth
  elementIndexX++

  // if current note has a modification
  if (element.timeModification) {
    const prevNote = originalElementArray.find((e) => e.index === element.index - 1)
    const nextNote = originalElementArray.find((e) => e.index === element.index + 1)


    if (prevNote && prevNote.timeModification && nextNote && nextNote.timeModification) {
      const actualNotes = element.timeModification.actualNotes
      const normalNotes = element.timeModification.normalNotes

      // add number above lines
      const bounds = createSVGElement('rect', {
        x: 0,
        y: 0,
        width: boundsWidth,
        height: boundsHeight,
        fill: 'none',
      })
      const group = createSVGElement('g', {
        transform: `translate(${currentX - boundsWidth}, ${y})`
      })

      const textElement = createSVGElement('text', {
        x: boundsWidth / 2,
        y: boundsHeight / 10,
        'font-size': 10,
        'font-family': 'Arial',
        fill: 'black',
        'text-anchor': 'middle',
        'dominant-baseline': 'middle',
        stroke: 'white',
        'stroke-width': 3,
        'paint-order': 'stroke fill'
      })
      textElement.textContent = `${actualNotes}`

      group.appendChild(bounds)
      group.appendChild(textElement)
      groups.push(group)
    }
  }


  // if current not type is not same as beat type, add dots
  if (attribute["beat-type"] > translateNoteTypeIntoBeatsType(type)) {
    const group = createSVGElement('g', {
      transform: `translate(${currentX}, ${y})`
    })
    const dotElement = createSVGElement('circle', {
      cx: boundsWidth / 2,
      cy: boundsHeight / 2 * 1.3,
      r: 1,
      fill: 'black'
    })
    group.appendChild(dotElement)
    groups.push(group)
    currentX += boundsWidth
    elementIndexX++
  }

  // check for extended notes
  if (dot) {
    const bounds = createSVGElement('rect', {
      x: 0,
      y: 0,
      width: boundsWidth,
      height: boundsHeight,
      fill: 'none',
    })
    const group = createSVGElement('g', {
      transform: `translate(${currentX}, ${y})`
    })
    const dotElement = createSVGElement('circle', {
      cx: boundsWidth / 2,
      cy: boundsHeight / 2 * 1.3,
      r: 1,
      fill: 'black'
    })

    const lines = createNoteLine(group, getSubnoteType(type) || type, boundsWidth, boundsHeight)
    group.appendChild(bounds)
    group.appendChild(dotElement)
    group.appendChild(lines || createSVGElement('g', {}))
    groups.push(group)
    currentX += boundsWidth
    elementIndexX++
  }


  // if note has fermata
  if (element.fermata) {
    const fermataGroup = createSVGElement('g', {
      transform: `translate(${currentX}, ${y - 6})` // position above note
    })

    const path = createSVGElement('path', {
      d: 'M7.50024 5.19543C8.25068 5.19557 8.84974 5.78058 8.84985 6.49036C8.84985 7.20023 8.25074 7.78514 7.50024 7.78528C6.74962 7.78528 6.15063 7.20031 6.15063 6.49036C6.15075 5.78049 6.74969 5.19543 7.50024 5.19543ZM7.50024 0.214966C11.1606 0.215133 14.1056 3.73088 14.7571 7.76477C14.7048 7.7766 14.6305 7.78526 14.5481 7.78528C14.4572 7.78528 14.3687 7.77619 14.3059 7.76086C14.2869 7.75622 14.2736 7.75003 14.2639 7.74622C13.4578 4.83402 11.3668 2.04419 7.50024 2.04407C3.63346 2.04407 1.54171 4.83392 0.735596 7.74622C0.725877 7.75002 0.712483 7.75626 0.693604 7.76086C0.630842 7.77615 0.543128 7.78526 0.452393 7.78528C0.369661 7.78528 0.294766 7.77668 0.242432 7.76477C0.893865 3.73076 3.8397 0.214966 7.50024 0.214966Z',
      fill: 'black',
      stroke: 'white',
      'stroke-width': 0.1,
    })


    // const fermataScaled = createSVGElement('g', {
    //   transform: `scale(0.25) translate(0, 0)` // scale down and center
    // })

    // const fermataPath2 = createSVGElement('path', {
    //   d: 'M 15,467.36218 C 35,332.36218 130,212.36218 250,212.36218 C 370,212.36218 465,332.36218 485,467.36218 C 486,472.36218 461,472.36218 460,467.36218 C 435,372.36218 370,282.36218 250,282.36218 C 130,282.36218 65,372.36218 40,467.36218 C 39,472.36218 14,472.36218 15,467.36218 z',
    //   transform: 'matrix(0.117858,0,0,0.117873,-70, -50)',
    //   fill: 'black'
    // })

    // const dot = createSVGElement('circle', {
    //   cx: currentX,
    //   cy: y,
    //   r: 7,
    //   fill: 'black',
    //   transform: 'translate(-421, -50) scale(1)'
    // })

    // fermataScaled.appendChild(dot)
    // fermataScaled.appendChild(fermataPath2)
    // fermataGroup.appendChild(fermataScaled)

    fermataGroup.appendChild(path)
    groups.push(fermataGroup)
  }


  return { elements: groups, durationPassed: element.duration, elementsIndexXPassed: elementIndexX }
}

function createBarLine(x: number, y: number, boundsWidth: number, boundsHeight: number) {
  const g = createSVGElement('g', {
    transform: `translate(${x - (boundsWidth / 2)}, ${y})`
  })
  g.appendChild(
    createSVGElement('line', {
      x1: boundsWidth / 2,
      y1: boundsHeight / 4,
      x2: boundsWidth / 2,
      y2: boundsHeight - (boundsHeight / 4),
      stroke: 'black',
      'stroke-width': 1
    }))
  return g
}

function createRehearsalMarkElement(
  element: RehearsalMark,
  x: number,
  y: number,
  elementIndexX: number = 0,
  elementIndexY: number = 0,
  boundsWidth: number = DEFAULT_ELEMENT_BOUND_WIDTH,
  boundsHeight: number = DEFAULT_ELEMENT_BOUND_HEIGHT,
): { element: SVGGElement, elementIndexXPassed: number } {
  const mark = element.mark
  const bounds = createSVGElement('rect', {
    x: 0,
    y: 0,
    width: boundsWidth * 3,
    height: boundsHeight,
    fill: 'none',
  })

  const g = createSVGElement('g', {
    transform: `translate(${x}, ${y})`
  })

  const markElement = createSVGElement('text', {
    x: boundsWidth * 3 / 2,
    y: boundsHeight / 2,
    'font-size': 14,
    'font-family': 'Arial',
    fill: 'black',
    'font-style': 'italic',
    'text-anchor': 'middle',
    'dominant-baseline': 'middle'
  })
  markElement.textContent = `Koor :`
  elementIndexX += 3

  g.appendChild(bounds)
  g.appendChild(markElement)

  return { element: g, elementIndexXPassed: elementIndexX }
}

export { createSVG, createSVGElement, SVG_NS, createMeasureElement, createNoteElement, createBarLine, createRehearsalMarkElement, DEFAULT_ELEMENT_BOUND_HEIGHT, DEFAULT_ELEMENT_BOUND_WIDTH };