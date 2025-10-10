import { createSVG, createSVGElement } from './drawer'
import { parseXML } from './parser'

const xml = await fetch('/nyanyian_1.musicxml')
const xmlData = await xml.text()
const parsedXML = parseXML(xmlData)

const svg = createSVG(800, 600)
const svgContainer = document.getElementById('jianpu')
if (svgContainer) {
  svgContainer.appendChild(svg)
}

const shape = createSVGElement('circle', {
  cx: 50,
  cy: 50,
  r: 20,
})
svg.appendChild(shape)

console.log('Parsed XML:', parsedXML.elements.at(0))