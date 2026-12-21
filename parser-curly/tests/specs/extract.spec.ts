import { describe, expect, it } from 'vitest';
import parser, { extractParamsFactory, extractSelectorsFactory } from '../../src';
import { TRANSLATIONS } from '../data';

const message = (locale: string, key: string) => {
  const [namespace, ...path] = key.split('.');

  return TRANSLATIONS[locale]?.[namespace]?.[path.join('.')];
};

const initLocale = 'en';

// What a message names is pinned by the reference implementation; these tests
// cover what the adapter adds: the build-time half of the base parser
// contract, reached through its own entry point and built from the options
// `parser()` is built from.
describe('extractParamsFactory', () => {
  it('names what a message expects of its payload', () => {
    const extractParams = extractParamsFactory();

    expect(extractParams(message(initLocale, 'common.greeting'))).toEqual([{ name: 'name', kind: 'unknown', optional: true }]);
    expect(extractParams(message(initLocale, 'common.number'))).toEqual([{ name: 'value', kind: 'number', optional: false }]);
    expect(extractParams(message(initLocale, 'common.date'))).toEqual([{ name: 'value', kind: ['date', 'string'], optional: false }]);
    expect(extractParams(message(initLocale, 'common.inherited'))).toEqual([
      { name: 'constructor', kind: 'unknown', optional: false },
      { name: 'toString', kind: 'unknown', optional: false },
      { name: '__proto__', kind: 'unknown', optional: false },
    ]);
  });

  it('names nothing for a catalogue leaf that is no message', () => {
    const extractParams = extractParamsFactory();

    expect(extractParams(message(initLocale, 'common.undefined'))).toEqual([]);
    expect(extractParams(42)).toEqual([]);
  });

  it('takes the diagnostic context the contract declares, and reads the message without it', () => {
    const extractParams = extractParamsFactory();
    const greeting = message(initLocale, 'common.greeting');

    expect(extractParams(greeting, { key: 'common.greeting', locale: initLocale })).toEqual(extractParams(greeting));
  });

  it('is built from the options the parser beside it is built from', () => {
    const customModifiers = { test: ({ value }: { value: string }) => value };
    const custom = message(initLocale, 'common.custom');
    const { parse } = parser({ customModifiers, onReport: null });

    expect(parse(custom, [{ value: 'X' }], initLocale, 'common.custom')).toBe('X');
    expect(extractParamsFactory({ customModifiers })(custom)).toEqual([{ name: 'value', kind: 'unknown', optional: false }]);
  });

  it('reads a modifier the message names but nobody registered as narrowing nothing', () => {
    expect(extractParamsFactory()(message(initLocale, 'common.unknown_modifier'))).toEqual([{ name: 'value', kind: 'unknown', optional: true }]);
  });

  it('names the placeholder holding a nested one beside it', () => {
    expect(extractParamsFactory()('{{a:eq; x:{{b}}; default:-;}}')).toEqual([
      { name: 'a', kind: 'unknown', values: ['x'], optional: true },
      { name: 'b', kind: 'unknown', optional: false },
    ]);
  });
});

