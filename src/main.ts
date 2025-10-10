import { createMeasureElement, createNoteElement, createSVG, createSVGElement, DEFAULT_ELEMENT_BOUND_WIDTH } from './drawer'
import { parseXML } from './parser'

const xml = await fetch('/nyanyian_1.musicxml')
const xmlData = await xml.text()
const parsedXML = parseXML(xmlData)

const svg = createSVG(800, 600)
const svgContainer = document.getElementById('jianpu')
if (svgContainer) {
  svgContainer.appendChild(svg)
}

// const shape = createSVGElement('circle', {
//   cx: 50,
//   cy: 50,
//   r: 20,
// })
// svg.appendChild(shape)

const paddingX = 10
const paddingY = 10
let elementIndex = 0

const elementsGroup = createSVGElement('g', {
    transform: `translate(${paddingX}, ${paddingY})`
})
svg.appendChild(elementsGroup)
const measureElement = createMeasureElement(parsedXML.elements.at(0), elementIndex * DEFAULT_ELEMENT_BOUND_WIDTH)
elementsGroup.appendChild(measureElement)
elementIndex++

const noteElement = createNoteElement(parsedXML.elements.at(3), elementIndex * DEFAULT_ELEMENT_BOUND_WIDTH)
elementsGroup.appendChild(noteElement)

console.log('Parsed XML:', parsedXML.elements)