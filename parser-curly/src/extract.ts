import { createExtractor, cst } from '@curly-message/parser';
import type { Parser as BaseParser } from '@sveltekit-i18n/base';
import type { Cst, Modifier, Parser, Report } from './types';

export type { Modifier, Parser, Report };

/**
 * Builds the extractor the base library's build-time contract describes, from
 * the same options `parser()` takes. The format's own scanner answers it: what
 * a message expects of its payload is fixed when the message is written, so a
 * catalogue is read for its parameters rather than them being discovered at
 * render time.
 */
export const extractParamsFactory: Parser.ExtractParamsFactory = createExtractor;

type Branch = { param: string; branch: string };

// The format's selections whose keys a locale's message has to cover, and the
// kind each reports. A placeholder with options and no modifier compares with
// `eq`.
const SELECTIONS: Readonly<Record<string, BaseParser.Selector['kind']>> = { plural: 'plural', ordinal: 'ordinal', eq: 'select' };

// The names `customModifiers` registers a function under, read as the format
// reads them once, when the parser is built: own, enumerable entries.
const registered = (options: { customModifiers?: unknown } | undefined): ReadonlySet<string> => {
  try {
    const custom: unknown = options?.customModifiers;

    if (typeof custom !== 'object' || custom === null) return new Set();

    return new Set(Object.keys(custom).filter((name) => typeof (custom as Record<string, unknown>)[name] === 'function'));
  } catch {
    return new Set();
  }
};

type Option = { key: string; value: Cst.OptionValue | undefined };

type Read = { key: string; modifier: string | undefined; options: Option[]; inlineDefault: Cst.OptionValue | undefined };

// What a placeholder spells, as the format reads it: the first `default` is
// the inline default and every later one is ignored, and an option key that
// is empty is no option.
const read = (placeholder: Cst.Placeholder): Read => {
  const placed: Read = { key: '', modifier: undefined, options: [], inlineDefault: undefined };
  let defaulted = false;
  let option: Option | 'default' | undefined;

  placeholder.nodes.forEach((node) => {
    if (node.type === 'key') placed.key = node.name;
    if (node.type === 'modifier') placed.modifier = node.name;

    if (node.type === 'option-key') {
      if (node.name === 'default') {
        option = defaulted ? undefined : 'default';
        defaulted = true;
      } else if (node.name === '') {
        option = undefined;
      } else {
        option = { key: node.name, value: undefined };
        placed.options.push(option);
      }
    }

    if (node.type === 'option-value') {
      if (option === 'default') placed.inlineDefault = node;
      else if (option !== undefined) option.value = node;
    }
  });

  return placed;
};

/**
 * Builds the selector extractor base's build-time contract describes, from
 * the options `parser()` takes, reading the message through `cst`, which finds
 * the placeholders resolution finds.
 *
 * Every `plural`, `ordinal` and `eq` selection over a key is reported where it
 * stands, with its option keys by their value, unescaped, each once. None has
 * a fallback: `default` names no category and also answers an absent value. A
 * selection a custom modifier replaces is that modifier's, and is not reported.
 */
export const extractSelectorsFactory: Parser.ExtractSelectorsFactory = (options) => {
  const custom = registered(options);

  const extractSelectors = (message: BaseParser.Value) => {
    const selectors: BaseParser.Selector[] = [];

    const walk = (nodes: readonly Cst.Node[], when: readonly Branch[]) => {
      nodes.forEach((node) => {
        if (node.type !== 'placeholder') return;

        const { key, modifier, options: stated, inlineDefault } = read(node);
        const selection = modifier || (stated.length > 0 ? 'eq' : undefined);
        const kind = selection === undefined || custom.has(selection) || !Object.hasOwn(SELECTIONS, selection) ? undefined : SELECTIONS[selection];
        const selects = kind !== undefined && key !== '';

        if (selects) {
          selectors.push({
            param: key,
            kind,
            branches: [...new Set(stated.map((option) => option.key))],
            ...(when.length > 0 ? { when } : {}),
          });
        }

        stated.forEach(({ key: branch, value }) => {
          if (value) walk(value.nodes, selects ? [...when, { param: key, branch }] : when);
        });

        // The inline default renders under no branch the selection lists.
        if (inlineDefault) walk(inlineDefault.nodes, when);
      });
    };

    walk(cst(message).nodes, []);

    return selectors;
  };

  return Object.assign(extractSelectors, { kinds: ['plural', 'ordinal', 'select'] as const });
};
