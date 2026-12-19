/**
 * The words of the height-review card lines, in one file so they can be audited together. They are printed ONLY under the URL flag
 * `?heightReview=1`, and only for Hyderabad (the one city whose area files carry per-building height provenance).
 *
 * The banned-words test (tests/unit/height-confidence.test.mjs) pins out the claim words the repo bans for data copy:
 * a class says WHAT KIND of evidence a height is, never how good it is. PURE: no fs, no DOM.
 */

import type { Confidence, UncertaintyKind } from '../scripts/climate-engine/scope/height-provenance.ts';

export const EVIDENCE_LABEL = 'Evidence class';

export const CLASS_WORDS: Readonly<Record<Confidence, string>> = Object.freeze({
  measured: 'measured by a sensor',
  documented: 'published figure',
  counted: 'floor count × storey height',
  modelled: 'satellite model',
  'modelled-beyond-range': 'satellite model, above the laser comparison range',
  placeholder: 'placeholder, no data',
});

export const UNCERTAINTY_WORDS: Readonly<Record<UncertaintyKind, string>> = Object.freeze({
  instrument: 'instrument spread',
  'none-stated': 'no range stated by the source',
  'storey-range': 'depends on storey heights',
  'pooled-band': 'one pooled comparison, not per building',
  unbounded: 'no bound; reads low on some tall towers',
  none: 'none',
});

export const REFERS_WORDS: Readonly<Record<'roof' | 'architectural-top' | 'height-unspecified', string>> = Object.freeze({
  roof: 'reported roof height',
  'architectural-top': 'reported height to the top',
  'height-unspecified': 'reported building height',
});

/** Shown when a baseline row's epoch has no satellite year of its own: cited and placeholder rungs are all read at the 2023 epoch. */
export const EPOCH_WORDS = '2023 epoch';

/** "Documented", not "newer": a record can be older than the 2023 epoch (the Amazon record is from 2019). */
export const documentedRecord = (h: string, words: string, when: string): string => `Documented record: ${h} m · ${words}, ${when}`;
export const analysisUses = (h: string): string => `heat and solar use ${h} m`;
