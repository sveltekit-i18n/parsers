import { describe, expect, it } from 'vitest';
import { plan } from '@curly-message/conformance';
import { adapter } from '../conformance/adapter';

// The conformance set, one test per case it plans for this implementation.
// The adapter claims every level, so nothing the set ships may be skipped but
// the case of a bound that counts resolutions, which this one does not.
describe('conformance', () => {
  const { cases, skipped } = plan(adapter);

  it('plans every case the set ships', () => {
    expect(skipped.map(({ id }) => id)).toEqual(['limits-extensions/reentry-resolutions-over-limit']);
    expect(cases.length).toBeGreaterThan(0);
  });

  for (const planned of cases) {
    it(`${planned.id} (section ${planned.section})`, () => {
      expect(planned.execute()).toEqual({ ok: true });
    });
  }
});
