import { parseXML } from './parser'

const xml = await fetch('/nyanyian_1.musicxml')
const xmlData = await xml.text()
const parsedXML = await parseXML(xmlData)
console.log(parsedXML)
// console.log(xmlData)
// console.log(JSON.stringify(parsedXML, null, 2))