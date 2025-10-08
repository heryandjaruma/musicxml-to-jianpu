import { convertToJianpu, getMeasures } from "./parser.ts";
import fs from 'fs';

const xmlData = fs.readFileSync('nyanyian_2.musicxml', 'utf-8')

const measures = await getMeasures(xmlData)

const firstMeasure = measures[2]

type MeasureAttribute = {
  "beats": number,
  "beat-type": number,
  "divisions": number,
  "key": string // represented as circle of fifths
}

let attribute: MeasureAttribute = {
  "beats": 0,
  "beat-type": 0,
  "divisions": 0,
  "key": ""
}


const elements = firstMeasure.$$

const notes: JianpuParsedNote[] = []

type JianpuParsedNote = {
  type: string
  jianpuNumber: string
  index: number
  octave?: number
  dot?: boolean
}

let elementIndex = 0
for (const measure of measures) {
  for (const element of measure.$$) {
    if (element['#name'] === 'attributes') {
      if (element.divisions) {
        attribute.divisions = element.divisions[0]._;
      }
      if (element.key?.[0]?.fifths) {
        attribute.key = element.key[0].fifths[0]._;
      }
      if (element.time?.[0]?.beats?.[0] && element.time[0]["beat-type"]?.[0]) {
        attribute.beats = element.time[0].beats[0]._;
        attribute["beat-type"] = element.time[0]["beat-type"][0]._;
      }
    }
    else if (element['#name'] === 'note') {
      let note: JianpuParsedNote = {
        type: "",
        jianpuNumber: "",
        index: 0
      };
      if (element.type) {
        const type = element.type[0]._
        note.type = type
      }
      if (element.dot) {
        console.log('dot found')
        note.dot = true
      }
      if (element.pitch) {
        const step = element.pitch[0].step[0]._
        const alter = element.pitch[0].alter?.[0]._ || '0'
        const octave = element.pitch[0].octave[0]._

        const { jianpuBase, jianpuOctave } = convertToJianpu(step, alter, attribute.key, octave)
        note.jianpuNumber = jianpuBase
        jianpuOctave && (note.octave = jianpuOctave)
      }
      note.index = elementIndex
      notes.push(note)
      elementIndex += 1
    }
  }
}

console.log(notes)