import type { PageContent } from '../src/content'

const introBreaks = ['Za mnoge osobe, osobito one sa smanjenom pokretljivošću', 'Ideja Neurozonea temelji se na tome']
const bodyBreaks = ['Nakon rada u zdravstvenim ustanovama', 'Svoje znanje dodatno sam proširio']

export function splitAboutParagraphs(about: Pick<PageContent, 'intro' | 'bodyRich'>) {
  const intro = introBreaks.reduce((introText, sentenceStart) => {
    const boundary = '\n' + sentenceStart
    if (introText.split(boundary).length !== 2) throw new Error(`Missing or repeated About intro boundary: ${sentenceStart}`)
    return introText.includes('\n' + boundary) ? introText : introText.replace(boundary, '\n' + boundary)
  }, about.intro)

  if (intro.split(/\n\s*\n/).length !== 3) throw new Error('Expected three About intro paragraphs.')
  const bodyRich = about.bodyRich
  if (!bodyRich?.length) throw new Error('Missing About rich text.')
  if (bodyRich.length === 3 && bodyBreaks.every((sentenceStart, breakIndex) => bodyRich[breakIndex + 1].children[0]?.text.startsWith(sentenceStart))) {
    return { intro, bodyRich }
  }

  const [originalParagraph] = bodyRich
  if (bodyRich.length !== 1 || originalParagraph.style !== 'normal') throw new Error('Expected one About body paragraph.')
  const paragraphSpans = [originalParagraph.children.slice()]
  for (const sentenceStart of bodyBreaks) {
    const spans = paragraphSpans[paragraphSpans.length - 1]
    const boundary = '\n' + sentenceStart
    const spanIndex = spans.findIndex(span => span.text.includes(boundary))
    if (spanIndex === -1) throw new Error(`Missing About body boundary: ${sentenceStart}`)
    const span = spans[spanIndex]
    const breakAt = span.text.indexOf(boundary)
    if (span.text.indexOf(boundary, breakAt + 1) !== -1) throw new Error(`Repeated About body boundary: ${sentenceStart}`)
    const followingSpans = spans.splice(spanIndex)
    if (breakAt > 0) spans.push({ ...span, text: span.text.slice(0, breakAt) })
    followingSpans[0] = { ...span, text: span.text.slice(breakAt + 1) }
    if (!spans.length) throw new Error(`Empty About paragraph before: ${sentenceStart}`)
    paragraphSpans.push(followingSpans)
  }

  return {
    intro,
    bodyRich: paragraphSpans.map((children, paragraphIndex) => ({
      ...originalParagraph,
      _key: paragraphIndex === 0 ? originalParagraph._key : `${originalParagraph._key}-${paragraphIndex + 1}`,
      children,
      markDefs: originalParagraph.markDefs?.filter(mark => children.some(span => span.marks?.includes(mark._key))),
    })),
  }
}
