import { createMeasureElement, createNoteElement, createSVG, createSVGElement, DEFAULT_ELEMENT_BOUND_WIDTH } from './drawer'
import { parseXML } from './parser'
import type { MeasureAttribute } from './types'

const xml = await fetch('/nyanyian_2.musicxml')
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

for (const parsedElement of parsedXML.elements) {
    if (parsedElement['measure-type'] === 'attribute') {
        const measureElement = createMeasureElement(
            parsedElement as MeasureAttribute, elementIndex * DEFAULT_ELEMENT_BOUND_WIDTH)
        elementsGroup.appendChild(measureElement)
        elementIndex++
    }
    else if (parsedElement['measure-type'] === 'note') {
        for (const note of createNoteElement(parsedXML.elements.at(0) as MeasureAttribute, parsedElement, elementIndex * DEFAULT_ELEMENT_BOUND_WIDTH)) {
            elementsGroup.appendChild(note)
            elementIndex++
        }
    }
}


console.log('Parsed XML:', parsedXML.elements)