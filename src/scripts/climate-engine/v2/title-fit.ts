/**
 * How the title card sets an area's name (shell.css `.tc-brand[data-fit]`). The card is 300 px wide at 1440 x 900 and its zone chip sits at the
 * right, so a long name ran under the chip and was clipped (Hussain Sagar–Necklace Road, Financial District–Nanakramguda; measured 1440 x 900).
 * 18 or more characters shrink the type and 23 or more also wrap to a second line and lower the tag. Names under 18 characters (all of Kolkata's,
 * Bengaluru's and Amsterdam's) get no attribute, so their card is exactly as it was.
 */
export function titleFit(name: string): 'shrink' | 'wrap' | undefined {
  const n = name.length;
  return n >= 23 ? 'wrap' : n >= 18 ? 'shrink' : undefined;
}
