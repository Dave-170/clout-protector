const monthYear = new Intl.DateTimeFormat('en', { month: 'short', year: 'numeric' })
const fullDate = new Intl.DateTimeFormat('en', { day: 'numeric', month: 'long', year: 'numeric' })

export const formatMonthYear = (ms: number) => monthYear.format(ms)
export const formatDate = (ms: number) => fullDate.format(ms)

export function plural(count: number, one: string, many = `${one}s`) {
  return `${count.toLocaleString('en')} ${count === 1 ? one : many}`
}
