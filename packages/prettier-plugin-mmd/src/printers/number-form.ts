/**
 * The number in its shortest form: no `+`, no zero at the start of the integer
 * part or at the end of the fraction, no `.` at its end, a `0` before a `.` at
 * its start, no sign on a zero, and no exponent of zero. Undefined where the
 * text is no plain decimal with at most such an exponent, or has more digits
 * than a double holds exactly.
 */
export function shortestNumber(text: string): string | undefined {
  const decimal = readDecimal(withoutZeroExponent(text))
  if (decimal === undefined) return undefined
  const { sign, integer, fraction } = decimal
  let kept = fraction.length
  while (kept > 0 && fraction[kept - 1] === "0") kept--
  const whole = withoutLeadingZeros(integer)
  const value = kept === 0 ? whole : `${whole}.${fraction.slice(0, kept)}`
  return (sign === "-" && value !== "0" ? "-" : "") + value
}

/**
 * The number without the zeros at the start of its integer part, and with the
 * rest of its spelling as written: `00.10` is `0.10`. Undefined where the text
 * is no plain decimal or has more digits than a double holds exactly.
 */
export function numberWithoutLeadingZeros(text: string): string | undefined {
  const decimal = readDecimal(text)
  if (decimal === undefined || decimal.integer === "") return undefined
  const { sign, integer, fraction, hasDot } = decimal
  return sign + withoutLeadingZeros(integer) + (hasDot ? `.${fraction}` : "")
}

interface Decimal {
  readonly sign: string
  readonly integer: string
  readonly fraction: string
  readonly hasDot: boolean
}

/** The parts of a plain decimal of at most 15 digits. */
function readDecimal(text: string): Decimal | undefined {
  const sign = text.startsWith("-") || text.startsWith("+") ? text[0] : ""
  const unsigned = text.slice(sign.length)
  const dot = unsigned.indexOf(".")
  const integer = dot === -1 ? unsigned : unsigned.slice(0, dot)
  const fraction = dot === -1 ? "" : unsigned.slice(dot + 1)
  const digits = integer + fraction
  if (digits.length === 0 || digits.length > 15 || !isDigits(digits)) {
    return undefined
  }
  return { sign, integer, fraction, hasDot: dot !== -1 }
}

/** The text without an exponent that is zero, as the `e0` of `1e0`. */
function withoutZeroExponent(text: string): string {
  const at = Math.max(text.indexOf("e"), text.indexOf("E"))
  if (at === -1) return text
  const exponent = text.slice(at + 1)
  const digits =
    exponent.startsWith("-") || exponent.startsWith("+")
      ? exponent.slice(1)
      : exponent
  return digits !== "" && [...digits].every((digit) => digit === "0")
    ? text.slice(0, at)
    : text
}

/** The integer part with one zero at most at its start, `0` where it is empty. */
function withoutLeadingZeros(integer: string): string {
  let start = 0
  while (start < integer.length - 1 && integer[start] === "0") start++
  return integer.slice(start) || "0"
}

/** Whether every character of the text is one of the digits `0` to `9`. */
function isDigits(text: string): boolean {
  return [...text].every((character) => character >= "0" && character <= "9")
}
