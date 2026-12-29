export interface ChapterProgress { done: number, active: boolean }

/** Postęp każdego rozdziału (0–1) i to, który trwa. Rozdział kończy się tam, gdzie zaczyna następny. */
export function chapterProgress(starts: readonly number[], time: number, duration: number): ChapterProgress[] {
  return starts.map((start, i) => {
    const end = starts[i + 1] ?? Math.max(duration, start)
    const length = end - start
    return {
      done: length > 0 ? Math.min(1, Math.max(0, (time - start) / length)) : 0,
      active: time >= start && (i === starts.length - 1 || time < end),
    }
  })
}
