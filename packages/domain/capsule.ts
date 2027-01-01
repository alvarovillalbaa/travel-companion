// datetime-local carries no offset. Keep the chosen instant through a restart
// in another zone. Legacy drafts have only the wall clock value.
export function localMinute(instant: number) {
  const d = new Date(instant)
  const pad = (n: number) => String(n).padStart(2, '0')
  return [String(d.getFullYear()).padStart(4, '0'), pad(d.getMonth() + 1), pad(d.getDate())].join('-')
    + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes())
}

export function capsuleInstant(value: string) {
  if (!value) return undefined
  const n = new Date(value).getTime()
  // Reject spring-forward gaps instead of silently shifting by an hour.
  return Number.isFinite(n) && localMinute(n) === value ? n : NaN
}