describe('extractSelectorsFactory', () => {
  const extractSelectors = extractSelectorsFactory();

  it('names the kinds a curly message can select by', () => {
    expect(extractSelectors.kinds).toEqual(['plural', 'ordinal', 'select']);
    expect(Object.isFrozen(extractSelectors.kinds)).toBe(true);
  });

  it('lists the option keys of a plural, an ordinal and an eq selection, with no fallback', () => {
    expect(extractSelectors('{{n:plural; one:item; other:items; default:-;}}')).toEqual([
      { param: 'n', kind: 'plural', branches: ['one', 'other'] },
    ]);
    expect(extractSelectors('{{n:ordinal; one:st; two:nd; few:rd; other:th;}}')).toEqual([
      { param: 'n', kind: 'ordinal', branches: ['one', 'two', 'few', 'other'] },
    ]);
    expect(extractSelectors('{{g:eq; male:He; female:She; default:They;}} {{g; x:X;}}')).toEqual([
      { param: 'g', kind: 'select', branches: ['male', 'female'] },
      { param: 'g', kind: 'select', branches: ['x'] },
    ]);
  });

  it('names each option key by its value, as the modifier compares it', () => {
    const escaped = '{{g; a\\:b:colon; default:none;}}';
    const padded = '{{g;  male  :He; default:-;}}';
    const render = (source: string, g: string) => parser({ onReport: null }).parse(source, [{ g }], initLocale, 'k');

    expect(extractSelectors(escaped)).toEqual([{ param: 'g', kind: 'select', branches: ['a:b'] }]);
    expect(render(escaped, 'a:b')).toBe('colon');
    expect(extractSelectors(padded)).toEqual([{ param: 'g', kind: 'select', branches: ['male'] }]);
    expect(render(padded, 'male')).toBe('He');
  });

  it('lists an exact-number key beside the categories', () => {
    expect(extractSelectors(message('cy', 'common.dogs_exact'))).toEqual([
      { param: 'd', kind: 'plural', branches: ['zero', '0', 'one', 'two', 'few', 'many', 'other'] },
    ]);
  });

  it('lists a key once, and reads only the first default as one', () => {
    expect(extractSelectors('{{n:plural; one:a; one:b; default:x; default:y; other:c;}}')).toEqual([
      { param: 'n', kind: 'plural', branches: ['one', 'other'] },
    ]);
  });

  it('reports every selection where it stands, under the branches that enclose it', () => {
    expect(extractSelectors(message('cy', 'common.pets_nested'))).toEqual([
      { param: 'c', kind: 'plural', branches: ['0'] },
      { param: 'd', kind: 'plural', branches: ['zero', 'one', 'two', 'few', 'many', 'other'], when: [{ param: 'c', branch: '0' }] },
      // The inline default renders under no branch the selection lists.
      { param: 'd', kind: 'plural', branches: ['zero', 'one', 'two', 'few', 'many', 'other'] },
      { param: 'c', kind: 'plural', branches: ['zero', 'one', 'two', 'few', 'many', 'other'] },
    ]);
    expect(extractSelectors('{{a:eq; x:{{b:gt; 1:{{n:plural; one:{{m:ordinal; other:th;}};}};}};}}')).toEqual([
      { param: 'a', kind: 'select', branches: ['x'] },
      { param: 'n', kind: 'plural', branches: ['one'], when: [{ param: 'a', branch: 'x' }] },
      { param: 'm', kind: 'ordinal', branches: ['other'], when: [{ param: 'a', branch: 'x' }, { param: 'n', branch: 'one' }] },
    ]);
  });

  it('reports no selection nested past the depth the parser resolves', () => {
    const nested = (depth: number) => `${'{{n:plural; one:'.repeat(depth)}x${';}}'.repeat(depth)}`;
    const render = (source: string) => parser({ onReport: null }).parse(source, [{ n: 1 }], initLocale, 'k');

    expect(render(nested(8))).toBe('x');
    expect(render(nested(9))).toBe('');
    expect(extractSelectors(nested(8))).toHaveLength(8);
    expect(extractSelectors(nested(9))).toHaveLength(8);
  });

  it('reads a message nested deeper than the call stack holds', () => {
    const depth = 20_000;

    expect(extractSelectors(`${'{{n:plural; one:'.repeat(depth)}x${';}}'.repeat(depth)}`)).toHaveLength(8);
  });

  it('reads a placeholder with more options than a call takes arguments', () => {
    const width = 200_000;
    const wide = `{{g; ${Array.from({ length: width }, (_, i) => `k${i}:{{n:plural; one:v;}};`).join(' ')}}}`;
    const selectors = extractSelectors(wide);

    expect(parser({ onReport: null }).parse(wide, [{ g: `k${width - 1}`, n: 1 }], initLocale, 'k')).toBe('v');
    expect(selectors).toHaveLength(width + 1);
    expect(selectors[0].branches).toHaveLength(width);
    expect(selectors[1]).toEqual({ param: 'n', kind: 'plural', branches: ['one'], when: [{ param: 'g', branch: 'k0' }] });
    expect(selectors.at(-1)).toEqual({ param: 'n', kind: 'plural', branches: ['one'], when: [{ param: 'g', branch: `k${width - 1}` }] });
  });

  it('reports nothing under a branch an earlier key of the same value shadows', () => {
    const render = (source: string, values: Record<string, unknown>) => parser({ onReport: null }).parse(source, [values], initLocale, 'k');
    const eq = '{{g; x:a; X:{{n:plural; one:b;}};}}';
    const plural = '{{c:plural; 1:a; 1.0:{{n:plural; one:b;}}; one:c; one:{{m:plural; one:d;}};}}';

    expect(render(eq, { g: 'X', n: 1 })).toBe('a');
    expect(render(plural, { c: 1, n: 1, m: 1 })).toBe('a');
    expect(extractSelectors(eq)).toEqual([{ param: 'g', kind: 'select', branches: ['x', 'X'] }]);
    expect(extractSelectors(plural)).toEqual([{ param: 'c', kind: 'plural', branches: ['1', '1.0', 'one'] }]);
  });

  it('reads a key of whitespace alone as no number, which shadows none', () => {
    const blank = '{{n:plural; \\ :a; 0:{{m:plural; one:b; other:c;}}; other:z;}}';

    expect(parser({ onReport: null }).parse(blank, [{ n: 0, m: 1 }], initLocale, 'k')).toBe('b');
    expect(extractSelectors(blank)).toEqual([
      { param: 'n', kind: 'plural', branches: [' ', '0', 'other'] },
      { param: 'm', kind: 'plural', branches: ['one', 'other'], when: [{ param: 'n', branch: '0' }] },
    ]);
  });

  it('reports no selection over no key, no comparison, and no modifier nobody registered', () => {
    expect(extractSelectors('{{:eq; x:{{n:plural; one:a;}}; default:-;}} {{; x:{{n:plural; one:a;}};}}')).toEqual([]);
    expect(parser({ onReport: null }).parse('{{:eq; x:{{n:plural; one:a;}}; default:-;}}', [{ '': 'x', n: 1 }], initLocale, 'k')).toBe('-');
    expect(extractSelectors('{{:plural; one:a;}} {{v:ne; a:b;}} {{v:gte; 1:b;}} {{v:zz; a:b;}} {{v}} {{v:number}}')).toEqual([]);
  });

  it('reports a selection with no options as one that lists no branch', () => {
    expect(extractSelectors('{{n:plural; default:-;}}')).toEqual([{ param: 'n', kind: 'plural', branches: [] }]);
  });

  it('names nothing for a leaf that is no message, or text the grammar derives no placeholder from', () => {
    expect(extractSelectors(message(initLocale, 'common.undefined'))).toEqual([]);
    expect(extractSelectors(42)).toEqual([]);
    expect(extractSelectors({ nested: 'object' })).toEqual([]);
    expect(extractSelectors('{{n:plural; one:a')).toEqual([]);
  });

  it('is built from the options the parser beside it is built from', () => {
    const customModifiers = { plural: ({ value }: { value: string }) => value };
    const replaced = '{{n:plural; one:a; other:b;}}';

    expect(parser({ customModifiers, onReport: null }).parse(replaced, [{ n: 1 }], initLocale, 'k')).toBe('1');
    expect(extractSelectorsFactory({ customModifiers })(replaced)).toEqual([]);
    expect(extractSelectorsFactory({ customModifiers: { eq: customModifiers.plural } })('{{g; x:X;}}')).toEqual([]);

    const callable = Object.assign(() => undefined, customModifiers);

    expect(parser({ customModifiers: callable, onReport: null }).parse(replaced, [{ n: 1 }], initLocale, 'k')).toBe('1');
    expect(extractSelectorsFactory({ customModifiers: callable })(replaced)).toEqual([]);

    // The parser reads `customModifiers` only as an own, enumerable option.
    const inherited = Object.assign(Object.create({ customModifiers }) as object, { onReport: null });
    const hidden = Object.defineProperty({ onReport: null }, 'customModifiers', { value: customModifiers, enumerable: false });

    [inherited, hidden].forEach((options) => {
      expect(parser(options).parse(replaced, [{ n: 1 }], initLocale, 'k')).toBe('a');
      expect(extractSelectorsFactory(options)(replaced)).toEqual([{ param: 'n', kind: 'plural', branches: ['one', 'other'] }]);
    });
  });

  it('takes the diagnostic context the contract declares', () => {
    const dogs = message('cy', 'common.dogs');

    expect(extractSelectors(dogs, { key: 'common.dogs', locale: 'cy' })).toEqual(extractSelectors(dogs));
  });
});
