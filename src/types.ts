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
}

export type { MeasureAttribute, JianpuParsedNote, RehearsalMark }