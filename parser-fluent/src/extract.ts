import type { Parser as BaseParser } from '@sveltekit-i18n/base';
import { compile } from './compile';
import type { Pattern } from './compile';
import type { Parser } from './types';

type Expression = Extract<NonNullable<Pattern>, readonly unknown[]>[number] & object;
type Argument = Extract<Expression, { type: 'func' }>['args'][number];

// The keys Fluent matches against the plural category of a number but
// `other`, which is as common a key of a string selector as of a numeric one,
// and narrows neither: every number of a locale with one category is `other`.
const PLURAL = new Set(['zero', 'one', 'two', 'few', 'many']);

type Kinds = BaseParser.ParamKind | readonly BaseParser.ParamKind[];

/** Keeps every kind that narrows, and `'unknown'` only while nothing does. */
const mergeKinds = (current: Kinds, next: BaseParser.ParamKind): Kinds => {
  const held = Array.isArray(current) ? current : [current as BaseParser.ParamKind];
  const merged = next === 'unknown' ? held : [...held.filter((kind) => kind !== 'unknown'), next];
  const kinds = [...new Set(merged)];

  return kinds.length === 1 ? kinds[0]! : kinds;
};

type Branch = { param: string; branch: string };

/** Where an expression stands: the branches it is under, and whether any variant holds it. */
type Place = { when: readonly Branch[]; conditional: boolean };

const OUTRIGHT: Place = { when: [], conditional: false };

/**
 * The pattern of a message. A catalogue leaf is arbitrary data; only text is a
 * message, and only text the parser compiles whole.
 */
const patternOf = (message: unknown): Pattern | undefined => {
  if (typeof message !== 'string') return undefined;

  try {
    return compile(message);
  } catch {
    return undefined;
  }
};

/** Whether the options replace the builtin `NUMBER`, as `parser()` lets a function of `functions` do. */
const replacesNumber = (options: Parser.ExtractOptions | undefined): boolean => Object.prototype.hasOwnProperty.call(options?.functions ?? {}, 'NUMBER');

/**
 * Builds the extractor base's build-time contract describes, from the same
 * options `parser()` takes. Only `functions` changes what a message names: a
 * function of that bag named `NUMBER` replaces the builtin, whose keys are
 * then no values of its argument.
 *
 * A string selector is the one thing that narrows a parameter. A number or a
 * date is formatted from a `number`, a `Date`, or a `FluentNumber` or
 * `FluentDateTime` the app builds to set what a message cannot - a currency,
 * an ordinal plural, a time zone - and no kind base defines holds them all.
 *
 * A parameter is reported once, in the order the message first names it,
 * saying what every expression naming it says together. One that every
 * expression puts under a variant is reported optional, and carries the keys
 * of its first mention, one per selector reading a parameter.
 */
