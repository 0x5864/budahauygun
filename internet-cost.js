// TL olarak gelen ücretleri her ay için kuruşa yuvarla.
function internetCosts(row, eligibleExisting = false) {
  const asCents = value => Math.round(value * 100)
  const existing = eligibleExisting && row.existingExtra != null
  const extra = asCents(existing ? row.existingExtra : (row.extra ?? 0))
  const modem = asCents(row.monthlyModem ?? 0)
  const periods = row.periods.length ? row.periods : [[row.months || 12, row.price]]
  const mismatch = periods[0][1] !== row.price && periods[0][1] !== 0
  const conflict = Boolean(row.months && row.name.includes('Taahhütsüz'))
  function sum(months) {
    let remaining = months
    let cost = extra + modem * months
    for (const [duration, price] of periods) {
      if (!Number.isInteger(duration) || duration <= 0 || !Number.isFinite(price) || price < 0) return null
      const used = Math.min(remaining, duration)
      cost += used * asCents(price)
      remaining -= used
      if (!remaining) break
    }
    return remaining || !Number.isSafeInteger(cost) ? null : cost
  }
  // Çelişkili ilanlarda mevcut ilk yıl tahminini koru, taahhüt toplamı verme.
  const total = mismatch ? asCents(row.price) * 12 + extra + modem * 12 : sum(12)
  const commitment = !conflict && !mismatch && Number.isInteger(row.months) && row.months > 0
    ? sum(row.months) : null
  return {total, commitment, extra, modem, mismatch, conflict, existing}
}
if (typeof module !== 'undefined') module.exports = {internetCosts}
