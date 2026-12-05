/** Outcome of an Owner action that returns nothing else; `message` is Arabic text to show the Owner. */
export type ActionResult = { ok: true } | { ok: false; message: string }

/** Shown when the Owner acts on Feedback that no longer exists. */
export const FEEDBACK_NOT_FOUND: ActionResult = { ok: false, message: 'لم يتم العثور على هذه الرسالة. ربما حُذفت.' }
