import { describe, expect, it } from 'vitest';
import parser, { extractParamsFactory, extractSelectorsFactory } from '../../src';
import { TRANSLATIONS } from '../data';

const message = (locale: string, key: string) => {
  const [namespace, ...path] = key.split('.');

  return TRANSLATIONS[locale]?.[namespace]?.[path.join('.')];
};

const initLocale = 'en';

// What a message names and selects by is pinned by the reference
// implementation; these tests cover what the adapter adds: the build-time half
// of the base parser contract, reached through its own entry point and built
// from the options `parser()` is built from.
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
    expect(extractSelectors(message('cy', 'common.dogs_exact'))).toEqual([
      { param: 'd', kind: 'plural', branches: ['zero', '0', 'one', 'two', 'few', 'many', 'other'] },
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
  });

  it('names nothing for a catalogue leaf that is no message', () => {
    expect(extractSelectors(message(initLocale, 'common.undefined'))).toEqual([]);
    expect(extractSelectors(42)).toEqual([]);
    expect(extractSelectors({ nested: 'object' })).toEqual([]);
  });

  it('is built from the options the parser beside it is built from', () => {
    const customModifiers = { plural: ({ value }: { value: string }) => value };
    const replaced = '{{n:plural; one:a; other:b;}}';

    expect(parser({ customModifiers, onReport: null }).parse(replaced, [{ n: 1 }], initLocale, 'k')).toBe('1');
    expect(extractSelectorsFactory({ customModifiers })(replaced)).toEqual([]);

    const callable = Object.assign(() => undefined, customModifiers);

    expect(parser({ customModifiers: callable, onReport: null }).parse(replaced, [{ n: 1 }], initLocale, 'k')).toBe('1');
    expect(extractSelectorsFactory({ customModifiers: callable })(replaced)).toEqual([]);

    // The parser reads `customModifiers` only as an enumerable option.
    const hidden = Object.defineProperty({ onReport: null }, 'customModifiers', { value: customModifiers, enumerable: false });

    expect(parser(hidden).parse(replaced, [{ n: 1 }], initLocale, 'k')).toBe('a');
    expect(extractSelectorsFactory(hidden)(replaced)).toEqual([{ param: 'n', kind: 'plural', branches: ['one', 'other'] }]);
  });

  it('reads a placeholder with more options than a call takes arguments', () => {
    const width = 200_000;
    const wide = `{{g; ${Array.from({ length: width }, (_, i) => `k${i}:{{n:plural; one:v;}};`).join(' ')}}}`;

    expect(extractSelectors(wide)).toHaveLength(width + 1);
  });

  it('reads every option of a comparison, and no option of a selection that can never render', () => {
    const inner = '{{n:plural; one:X;}}';
    const selector = { param: 'n', kind: 'plural', branches: ['one'] };

    expect(extractSelectors(`{{v:lt; abc:${inner};}}`)).toEqual([selector]);
    expect(extractSelectors(`{{v:lt; 1:a; 1.0:${inner};}}`)).toEqual([selector]);
    expect(extractSelectors(`{{v:ne; a:1; A:${inner};}}`)).toEqual([selector]);
    expect(extractSelectors(`{{v:eq; a:1; A:${inner};}}`)).toEqual([{ param: 'v', kind: 'select', branches: ['a', 'A'] }]);
    expect(extractSelectors(`{{a:eq; x:{{b:gt; 1:${inner};}};}}`)).toEqual([
      { param: 'a', kind: 'select', branches: ['x'] },
      { ...selector, when: [{ param: 'a', branch: 'x' }] },
    ]);
  });

  it('takes the diagnostic context the contract declares, and reads the message without it', () => {
    const dogs = message('cy', 'common.dogs');

    expect(extractSelectors(dogs, { key: 'common.dogs', locale: 'cy' })).toEqual(extractSelectors(dogs));
  });
});
