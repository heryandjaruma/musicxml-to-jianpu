import { XMLParser } from 'fast-xml-parser'
import type { Barline, JianpuParsedNote, MeasureAttribute, RehearsalMark } from './types'

/**
 * Parse the MusicXML file and extract measures in its
 * original form and orders.
 * @returns {Array} Array of measures in their original order.
 */
function getMeasures(xmlData: string) {
  const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: '@_',
    textNodeName: '#text',
    parseTagValue: false
  })

  const result = parser.parse(xmlData)
  const partwise = result['score-partwise']
  const part = partwise['part']
  const measures = Array.isArray(part.measure) ? part.measure : [part.measure]
  return measures
}

function convertToJianpu(
  step: string,
  alter: number,
  keyFifths: string,
  octave: string
): { jianpuBase: string, jianpuOctave: number, slashed: boolean } {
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

  const stepInSemitone = SEMITONES[step] + parseInt((alter ?? 0).toString())
  const absolutePitch = parsedOctave * 12 + stepInSemitone

  let keyFifthsInAlphabet = CIRCLE_OF_FIFTHS[parseInt(keyFifths)]
  let keyFifthsInSemitone = SEMITONES[keyFifthsInAlphabet]

  let transposedAbsolutePitch = absolutePitch - keyFifthsInSemitone
  let transposedValue = ((transposedAbsolutePitch % 12) + 12) % 12

  const referenceOctave = 4
  const referenceAbsolutePitch = referenceOctave * 12
  const octaveDifference = Math.floor((transposedAbsolutePitch - referenceAbsolutePitch) / 12)

  const JIANPU_BASE: Record<number, string> = {
    0: '1',
    1: '1',
    2: '2',
    3: '2',
    4: '3',
    5: '4',
    6: '4',
    7: '5',
    8: '5',
    9: '6',
    10: '6',
    11: '7',
  }
  const SLASH_FOR = [1, 3, 6, 8, 10] // semitone index that should have a slash

  let jianpuBase = JIANPU_BASE[transposedValue]
  let jianpuOctave = 0
  if (octaveDifference < 0) {
    jianpuOctave = octaveDifference
  } else if (octaveDifference > 0) {
    jianpuOctave = octaveDifference
  }

  return {
    jianpuBase,
    jianpuOctave: jianpuOctave,
    slashed: SLASH_FOR.includes(transposedValue)
  }
}

function parseXML(xmlData: string): { elements: (JianpuParsedNote | MeasureAttribute | RehearsalMark | Barline)[] } {
  const measures = getMeasures(xmlData)

  const attribute: MeasureAttribute = {
    "measure-type": "attribute",
    "beats": 0,
    "beat-type": 0,
    "divisions": 0,
    "key": "",
    index: 0
  }

  const parsedElements: (JianpuParsedNote | MeasureAttribute | RehearsalMark | Barline)[] = []
  let elementIndex = 0

  for (const measure of measures) {
    // Process attributes
    if (measure.attributes) {
      const attrs = measure.attributes
      if (attrs.divisions) {
        attribute.divisions = attrs.divisions
      }
      if (attrs.key?.fifths) {
        attribute.key = attrs.key.fifths
      }
      if (attrs.time?.beats && attrs.time['beat-type']) {
        attribute.beats = attrs.time.beats
        attribute['beat-type'] = attrs.time['beat-type']
      }
      attribute.index = elementIndex
      parsedElements.push(attribute)
      elementIndex += 1
    }

    // Process directions
    if (measure.direction) {
      const directions = Array.isArray(measure.direction) ? measure.direction : [measure.direction]

      for (const direction of directions) {

        // rehearsal mark (intro, chorus, etc)
        if (direction['direction-type']?.rehearsal) {
          const rehearsalMark: RehearsalMark = {
            "measure-type": "rehearsal",
            mark: direction['direction-type'].rehearsal['#text'],
            index: elementIndex
          }
          parsedElements.push(rehearsalMark)
          elementIndex += 1
        }

        // fine
        else if (direction['direction-type']?.words) {
          const words = direction['direction-type'].words
          if (words && typeof words === 'string' && words.toLowerCase() === 'fine') {
            const rehearsalMark: RehearsalMark = {
              "measure-type": "rehearsal",
              mark: words,
              index: elementIndex
            }
            parsedElements.push(rehearsalMark)
            elementIndex += 1
          }
        }
      }
    }

    // Process notes
    if (measure.note) {
      const noteElements = Array.isArray(measure.note) ? measure.note : [measure.note]

      for (const element of noteElements) {
        let note: JianpuParsedNote = {
          "measure-type": "note",
          noteOrRest: "rest",
          duration: 0,
          type: "",
          jianpuNumber: "",
          index: 0
        }

        // check modification
        if (element['time-modification']) {
          const tm = element['time-modification']
          if (tm['actual-notes'] && tm['normal-notes']) {
            note.timeModification = {
              actualNotes: parseInt(tm['actual-notes']),
              normalNotes: parseInt(tm['normal-notes'])
            }
          }
        }

        // check if a rest
        if (element.rest === '') {
          note.noteOrRest = 'rest'
        } else {
          note.noteOrRest = 'note'
        }

        // assign duration
        if (element.duration) {
          note.duration = parseInt(element.duration)
        }

        // check note type (whole, half, quarter, etc)
        if (element.type) {
          note.type = element.type
        }

        // check if note is extended
        if (element.dot !== undefined) {
          note.dot = true
        }

        // check if a note has fermata
        if (element.notations?.fermata) {
          note.fermata = true
        }

        // check if note is tied
        if (element.tie) {
          note.tied = element.tie['@_type']
        }

        if (element.pitch) {
          const step = element.pitch.step
          const alter = element.pitch.alter || '0'
          const octave = element.pitch.octave

          const { jianpuBase, jianpuOctave, slashed } = convertToJianpu(step, alter, attribute.key, octave)
          note.jianpuNumber = jianpuBase
          jianpuOctave && (note.octave = jianpuOctave)
          slashed && (note.slash = true)
        }
        note.index = elementIndex
        parsedElements.push(note)
        elementIndex += 1
      }
    }


    // if dashed barline exists, then skip the barline addition
    // because it means the measure is not ended yet
    if (measure.barline && measure.barline['bar-style'] === 'dashed') {
      continue
    }

    // add barline at the end of each measure
    const barline: Barline = {
      "measure-type": "barline",
      "type": "single"
    }
    parsedElements.push(barline)
    elementIndex += 1
  }

  return { elements: parsedElements }
}

export { getMeasures, convertToJianpu, parseXML }