// Small DOM helpers. No framework. Just vibes.

export function h(tag, attrs = {}, ...children) {
  const e = document.createElement(tag)
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue
    if (k === 'class') e.className = v
    else if (k.startsWith('on')) e.addEventListener(k.slice(2).toLowerCase(), v)
    else if (k === 'html') e.innerHTML = v
    else if (k === 'style' && typeof v === 'object') Object.assign(e.style, v)
    else e.setAttribute(k, v === true ? '' : v)
  }
  for (const c of children.flat(Infinity)) {
    if (c == null || c === false) continue
    e.append(c.nodeType ? c : document.createTextNode(String(c)))
  }
  return e
}

let toastTimer = null
export function toast(msg, kind = '') {
  let box = document.querySelector('.toast')
  if (!box) {
    box = h('div', { class: 'toast' })
    document.body.append(box)
  }
  box.textContent = msg
  box.className = `toast show ${kind}`
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => box.classList.remove('show'), 2200)
}

export function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export const pick = (arr) => arr[Math.floor(Math.random() * arr.length)]
export const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n))
export const rand = (lo, hi) => lo + Math.random() * (hi - lo)

export function moodFace(mood) {
  if (mood >= 80) return '😊'
  if (mood >= 60) return '🙂'
  if (mood >= 40) return '😐'
  if (mood >= 20) return '😒'
  return '😡'
}
