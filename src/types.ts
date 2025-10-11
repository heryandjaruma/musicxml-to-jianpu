/**
 * XML will be parsed into these types:
 * 1. MeasureAttribute: attributes of a measure like time signature, key signature, etc
 * 2. JianpuParsedNote: a note in jianpu notation
 * 3. RehearsalMark: rehearsal mark like Verse, Chorus, etc
 * 
 * `index` is used to keep track of the order of elements in the main parsed elements
 */

type MeasureAttribute = {
  "measure-type": "attribute",
  "beats": number,
  "beat-type": number,
  "divisions": number,
  "key": string // represented as circle of fifths
  index: number
}

type RehearsalMark = {
  "measure-type": "rehearsal"
  mark: string
  index: number
}

type JianpuParsedNote = {
  "measure-type": "note"
  noteOrRest: 'note' | 'rest'
  duration: number
  type: string
  jianpuNumber: string
  index: number
  octave?: number
  dot?: boolean
  slash?: boolean

  timeModification?: { // for triplets etc
    actualNotes: number
    normalNotes: number
  }
  
  fermata?: boolean
  tied?: 'start' | 'stop' | 'continue'
}

type Barline = {
  "measure-type": "barline"
  "type": "single" | "double" | "final" | "repeat" | "dashed"
}

export type { MeasureAttribute, JianpuParsedNote, RehearsalMark, Barline }