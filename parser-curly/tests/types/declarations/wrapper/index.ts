// An app that depends on a package re-exporting this package's types, as
// `sveltekit-i18n` does, and not on this package itself.
import parser from 'wrap';

export const curly = parser({ onReport: null });

export const counted = parser<{ count: number }>({ onReport: null });
