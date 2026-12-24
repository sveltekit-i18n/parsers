import { parseMessage, validate } from 'messageformat';
import type { Model } from 'messageformat';
import type { Parser as BaseParser } from '@sveltekit-i18n/base';
import type { Parser } from './types';

/**
 * The functions the specification defines, by what they read their operand
 * as. `'date'` already means `Date | number` in base, which is why `time`
 * maps onto it unchanged. `'unknown'` is the top of base's lattice, so an
 * expression with no function, or with one the specification does not
 * define, narrows nothing.
 */
const kindOf = (name: string | undefined): BaseParser.ParamKind => {
  switch (name) {
    case 'number':
    case 'integer':
    case 'offset':
    case 'currency':
    case 'percent':
    case 'unit': return 'number';
    case 'string': return 'string';
    case 'date':
    case 'datetime':
    case 'time': return 'date';
    default: return 'unknown';
  }
};

// A variant key of a numeric selector is a value of the parameter only when it
// is a number spelled the way the engine compares one, `String(value)`: `1e3`
// matches nothing, and `one`/`few`/`other` are categories the locale decides.
const NUMBER_LITERAL = /^-?(?:0|[1-9]\d*)(?:\.\d+)?$/;

type Kinds = BaseParser.ParamKind | readonly BaseParser.ParamKind[];

/** Keeps every kind that narrows, and `'unknown'` only while nothing does. */
const mergeKinds = (current: Kinds, next: BaseParser.ParamKind): Kinds => {
  const held = Array.isArray(current) ? current : [current as BaseParser.ParamKind];
  const merged = next === 'unknown' ? held : [...held.filter((kind) => kind !== 'unknown'), next];
  const kinds = [...new Set(merged)];

  return kinds.length === 1 ? kinds[0]! : kinds;
};

type Branch = { param: string; branch: string };

/**
 * What a variable stands for: the payload key it reads, if it reads one, and
 * the nearest function annotating it on the way.
 */
type Source = { param?: string; fn?: string };

/**
 * The data model of a message. A catalogue leaf is arbitrary data; only text
 * is a message. The parser throws on anything else, and on text it cannot
 * parse, and the validation rejects a message the formatter would.
 */
const modelOf = (message: unknown): Model.Message | undefined => {
  if (typeof message !== 'string') return undefined;

  try {
    const model = parseMessage(message);

    validate(model);

    return model;
  } catch {
    return undefined;
  }
};

/**
 * Builds the extractor base's build-time contract describes, from the same
 * options `parser()` takes. None of them changes what a message names - the
 * syntax is the specification's, and a custom function narrows nothing - so
 * they are taken for symmetry and read for nothing.
 *
 * A parameter is reported once, in the order the message first names it,
 * saying what every expression naming it says together. A declaration or a
 * selector names it outright; a local variable is the message's own and is
 * never reported, but the payload variable its expression reads is. One that
 * every expression puts under a variant is reported optional and carries the
 * keys of its first mention, one per selector - only some variants of the
 * message use it.
 */
