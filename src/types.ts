type MeasureAttribute = {
  "beats": number,
  "beat-type": number,
  "divisions": number,
  "key": string // represented as circle of fifths
}

type JianpuParsedNote = {
  type: string
  jianpuNumber: string
  index: number
  octave?: number
  dot?: boolean
}

export type { MeasureAttribute, JianpuParsedNote }