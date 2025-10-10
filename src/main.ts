import { createBarLine, createMeasureElement, createNoteElement, createSVG, createSVGElement, DEFAULT_ELEMENT_BOUND_HEIGHT, DEFAULT_ELEMENT_BOUND_WIDTH } from './drawer'
import { parseXML } from './parser'
import type { JianpuParsedNote, MeasureAttribute } from './types'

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


const elementsGroup = createSVGElement('g', {
    transform: `translate(${paddingX}, ${paddingY})`
})
svg.appendChild(elementsGroup)

let currentAttribute: MeasureAttribute = parsedXML.elements[0] as MeasureAttribute; // first element should be attribute
let elementIndexX = 0
let elementIndexY = 0
let maxUnitCountInABar: number = 0;
let currentMeasureTotal: number = 0;

for (const parsedElement of parsedXML.elements) {
    if (parsedElement['measure-type'] === 'attribute') {
        const attribute = parsedElement as MeasureAttribute;
        currentAttribute = attribute
        maxUnitCountInABar = attribute.beats * attribute.divisions

        const measureElement = createMeasureElement(
            attribute, elementIndexX * DEFAULT_ELEMENT_BOUND_WIDTH)
        elementsGroup.appendChild(measureElement)
        elementIndexX++
    }
    else if (parsedElement['measure-type'] === 'note') {

        const {elements, durationPassed, elementsIndexXPassed} = createNoteElement(currentAttribute, parsedElement, elementIndexX * DEFAULT_ELEMENT_BOUND_WIDTH, elementIndexY * DEFAULT_ELEMENT_BOUND_HEIGHT);
        currentMeasureTotal += durationPassed;
        elementIndexX += elementsIndexXPassed
        for (const note of elements) {
            elementsGroup.appendChild(note)
        }
    }

    if (currentMeasureTotal >= maxUnitCountInABar && maxUnitCountInABar > 0) {
        elementsGroup.appendChild(createBarLine(
            elementIndexX * DEFAULT_ELEMENT_BOUND_WIDTH + (DEFAULT_ELEMENT_BOUND_WIDTH / 2),
            0,
            DEFAULT_ELEMENT_BOUND_HEIGHT
        ))
        elementIndexX++
        currentMeasureTotal = 0
    }
}


console.log('Parsed XML:', parsedXML.elements)