/**
 * @file Plain-text answer / summary.
 */

/** Paragraph that preserves line breaks. */
export const TextAnswer = ({ text }: { text: string }) => (
  <p className="text-sm leading-relaxed whitespace-pre-line text-slate-700">{text}</p>
);
