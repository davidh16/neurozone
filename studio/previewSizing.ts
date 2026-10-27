export function previewSizing(area: { width: number; height: number }, width: number) {
  const scale = Math.min(1, area.width / width)
  // Rounding up can toggle the outer scrollbar and repeatedly change the scale.
  const frameHeight = Math.min(4096, Math.max(1, Math.floor(area.height / scale)))
  return { scale, frameHeight }
}
