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
  const builtinNumber = !Object.prototype.hasOwnProperty.call(options?.functions ?? {}, 'NUMBER');

  return (message) => {
    // A catalogue leaf is arbitrary data; only text can name parameters, and
    // only text the parser compiles whole.
    if (typeof message !== 'string') return [];

    let pattern: Pattern;

    try {
      pattern = compile(message);
    } catch {
      return [];
    }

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
