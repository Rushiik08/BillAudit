export function decimalToScaledInteger(value, decimalPlaces, label) {
  const text = String(value)
  const match = text.match(/^(-?)(\d+)(?:\.(\d+))?$/)
  if (!match) {
    throw new TypeError(`${label} must be a decimal number.`)
  }

  const fraction = match[3] || ''
  if (fraction.length > decimalPlaces) {
    throw new TypeError(`${label} supports at most ${decimalPlaces} decimal places.`)
  }

  const factor = 10n ** BigInt(decimalPlaces)
  const fractionValue = BigInt(
    (fraction + '0'.repeat(decimalPlaces)).slice(0, decimalPlaces) || '0',
  )
  const result = BigInt(match[2]) * factor + fractionValue
  return match[1] ? -result : result
}

export function roundHalfUp(numerator, denominator) {
  if (denominator <= 0n) throw new RangeError('Denominator must be positive.')
  const sign = numerator < 0n ? -1n : 1n
  const magnitude = numerator < 0n ? -numerator : numerator
  return sign * ((magnitude + denominator / 2n) / denominator)
}

export function scaledIntegerToDecimal(value, scale) {
  const negative = value < 0n
  const absolute = negative ? -value : value
  const factor = 10n ** BigInt(scale)
  const whole = absolute / factor
  const fraction = String(absolute % factor).padStart(scale, '0')
  return `${negative ? '-' : ''}${whole}${scale ? `.${fraction}` : ''}`
}

export function moneyToDecimal(cents) {
  return scaledIntegerToDecimal(cents, 2)
}
