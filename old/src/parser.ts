import xml2js, { parseString } from 'xml2js'
import { JianpuParsedNote, MeasureAttribute } from './types'

/**
 * Parse the MusicXML file and extract measures in its
 * original form and orders.
 * @returns {Array} Array of measures in their original order.
 */
async function getMeasures(xmlData: string) {
  const result = await xml2js.parseStringPromise(xmlData, {
    explicitChildren: true,
    preserveChildrenOrder: true,
    charsAsChildren: true
  })
  const partwise = result['score-partwise']
  const part = partwise['part'][0]
  const measures = part['measure']
  return measures
}

function convertToJianpu(
  step: string,
  alter: number,
  keyFifths: string,
  octave: string
): { jianpuBase: string, jianpuOctave: number } {
  let parsedOctave = parseInt(octave)
  const CIRCLE_OF_FIFTHS: Record<number, string> = {
    [-6]: 'F#',
    [-5]: 'C#',
    [-4]: 'G#',
    [-3]: 'D#',
    [-2]: 'A#',
    [-1]: 'F',
    0: 'C',
    1: 'G',
    2: 'D',
    3: 'A',
    4: 'E',
    5: 'B',
    6: 'F#',
  }
  const SEMITONES: Record<string, number> = {
    'C': 0,
    'C#': 1,
    'D': 2,
    'D#': 3,
    'E': 4,
    'F': 5,
    'F#': 6,
    'G': 7,
    'G#': 8,
    'A': 9,
    'A#': 10,
    'B': 11
  }

  // Calculate absolute pitch in semitones (including octave)
  const stepInSemitone = SEMITONES[step] + parseInt((alter ?? 0).toString())
  const absolutePitch = parsedOctave * 12 + stepInSemitone

  // Get key signature info
  let keyFifthsInAlphabet = CIRCLE_OF_FIFTHS[parseInt(keyFifths)]
  let keyFifthsInSemitone = SEMITONES[keyFifthsInAlphabet]

  console.log(`Step: ${step}, Alteration: ${alter}, Step in Semitones: ${stepInSemitone}`)

  // Transpose to C by subtracting the key offset
  let transposedAbsolutePitch = absolutePitch - keyFifthsInSemitone

  // Now extract the transposed value within an octave (0-11)
  // Using modulo to wrap around properly
  let transposedValue = ((transposedAbsolutePitch % 12) + 12) % 12

  // Calculate octave difference from the reference octave (usually octave 4 or 5)
  const referenceOctave = 4// Adjust based on your needs
  const referenceAbsolutePitch = referenceOctave * 12 // C4 = 48 semitones from C0
  const octaveDifference = Math.floor((transposedAbsolutePitch - referenceAbsolutePitch) / 12)

  console.log(`Absolute pitch: ${absolutePitch}, Transposed absolute: ${transposedAbsolutePitch}, Octave diff: ${octaveDifference}`)

  const JIANPU_BASE: Record<number, string> = {
    0: '1',
    1: '1' + '\u0338',
    2: '2',
    3: '2' + '\u0338',
    4: '3',
    5: '4',
    6: '4' + '\u0338',
    7: '5',
    8: '5' + '\u0338',
    9: '6',
    10: '6' + '\u0338',
    11: '7',
  }

  let jianpuBase = JIANPU_BASE[transposedValue]
  let jianpuOctave = 0 // 1 for 1 dot, -2 for 2 dots below, etc.
  if (octaveDifference < 0) {
    jianpuOctave = octaveDifference
  } else if (octaveDifference > 0) {
    jianpuOctave = octaveDifference
  }

  return {
    jianpuBase,
    jianpuOctave: jianpuOctave
  }
}

async function parseXML(xmlData: string) {

  const measures = await getMeasures(xmlData)

  let attribute: MeasureAttribute = {
    "beats": 0,
    "beat-type": 0,
    "divisions": 0,
    "key": ""
  }

  const notes: JianpuParsedNote[] = []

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
}


export { getMeasures, convertToJianpu }