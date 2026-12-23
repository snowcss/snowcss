/** Fast djb2 hash function. */
export function hash(input: string, radix = 36): string {
  let result = 5381

  for (let idx = 0, len = input.length; idx < len; idx++) {
    result = (result * 33) ^ input.charCodeAt(idx)
  }

  return (result >>> 0).toString(radix)
}
