import { getMeasures } from "./parser.ts";
import fs from 'fs';

const xmlData = fs.readFileSync('nyanyian_1.musicxml', 'utf-8')

const measures = await getMeasures(xmlData)

const firstMeasure = measures[0]

type MeasureAttribute = {
  "beats": number,
  "beat-type": number,
  "divisions": number,
  "key": string // represented as circle of fifths
}

const attribute: MeasureAttribute = {
  "beats": 0,
  "beat-type": 0,
  "divisions": 0,
  "key": ""
}

type JianpuParsedMeasure = {
  step: string
  alter: number
  duration: number
  type: string
  notations: string
}

const elements = firstMeasure.$$
// console.log(elements)

for (const element of elements) {
  if (element['#name'] === 'attributes') {
    if (element.divisions) {
      const divisions = element.divisions
      attribute.divisions = divisions
    }
    if (element.key?.fifths) {
      const key = element.key[0].fifths[0]._
      attribute.key = key
    }
    if (element.time[0].beats[0] && element.time[0]["beat-type"][0]) {
      const beat = element.time[0].beats[0]._
      const beatType = element.time[0]["beat-type"][0]._
      attribute.beats = beat
      attribute["beat-type"] = beatType
    }
  }
}