export const extractParamsFactory: Parser.ExtractParamsFactory = (options) => {
  const builtinNumber = !replacesNumber(options);

  return (message) => {
    const pattern = patternOf(message);

    if (pattern === undefined) return [];

    const order: string[] = [];
    const found = new Map<string, BaseParser.ParamSpec>();

    const record = (name: string, kind: BaseParser.ParamKind, { when, conditional }: Place, values?: readonly string[]) => {
      const held = found.get(name);

      if (held === undefined) {
        order.push(name);
        found.set(name, {
          name,
          kind,
          ...(values ? { values } : {}),
          // Over-approximating optionality never demands a parameter the
          // caller's variant has no use for, which is what base asks for.
          optional: conditional,
          ...(when.length > 0 ? { when } : {}),
        });

        return;
      }

      const { when: heldWhen, ...rest } = held;
      const optional = conditional && held.optional === true;

      found.set(name, {
        ...rest,
        kind: mergeKinds(held.kind ?? 'unknown', kind),
        ...(values ? { values: [...new Set([...held.values ?? [], ...values])] } : {}),
        // Named outside every variant once, the parameter is expected outright.
        optional,
        ...(optional && heldWhen !== undefined ? { when: heldWhen } : {}),
      });
    };

    // A variant waits with the place its select stands in and its own branch,
    // so only the variants being read hold a list of their own.
    const pending: (
      | { pattern: Pattern; place: Place; branch?: Branch }
      | { expression: Expression; place: Place }
      | { name: string; values: readonly string[]; place: Place }
    )[] = [{ pattern, place: OUTRIGHT }];

    // The variables the arguments of a call read. A named argument is a
    // literal; a term's positional arguments are resolved, and read the
    // payload, even though a term only ever reads its named ones.
    const pushArguments = (args: readonly Argument[], place: Place) => {
      for (let index = args.length - 1; index >= 0; index -= 1) {
        const arg = args[index];

        if (arg.type !== 'narg') pending.push({ expression: arg, place });
      }
    };

    for (let item = pending.pop(); item; item = pending.pop()) {
      const { place } = item;

      if ('name' in item) {
        record(item.name, 'unknown', place, item.values);
        continue;
      }

      if ('pattern' in item) {
        const { pattern: value, branch } = item;

        if (typeof value !== 'string' && value !== null) {
          const inside = branch ? { ...place, when: [...place.when, branch] } : place;

          for (let index = value.length - 1; index >= 0; index -= 1) {
            const element = value[index];

            if (typeof element !== 'string') pending.push({ expression: element, place: inside });
          }
        }

        continue;
      }

      const { expression } = item;

      if (expression.type === 'var') {
        record(expression.name, 'unknown', place);
        continue;
      }

      if (expression.type === 'func' || expression.type === 'term') {
        pushArguments(expression.args, place);
        continue;
      }

      if (expression.type !== 'select') continue;

      // The types promise variants, but a select written without any compiles
      // to one without the list.
      const { selector, variants = [], star } = expression;
      // The parameter a selector reads, as what its keys say of it: a number
      // literal or a plural category is matched against a number only, and
      // another key but `other` against a string, which only then narrows the
      // parameter. The default variant's key is no value: it matches whatever
      // the others do not.
      const keys = variants.filter((_, index) => index !== star).map(({ key }) => key);
      const numeric = variants.some(({ key }) => key.type === 'num' || PLURAL.has(key.value));
      const numbers = keys.flatMap((key) => (key.type === 'num' ? [String(key.value)] : []));
      const strings = keys.flatMap((key) => (key.type === 'str' ? [key.value] : []));
      const values = numeric ? numbers : strings;
      const narrows = !numeric && strings.some((key) => key !== 'other');
      const [arg] = selector.type === 'func' ? selector.args : [];
      // Only the builtin `NUMBER` compares its keys with the variable it
      // reads; what a custom function's keys mean is not known here, and a
      // date matches no key.
      const number = selector.type === 'func' && builtinNumber && selector.name === 'NUMBER' && arg?.type === 'var' ? arg.name : undefined;
      const param = selector.type === 'var' ? selector.name : number;

      const variantPlace: Place = { ...place, conditional: true };

      for (let index = variants.length - 1; index >= 0; index -= 1) {
        const { key, value } = variants[index];
        const branch = index === star ? '*' : String(key.value);

        pending.push({
          pattern: value,
          place: variantPlace,
          ...(param === undefined ? {} : { branch: { param, branch } }),
        });
      }

      if (selector.type === 'var') {
        record(selector.name, narrows ? 'string' : 'unknown', place, values.length > 0 ? values : undefined);
      } else if (selector.type === 'func') {
        if (number !== undefined && numbers.length > 0) pending.push({ name: number, values: numbers, place });
        pushArguments(selector.args, place);
      } else {
        pending.push({ expression: selector, place });
      }
    }

    return order.map((name) => found.get(name)!);
  };
};

