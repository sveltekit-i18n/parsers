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
// reads them once, when the parser is built: from an own, enumerable
// `customModifiers`, the own, enumerable entries of an object or a function,
// each read on its own.
const registered = (options: { customModifiers?: unknown } | undefined): ReadonlySet<string> => {
  const names = new Set<string>();
  let custom: unknown;
  let keys: string[];

  try {
    custom = options && Object.getOwnPropertyDescriptor(options, 'customModifiers')?.enumerable ? options.customModifiers : undefined;
    keys = (typeof custom === 'object' && custom !== null) || typeof custom === 'function' ? Object.keys(custom) : [];
  } catch {
    return names;
  }

  keys.forEach((name) => {
    try {
      if (Object.getOwnPropertyDescriptor(custom, name)?.enumerable && typeof (custom as Record<string, unknown>)[name] === 'function') names.add(name);
    } catch {
      // A modifier the format cannot read is no modifier.
    }
  });

  return names;
};

// The depth past which the format resolves no placeholder: it takes its
// fallback chain instead.
const NESTING_LIMIT = 8;

// How the format tells two option keys apart: `eq` compares them lowercased,
// `plural` and `ordinal` by their number where they spell one, which a key of
// whitespace alone does not. A key equal to an earlier one is never selected.
const sameKey = (kind: BaseParser.Selector['kind']) => (key: string): string => {
  if (kind === 'select') return `s${key.toLowerCase()}`;

  const number = key.trim() === '' ? Number.NaN : Number(key);

  return Number.isFinite(number) ? `n${number}` : `k${key}`;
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
    const frames: { nodes: readonly Cst.Node[]; next: number; when: readonly Branch[]; depth: number }[] = [
      { nodes: cst(message).nodes, next: 0, when: [], depth: 1 },
    ];

    for (let frame = frames.at(-1); frame; frame = frames.at(-1)) {
      if (frame.next === frame.nodes.length) {
        frames.pop();
        continue;
      }

      const node = frame.nodes[frame.next];
      const { when, depth } = frame;

      frame.next += 1;
      if (node.type !== 'placeholder' || depth > NESTING_LIMIT) continue;

      const { key, modifier, options: stated, inlineDefault } = read(node);
      const selection = modifier || (stated.length > 0 ? 'eq' : undefined);
      const kind = selection === undefined || custom.has(selection) || !Object.hasOwn(SELECTIONS, selection) ? undefined : SELECTIONS[selection];
      const selects = kind !== undefined && key !== '';
      const children: { nodes: readonly Cst.Node[]; next: number; when: readonly Branch[]; depth: number }[] = [];

      if (selects) {
        selectors.push({
          param: key,
          kind,
          branches: [...new Set(stated.map((option) => option.key))],
          ...(when.length > 0 ? { when } : {}),
        });
      }

      const seen = new Set<string>();
      const identify = kind === undefined ? undefined : sameKey(kind);

      stated.forEach(({ key: branch, value }) => {
        const id = identify?.(branch);
        const shadowed = id !== undefined && seen.has(id);

        if (id !== undefined) seen.add(id);
        // A placeholder over no key has no value to select by.
        if (value && !shadowed && key !== '') children.push({ nodes: value.nodes, next: 0, when: selects ? [...when, { param: key, branch }] : when, depth: depth + 1 });
      });

      // The inline default renders under no branch the selection lists.
      if (inlineDefault) children.push({ nodes: inlineDefault.nodes, next: 0, when, depth: depth + 1 });

      for (let child = children.length - 1; child >= 0; child -= 1) frames.push(children[child]);
    }

    return selectors;
  };

  return Object.assign(extractSelectors, { kinds: Object.freeze(['plural', 'ordinal', 'select'] as const) });
};