export const extractParamsFactory: Parser.ExtractParamsFactory = () => (message) => {
  const model = modelOf(message);

  if (model === undefined) return [];

  // A declaration may only reference variables declared before it, so one
  // pass in declaration order settles every local: at a payload key, or at a
  // literal reading none.
  const sources = new Map<string, Source>();
  const resolve = (name: string): Source => sources.get(name) ?? { param: name };

  model.declarations.forEach(({ type, name, value: { arg, functionRef } }) => {
    const inner: Source = type === 'input' ? { param: name } : arg?.type === 'variable' ? resolve(arg.name) : {};

    sources.set(name, { param: inner.param, fn: functionRef?.name ?? inner.fn });
  });

  const order: string[] = [];
  const found = new Map<string, BaseParser.ParamSpec>();

  const record = (name: string, kind: BaseParser.ParamKind, when: readonly Branch[], values?: readonly string[]) => {
    const held = found.get(name);

    if (held === undefined) {
      order.push(name);
      found.set(name, {
        name,
        kind,
        ...(values ? { values } : {}),
        // Over-approximating optionality never demands a parameter the
        // caller's variant has no use for, which is what base asks for.
        optional: when.length > 0,
        ...(when.length > 0 ? { when } : {}),
      });

      return;
    }

    const { when: heldWhen, ...rest } = held;
    const conditional = when.length > 0 && heldWhen !== undefined;

    found.set(name, {
      ...rest,
      kind: mergeKinds(held.kind ?? 'unknown', kind),
      ...(values ? { values: [...new Set([...held.values ?? [], ...values])] } : {}),
      // Named outside every variant once, the parameter is expected outright.
      optional: conditional,
      ...(conditional ? { when: heldWhen } : {}),
    });
  };

  // What a function reads an option as is the function's own business, so an
  // option variable narrows nothing.
  const readOptions = (options: Model.Options | undefined, when: readonly Branch[]) => {
    Object.values(options ?? {}).forEach((option) => {
      if (option.type !== 'variable') return;

      const { param } = resolve(option.name);

      if (param !== undefined) record(param, 'unknown', when);
    });
  };

  const readExpression = ({ arg, functionRef }: Model.Expression, when: readonly Branch[]) => {
    if (arg?.type === 'variable') {
      const { param } = resolve(arg.name);

      if (param !== undefined) record(param, kindOf(functionRef?.name), when);
    }

    readOptions(functionRef?.options, when);
  };

  const readPattern = (pattern: Model.Pattern, when: readonly Branch[]) => {
    pattern.forEach((part) => {
      if (typeof part === 'string') return;

      if (part.type === 'markup') {
        // Markup is never a parameter: it formats to nothing here. Its
        // options may still read the payload.
        readOptions(part.options, when);

        return;
      }

      readExpression(part, when);
    });
  };

  model.declarations.forEach(({ value }) => readExpression(value, []));

  if (model.type === 'message') {
    readPattern(model.pattern, []);

    return order.map((name) => found.get(name)!);
  }

  const params = model.selectors.map(({ name }, position) => {
    const { param, fn } = resolve(name);
    const kind = kindOf(fn);
    const literals = model.variants.flatMap(({ keys }) => {
      const key = keys[position];

      return key?.type === 'literal' ? [key.value] : [];
    });
    // A `:string` selector's keys are values of the parameter; a numeric one's
    // are values only where they are numbers. Any other selection is a
    // custom function's, and what its keys mean is not known here.
    const values = kind === 'string' ? literals : kind === 'number' ? literals.filter((key) => NUMBER_LITERAL.test(key)) : [];

    if (param !== undefined) record(param, kind, [], values.length > 0 ? values : undefined);

    return param ?? name;
  });

  model.variants.forEach(({ keys, value }) => {
    readPattern(value, keys.map((key, position) => ({ param: params[position], branch: key.type === '*' ? '*' : key.value })));
  });

  return order.map((name) => found.get(name)!);
};

/**
 * What a variable selects by: the payload key it reads, the kind of selection
 * its value makes (`undefined` when it makes none this extractor can name),
 * and the `select` option its value carries into a numeric function that
 * reads it - its literal value, `true` when the value is not known.
 */
type Selection = { param?: string; kind?: BaseParser.Selector['kind']; select?: string | true };

const NUMERIC = new Set(['number', 'integer', 'offset', 'percent', 'currency', 'unit']);

/**
 * The kind of a numeric selection by the `select` option its value carries,
 * which the formatter hands `Intl.PluralRules` as its `type`: a plural
 * category with none or `cardinal`, an ordinal one with `ordinal`, or the
 * value itself with `exact`. Any other value but an empty one makes
 * `Intl.PluralRules` throw - `plural` too - and one not known here may be any
 * of them.
 */