/**
 * Builds the selector extractor base's build-time contract describes, from
 * the options `extractParamsFactory()` takes, reading the same pattern.
 *
 * Every select expression on a variable is reported where it stands - in a
 * placeable, a call's positional argument or another select's selector - in
 * the order the message states them, with its variant keys by their value - a
 * number key as `String()` spells it - and the key of its default variant,
 * `*[…]`, as the fallback. Fluent selects by the
 * value it is handed: a number by its plural category or exactly, a string
 * exactly. So a selector on a variable reads as `'plural'` when a key is a
 * number or a plural category but `other`, and as `'select'` otherwise, and
 * one through the builtin `NUMBER`, its first argument the variable, reads as
 * `'plural'`. A selector on a term,
 * a literal or another function is not reported, and a selector under it
 * carries no branch of it in `when`; a select without variants, which the
 * runtime compiles but cannot format, is not reported either.
 */
export const extractSelectorsFactory: Parser.ExtractSelectorsFactory = (options) => {
  const builtinNumber = !replacesNumber(options);

  // The parameter a selector selects by, and how, where this extractor can
  // name both.
  const selection = ({ selector, variants }: Extract<Expression, { type: 'select' }>): Pick<BaseParser.Selector, 'param' | 'kind'> | undefined => {
    if (selector.type === 'var') {
      const numeric = variants.some(({ key }) => key.type === 'num' || PLURAL.has(key.value));

      return { param: selector.name, kind: numeric ? 'plural' : 'select' };
    }

    if (selector.type !== 'func' || !builtinNumber || selector.name !== 'NUMBER') return undefined;

    // `NUMBER` takes no `type` from a message: only a `FluentNumber` the app
    // hands in selects by ordinal category.
    const [first] = selector.args;

    return first?.type === 'var' ? { param: first.name, kind: 'plural' } : undefined;
  };

  const extractSelectors = (message: BaseParser.Value) => {
    const pattern = patternOf(message);

    if (pattern === undefined) return [];

    const selectors: BaseParser.Selector[] = [];
    // What is left to read, the next item last: a pattern, or an expression
    // whose arguments, selector and variants may hold a select of their own,
    // as `extractParamsFactory()` reads them.
    // A variant waits with the `when` it stands under and its own branch, so
    // only the variants being read hold a list of their own.
    const pending: ({ pattern: Pattern; when: readonly Branch[]; branch?: Branch } | { expression: Expression; when: readonly Branch[] })[] = [{ pattern, when: [] }];

    for (let item = pending.pop(); item; item = pending.pop()) {
      if ('pattern' in item) {
        const { pattern: value, branch } = item;

        if (typeof value !== 'string' && value !== null) {
          const when = branch ? [...item.when, branch] : item.when;

          for (let index = value.length - 1; index >= 0; index -= 1) {
            const element = value[index];

            if (typeof element !== 'string') pending.push({ expression: element, when });
          }
        }

        continue;
      }

      const { expression, when } = item;

      if (expression.type === 'func' || expression.type === 'term') {
        // A named argument is a literal.
        for (let index = expression.args.length - 1; index >= 0; index -= 1) {
          const arg = expression.args[index];

          if (arg.type !== 'narg') pending.push({ expression: arg, when });
        }

        continue;
      }

      if (expression.type !== 'select') continue;

      // The types promise variants, but a select written without any compiles
      // to one without the list: it fails once it renders, and selects by
      // nothing.
      const { selector, variants = [], star } = expression;
      const selected = variants.length > 0 ? selection(expression) : undefined;
      const keys = variants.map(({ key }) => String(key.value));

      if (selected !== undefined) {
        selectors.push({
          ...selected,
          branches: [...new Set(keys)],
          fallback: keys[star],
          ...(when.length > 0 ? { when } : {}),
        });
      }

      for (let index = variants.length - 1; index >= 0; index -= 1) {
        pending.push({ pattern: variants[index].value, when, ...(selected ? { branch: { param: selected.param, branch: keys[index] } } : {}) });
      }

      // The selector is resolved whichever variant renders.
      pending.push({ expression: selector, when });
    }

    return selectors;
  };

  return Object.assign(extractSelectors, { kinds: Object.freeze(['plural', 'select'] as const) });
};
