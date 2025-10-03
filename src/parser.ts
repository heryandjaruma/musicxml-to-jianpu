import xml2js from 'xml2js'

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

export { getMeasures }