const numericKind = (select: string | true | undefined): BaseParser.Selector['kind'] | undefined => {
  switch (select) {
    case undefined:
    case 'cardinal': return 'plural';
    case 'ordinal': return 'ordinal';
    case 'exact': return 'select';
    default: return undefined;
  }
};

/**
 * Builds the selector extractor base's build-time contract describes, from
 * the options `extractParamsFactory()` takes, reading the same data model.
 *
 * Each selector of a `.match` is reported by its position, as a selection of
 * the payload key its variable reads, with the keys its variants list at that
 * position by their value, the data model's, and `*`, the catch-all every
 * selector has, as the fallback. A selection is named as the functions `parser()` selects with
 * make it: `:number` and `:integer` by plural category, also under
 * `select=cardinal`, by ordinal one under `select=ordinal` and by the value
 * alone under `select=exact`; `:offset` and `:percent` by plural category or
 * by the `select` the number they read carries, never by what their own says;
 * and `:string` by the value. A selector on no payload key, through a
 * function that does not select or through one `functions` replaces, or whose
 * `select`, stated on `:number` or `:integer` or carried, selects by none of
 * these, is not reported.
 */
export const extractSelectorsFactory: Parser.ExtractSelectorsFactory = (options) => {
  // The parser spreads `functions` over the draft ones, which copies its own
  // enumerable entries alone.
  const replaced = new Set(Object.keys(options?.functions ?? {}));

  const extractSelectors = (message: BaseParser.Value) => {
    const model = modelOf(message);

    if (model === undefined || model.type !== 'select') return [];

    // As in `extractParamsFactory`, one pass in declaration order settles
    // every local. A value carries the options of the numeric value it was
    // made from, and the formatter refuses to select by a `select` option no
    // literal of the selecting expression states.
    const sources = new Map<string, Selection>();
    const resolve = (name: string): Selection => sources.get(name) ?? { param: name };

    model.declarations.forEach(({ type, name, value: { arg, functionRef } }) => {
      const inner: Selection = type === 'input' ? { param: name } : arg?.type === 'variable' ? resolve(arg.name) : {};

      if (functionRef === undefined) {
        sources.set(name, inner);

        return;
      }

      const { name: fn, options: stated } = functionRef;
      const select = stated?.select;
      const literal = select?.type === 'literal';

      if (replaced.has(fn) || !(fn === 'string' || NUMERIC.has(fn))) {
        sources.set(name, { param: inner.param });

        return;
      }

      if (fn === 'string') {
        sources.set(name, { param: inner.param, kind: 'select' });

        return;
      }

      if (fn === 'currency' || fn === 'unit') {
        sources.set(name, { param: inner.param, select: inner.select });

        return;
      }

      if (fn === 'number' || fn === 'integer') {
        const carried = select === undefined ? inner.select : literal ? select.value : true;
        const selects = select === undefined ? inner.select === undefined : literal;

        sources.set(name, { param: inner.param, select: carried, ...(selects ? { kind: numericKind(carried) } : {}) });

        return;
      }

      // `:offset` and `:percent` read no `select` of their own, but carry the
      // one of their operand, which a literal of theirs then lets them select by.
      const selects = inner.select === undefined || literal;

      sources.set(name, { param: inner.param, select: inner.select, ...(selects ? { kind: numericKind(inner.select) } : {}) });
    });

    return model.selectors.flatMap(({ name }, position): BaseParser.Selector[] => {
      const { param, kind } = resolve(name);

      if (param === undefined || kind === undefined) return [];

      const branches = [...new Set(model.variants.map(({ keys }) => {
        const key = keys[position];

        return key.type === '*' ? '*' : key.value;
      }))];

      return [{ param, kind, branches, fallback: '*' }];
    });
  };

  return Object.assign(extractSelectors, { kinds: Object.freeze(['plural', 'ordinal', 'select'] as const) });
};
