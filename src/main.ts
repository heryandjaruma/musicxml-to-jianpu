import { createBarLine, createMeasureElement, createNoteElement, createRehearsalMarkElement, createSVG, createSVGElement, DEFAULT_ELEMENT_BOUND_HEIGHT, DEFAULT_ELEMENT_BOUND_WIDTH } from './drawer'
import { parseXML } from './parser'
import type { Barline, JianpuParsedNote, MeasureAttribute, RehearsalMark } from './types'
import './style.css'

const xml = await fetch('/nyanyian_3.musicxml')
const xmlData = await xml.text()
const parsedXML = parseXML(xmlData)

const CONTAINER_WIDTH = 38 * DEFAULT_ELEMENT_BOUND_WIDTH
const CONTAINER_HEIGHT = 600
const svg = createSVG(CONTAINER_WIDTH, CONTAINER_HEIGHT)
const svgContainer = document.getElementById('jianpu')
if (svgContainer) {
  svgContainer.appendChild(svg)
}

const elementsGroup = createSVGElement('g', {
})
svg.appendChild(elementsGroup)

let currentAttribute: MeasureAttribute = parsedXML.elements[0] as MeasureAttribute; // first element should be attribute
let elementIndexX = 0
let elementIndexY = 0
let maxUnitCountInABar: number = 0;
let currentMeasureTotal: number = 0;

for (const parsedElement of parsedXML.elements) {
  if (parsedElement['measure-type'] === 'rehearsal') {
    const rehearsalElement = parsedElement as RehearsalMark

    // draw rehearsal mark only for "chorus"
    if (rehearsalElement.mark.toLowerCase() === 'chorus') {
      const { element, elementIndexXPassed } = createRehearsalMarkElement(
        rehearsalElement,
        elementIndexX * DEFAULT_ELEMENT_BOUND_WIDTH,
        elementIndexY * DEFAULT_ELEMENT_BOUND_HEIGHT,
        elementIndexX,
        elementIndexY,
        DEFAULT_ELEMENT_BOUND_WIDTH,
        DEFAULT_ELEMENT_BOUND_HEIGHT,
      )
      elementsGroup.appendChild(element)
      elementIndexX = elementIndexXPassed
    }
    if (rehearsalElement.mark.toLowerCase() === 'fine') {
      const { element } = createRehearsalMarkElement( // ignore elementIndexXPassed
        rehearsalElement,
        elementIndexX * DEFAULT_ELEMENT_BOUND_WIDTH - DEFAULT_ELEMENT_BOUND_WIDTH ,
        elementIndexY * DEFAULT_ELEMENT_BOUND_HEIGHT - 13,
        elementIndexX,
        elementIndexY,
        DEFAULT_ELEMENT_BOUND_WIDTH,
        DEFAULT_ELEMENT_BOUND_HEIGHT,
        12
      )
      elementsGroup.appendChild(element)
    }
    if (rehearsalElement.mark.toLowerCase() === 'intro') {
      const { element } = createRehearsalMarkElement( // ignore elementIndexXPassed
        rehearsalElement,
        elementIndexX * DEFAULT_ELEMENT_BOUND_WIDTH - DEFAULT_ELEMENT_BOUND_WIDTH ,
        elementIndexY * DEFAULT_ELEMENT_BOUND_HEIGHT - 13,
        elementIndexX,
        elementIndexY,
        DEFAULT_ELEMENT_BOUND_WIDTH,
        DEFAULT_ELEMENT_BOUND_HEIGHT,
        12
      )
      elementsGroup.appendChild(element)
    }
  }

  if (parsedElement['measure-type'] === 'attribute') {
    const attribute = parsedElement as MeasureAttribute;
    currentAttribute = attribute
    maxUnitCountInABar = attribute.beats * attribute.divisions

    const measureElement = createMeasureElement(
      attribute,
      elementIndexX * DEFAULT_ELEMENT_BOUND_WIDTH,
      elementIndexY * DEFAULT_ELEMENT_BOUND_HEIGHT,)
    elementsGroup.appendChild(measureElement)
    elementIndexX += 2
  }
  else if (parsedElement['measure-type'] === 'note') {

    const { elements, durationPassed, elementsIndexXPassed } = createNoteElement(currentAttribute, parsedElement, parsedXML.elements as JianpuParsedNote[], elementIndexX * DEFAULT_ELEMENT_BOUND_WIDTH, elementIndexY * DEFAULT_ELEMENT_BOUND_HEIGHT);
    currentMeasureTotal += durationPassed;
    elementIndexX += elementsIndexXPassed
    for (const note of elements) {
      elementsGroup.appendChild(note)
    }
  }

  // draw bar line
  if (parsedElement['measure-type'] === 'barline') {
    const barline = parsedElement as Barline
    // ignore dashed barline
    if (barline)

    elementsGroup.appendChild(createBarLine(
      elementIndexX * DEFAULT_ELEMENT_BOUND_WIDTH + (DEFAULT_ELEMENT_BOUND_WIDTH / 2),
      elementIndexY * DEFAULT_ELEMENT_BOUND_HEIGHT,
      DEFAULT_ELEMENT_BOUND_WIDTH,
      DEFAULT_ELEMENT_BOUND_HEIGHT
    ))
    elementIndexX++
    currentMeasureTotal = 0
  }

  // new line if exceed width
  if ((elementIndexX + 1) * DEFAULT_ELEMENT_BOUND_WIDTH > CONTAINER_WIDTH) {
    elementIndexX = 0
    elementIndexY++
    // reset current attribute to first attribute
    currentAttribute = parsedXML.elements[0] as MeasureAttribute;
    maxUnitCountInABar = currentAttribute.beats * currentAttribute.divisions
    currentMeasureTotal = 0
  }
}


console.log('Parsed XML:', parsedXML.elements)