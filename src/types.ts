type MeasureAttribute = {
  "measure-type": "attribute",
  "beats": number,
  "beat-type": number,
  "divisions": number,
  "key": string // represented as circle of fifths
}

type RehearsalMark = {
  "measure-type": "rehearsal"
  mark: string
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
}

export type { MeasureAttribute, JianpuParsedNote, RehearsalMark }