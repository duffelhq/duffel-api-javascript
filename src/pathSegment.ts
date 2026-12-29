// The URL parser strips tabs and newlines and treats `%2e` as `.`, so these
// must be refused before resolution rather than detected afterwards.
const hasControlCharacter = (value: string) =>
  Array.from(value).some((character) => {
    const code = character.charCodeAt(0)
    return code <= 0x1f || code === 0x7f
  })
const isDotSegment = (segment: string) => {
  const decoded = segment.replace(/%2e/gi, '.')
  return decoded === '.' || decoded === '..'
}

/**
 * Encodes a caller-supplied value (such as a resource ID) as exactly one path
 * segment, so it cannot change which endpoint a request is sent to.
 */
export const pathSegment = (value: string): string => {
  const segment = String(value)
  if (
    segment === '' ||
    isDotSegment(segment) ||
    /[/\\?#]/.test(segment) ||
    hasControlCharacter(segment)
  ) {
    throw new Error(`Invalid path segment: ${JSON.stringify(segment)}`)
  }
  return encodeURIComponent(segment)
}

export const isUnsafePath = (path: string) =>
  path !== path.trim() ||
  /[\\?#]/.test(path) ||
  hasControlCharacter(path) ||
  path.split('/').some(isDotSegment)
