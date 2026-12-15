import parser, { extractParamsFactory } from '@sveltekit-i18n/parser-curly';

export const curly = parser({ onReport: null });

// A payload spelled out rather than named by its alias, as the declaration of
// an extension composed after another one spells it.
export const payload = (null as unknown as Parameters<typeof curly.parse>[1])[0];

// A declared payload, whose keys take a value or its configuration.
export const counted = parser<{ count: number }>({ onReport: null });

export const countedPayload = (null as unknown as Parameters<typeof counted.parse>[1])[0];

// What a host's own report and suspect handlers and custom modifiers infer,
// read off the options the parser and the extractor take.
const options = null as unknown as Parameters<typeof parser>[0];

export const onReport = options.onReport;

export const onSuspectValue = options.onSuspectValue;

export const suspectOf = (...args: Parameters<NonNullable<typeof options.onSuspectValue>>) => args[0];

export const kindsOf = (...args: Parameters<NonNullable<typeof options.onSuspectValue>>) => args[0].found;

export const modifierDefaults = options.modifierDefaults;

type CustomModifier = NonNullable<typeof options.customModifiers>[string];

export const localeOf = (config: Parameters<CustomModifier>[0]) => config.locale;

export const extractOnSuspectValue = (null as unknown as NonNullable<Parameters<typeof extractParamsFactory>[0]>).onSuspectValue;

// A custom modifier's own options, which are the format's.
export const parserOptionsOf = (config: Parameters<CustomModifier>[0]) => config.parserOptions;
