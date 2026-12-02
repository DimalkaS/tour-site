/** Resolves when the mummy loader has finished, so the opening scene starts on cue. */
let resolveIntro: () => void = () => {}
export const introDone = new Promise<void>((resolve) => {
  resolveIntro = resolve
})
export const finishIntro = () => resolveIntro()
