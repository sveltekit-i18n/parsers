# Parsers

Message parsers for [sveltekit-i18n](https://github.com/sveltekit-i18n/lib). These parsers handle the interpolation of dynamic values in your translations. While designed for [@sveltekit-i18n/base](https://github.com/sveltekit-i18n/base), they can be used with any library – they don't require [Svelte](https://github.com/sveltejs/svelte) or [SvelteKit](https://github.com/sveltejs/kit).

## Available Parsers

### [@sveltekit-i18n/parser-curly](./parser-curly)

[![npm version](https://badge.fury.io/js/@sveltekit-i18n%2Fparser-curly.svg)](https://badge.fury.io/js/@sveltekit-i18n%2Fparser-curly) [![Tests](https://github.com/sveltekit-i18n/parsers/actions/workflows/tests-parser-curly.yml/badge.svg)](https://github.com/sveltekit-i18n/parsers/actions/workflows/tests-parser-curly.yml)

The [Curly Message Format](https://curlymessage.dev) — placeholders, defaults, modifiers, comparisons and plural selection in double curly braces — resolved by [`@curly-message/parser`](https://github.com/curly-message/parsers), the format's reference implementation.

```bash
npm install @sveltekit-i18n/parser-curly
```

**Features:**
- Simple placeholder syntax: `{{name}}`
- Built-in modifiers: `number`, `date`, `currency`, `ago`
- Plural selection by the locale's CLDR categories: `{{count:plural; one:item; other:items;}}`, and `ordinal`
- Conditional rendering: `{{state; active:Online; default:Offline;}}`
- Comparison operators: `eq`, `ne`, `lt`, `gt`, `lte`, `gte`
- Custom modifiers support
- Build-time parameter extraction: `extractParamsFactory`, which [`@sveltekit-i18n/typegen`](https://github.com/sveltekit-i18n/typegen) reads to fill `config.schema`
- Build-time selector extraction: `extractSelectorsFactory`, which reports the plurals and selects a message states, so a catalogue checker can find a locale's missing branches
- Message description for editors and linters: `cst`
- One dependency: the format's reference implementation

**Example:**
```json
{
  "greeting": "Hello, {{name}}!",
  "items": "You have {{count:number;}} {{count:plural; one:item; other:items;}}.",
  "price": "Price: {{value:currency;}}",
  "updated": "Updated {{date:ago;}}"
}
```

[📖 Full documentation](./parser-curly/README.md)

### [@sveltekit-i18n/parser-icu](./parser-icu)

[![npm version](https://badge.fury.io/js/@sveltekit-i18n%2Fparser-icu.svg)](https://badge.fury.io/js/@sveltekit-i18n%2Fparser-icu) [![Tests](https://github.com/sveltekit-i18n/parsers/actions/workflows/tests-parser-icu.yml/badge.svg)](https://github.com/sveltekit-i18n/parsers/actions/workflows/tests-parser-icu.yml)

ICU message format parser powered by [`intl-messageformat`](https://www.npmjs.com/package/intl-messageformat).

```bash
npm install @sveltekit-i18n/parser-icu
```

**Features:**
- Industry-standard [ICU message syntax](https://unicode-org.github.io/icu/userguide/format_parse/messages/)
- Plural rules: `{count, plural, one {# item} other {# items}}`
- Select format: `{gender, select, male {He} female {She} other {They}}`
- Number formatting: `{price, number, ::currency/USD}`
- Date/time formatting: `{date, date, ::yyyyMMdd}`
- Build-time parameter extraction: `extractParamsFactory`, which [`@sveltekit-i18n/typegen`](https://github.com/sveltekit-i18n/typegen) reads to fill `config.schema`
- Build-time selector extraction: `extractSelectorsFactory`, which reports the plurals and selects a message states, so a catalogue checker can find a locale's missing branches

**Example:**
```json
{
  "greeting": "Hello, {name}!",
  "items": "You have {count, plural, =0 {no items} one {# item} other {# items}}.",
  "response": "{gender, select, male {He} female {She} other {They}} will respond shortly."
}
```

[📖 Full documentation](./parser-icu/README.md)

### [@sveltekit-i18n/parser-mf2](./parser-mf2)

[![npm version](https://badge.fury.io/js/@sveltekit-i18n%2Fparser-mf2.svg)](https://badge.fury.io/js/@sveltekit-i18n%2Fparser-mf2) [![Tests](https://github.com/sveltekit-i18n/parsers/actions/workflows/tests-parser-mf2.yml/badge.svg)](https://github.com/sveltekit-i18n/parsers/actions/workflows/tests-parser-mf2.yml)

[Unicode MessageFormat 2](https://unicode.org/reports/tr35/tr35-messageFormat.html) parser powered by [`messageformat`](https://github.com/messageformat/messageformat), the format's reference implementation.

```bash
npm install @sveltekit-i18n/parser-mf2
```

**Features:**
- The Unicode standard's successor to ICU MessageFormat
- Variables and functions: `{$count :integer}`, `{$price :currency currency=USD}`
- Declarations: `.input {$count :integer}`, `.local $total = {$price :number}`
- Selection with plural categories and exact matches: `.match $count` / `0 {{None}}` / `one {{One}}` / `* {{{$count}}}`
- Date, time, currency, percent and unit formatting out of the box
- Build-time parameter extraction: `extractParamsFactory`, which [`@sveltekit-i18n/typegen`](https://github.com/sveltekit-i18n/typegen) reads to fill `config.schema`
- Build-time selector extraction: `extractSelectorsFactory`, which reports the plurals and selects a message states, so a catalogue checker can find a locale's missing branches

**Example:**
```json
{
  "greeting": "Hello, {$name}!",
  "items": ".input {$count :integer}\n.match $count\n0 {{You have no items.}}\none {{You have one item.}}\n* {{You have {$count} items.}}",
  "response": ".input {$gender :string}\n.match $gender\nmale {{He will respond shortly.}}\nfemale {{She will respond shortly.}}\n* {{They will respond shortly.}}"
}
```

[📖 Full documentation](./parser-mf2/README.md)

### [@sveltekit-i18n/parser-i18next](./parser-i18next)

[![npm version](https://badge.fury.io/js/@sveltekit-i18n%2Fparser-i18next.svg)](https://badge.fury.io/js/@sveltekit-i18n%2Fparser-i18next) [![Tests](https://github.com/sveltekit-i18n/parsers/actions/workflows/tests-parser-i18next.yml/badge.svg)](https://github.com/sveltekit-i18n/parsers/actions/workflows/tests-parser-i18next.yml)

The [i18next](https://www.i18next.com) interpolation and formatting syntax, for translation files that already exist in it — an adapter over `i18next` itself, so a message renders as it did there.

```bash
npm install @sveltekit-i18n/parser-i18next
```

**Features:**
- i18next placeholders: `{{name}}`, `{{- html}}`, `{{user.name}}`
- Built-in formats with their argument syntax: `{{n, currency(USD)}}`, `{{d, datetime(dateStyle: long)}}`
- Per-call `formatParams` and custom formats
- i18next's own `interpolation` options and `missingInterpolationHandler`
- Build-time parameter extraction: `extractParamsFactory`, which [`@sveltekit-i18n/typegen`](https://github.com/sveltekit-i18n/typegen) reads to fill `config.schema`
- `extractSelectorsFactory`, which reports no selector: i18next chooses plurals and contexts by key suffix (`key_one`, `key_male`), outside the message
- One dependency: `i18next` itself, about 44 kB minified

**Example:**
```json
{
  "greeting": "Hi {{name}}!",
  "price": "{{amount, currency(USD)}}",
  "updated": "{{days, relativetime}}",
  "guests": "{{names, list}}"
}
```

[📖 Full documentation](./parser-i18next/README.md)

### [@sveltekit-i18n/parser-fluent](./parser-fluent)

[![npm version](https://badge.fury.io/js/@sveltekit-i18n%2Fparser-fluent.svg)](https://badge.fury.io/js/@sveltekit-i18n%2Fparser-fluent) [![Tests](https://github.com/sveltekit-i18n/parsers/actions/workflows/tests-parser-fluent.yml/badge.svg)](https://github.com/sveltekit-i18n/parsers/actions/workflows/tests-parser-fluent.yml)

[Fluent](https://projectfluent.org), Mozilla's localization system, formatted by [`@fluent/bundle`](https://github.com/projectfluent/fluent.js/tree/main/fluent-bundle), its JavaScript runtime.

```bash
npm install @sveltekit-i18n/parser-fluent
```

**Features:**
- Variables and placeables: `{ $name }`
- Selection on plural categories, exact numbers and strings: `{ $count ->` / `[one] One item` / `*[other] { $count } items` / `}`
- `NUMBER()` and `DATETIME()`, and every `Intl` option through `FluentNumber` and `FluentDateTime` values in the payload
- Terms, per locale: shared fragments such as a brand name, with grammatical forms of their own
- Custom functions, and Fluent's `useIsolating` and `transform`
- Build-time parameter extraction: `extractParamsFactory`, which [`@sveltekit-i18n/typegen`](https://github.com/sveltekit-i18n/typegen) reads to fill `config.schema`
- Build-time selector extraction: `extractSelectorsFactory`, which reports the plurals and selects a message states, so a catalogue checker can find a locale's missing branches

**Example:**
```json
{
  "greeting": "Hello, { $name }!",
  "items": "{ $count ->\n    [0] You have no items.\n    [one] You have one item.\n   *[other] You have { $count } items.\n}",
  "welcome": "Welcome to { -brand }!"
}
```

[📖 Full documentation](./parser-fluent/README.md)

## Choosing a Parser

### Use `parser-curly` if:
- You want a small, specified syntax with a conformance set behind it
- You need a lightweight solution
- You prefer simple, readable syntax
- You want to create custom modifiers easily
- Your translation needs are straightforward

### Use `parser-icu` if:
- You need industry-standard ICU message format
- You're migrating from other i18n libraries that use ICU
- You want built-in number/date/time formatting options
- You're comfortable with ICU syntax

### Use `parser-mf2` if:
- You want the Unicode standard's current message format, MessageFormat 2
- You need selection on several values at once, or a value declared once and formatted in one place
- You want number, date, time, currency, percent and unit formatting stated inside the message
- You want a message format that other tooling, in other languages, reads too

### Use `parser-i18next` if:
- Your translation files are already written for i18next
- You want i18next's own engine rendering them, so nothing changes on the way
- You need its built-in `number`, `currency`, `datetime`, `relativetime` and `list` formats
- A dependency of about 44 kB is a fair price for not rewriting a catalogue

### Use `parser-fluent` if:
- Your translations are already written in Fluent, or you want Mozilla's localization system
- You want terms: a product name and its grammatical forms kept in one place per locale
- You want selection on plural categories, exact numbers and strings, with a default variant

### What each one costs

[`BENCH.md`](./BENCH.md) measures the parsers beside each other, in one run on one machine: the size each adds to a browser bundle, the time of a parse and of an extraction per kind of message, and the heap a parser holds. Each is measured on a message written in its own format, so the figures are of a format and its implementation together.

## Using Parsers

### With sveltekit-i18n

The main `sveltekit-i18n` package includes `parser-curly` by default:

```javascript
import { I18n } from 'sveltekit-i18n';

const config = {
  // parser-curly is already included
  loaders: [/* ... */],
};

export const i18n = new I18n(config);
```

### With @sveltekit-i18n/base

Use any parser with the base package:

```javascript
import { I18n } from '@sveltekit-i18n/base';
import parser from '@sveltekit-i18n/parser-curly';
// or: import parser from '@sveltekit-i18n/parser-icu';
// or: import parser from '@sveltekit-i18n/parser-mf2';
// or: import parser from '@sveltekit-i18n/parser-i18next';
// or: import parser from '@sveltekit-i18n/parser-fluent';

const config = {
  parser: parser({
    // Where diagnostics go; every official parser requires it, and `null` discards them
    onReport: console.warn,
    // parser-specific options
  }),
  loaders: [/* ... */],
};

export const i18n = new I18n(config);
```

In a SvelteKit app, hand the config to `defineI18n(config, { preferredLocale })` from `@sveltekit-i18n/base/kit` (base 3.1 and newer) instead: it returns `handle`, `load`, `use` and `get`, and the server builds an instance per request. See the core's [SvelteKit guide](https://github.com/sveltekit-i18n/base/blob/master/docs/README.md#sveltekit); `sveltekit-i18n` users import the same from `sveltekit-i18n/kit`.

### Rendering Markup

[`@sveltekit-i18n/extension-html`](https://github.com/sveltekit-i18n/extensions/tree/master/extension-html) renders the HTML tags a message carries as elements, and [`@sveltekit-i18n/extension-markdown`](https://github.com/sveltekit-i18n/extensions/tree/master/extension-markdown) the Markdown, CommonMark's inline syntax; each through its `<T>` component, and each makes the payload inert itself. The parser runs first and has to pass the tags or the Markdown through:

| Parser | With `extension-html` | With `extension-markdown` |
| --- | --- | --- |
| `parser-curly` | Passes markup through. Inside an option value, write an entity's `;` as `\;` ([Escaping](./parser-curly/README.md#escaping)). | Passes Markdown through. A backslash before whitespace or `\` is curly's own escape: write a backslash break as `\\` ([Escaping](./parser-curly/README.md#escaping)). |
| `parser-icu` | Needs `ignoreTag: true`, or a tag is ICU's own syntax and the message fails ([Parser Options](./parser-icu/README.md#parser-options)). | Needs `ignoreTag: true` for an autolink (`<https://example.com>`), or it is ICU's own syntax and the message fails ([Parser Options](./parser-icu/README.md#parser-options)). |
| `parser-mf2` | Passes HTML tags written as text through; MF2's own markup (`{#b}`, `{/b}`) renders no element. Its isolation marks reach an attribute value: `<T>` of extension-html 3.0.2 or newer removes them, while an attribute filled with `t()` needs `bidiIsolation: 'none'` ([Markup](./parser-mf2/README.md#markup)). | Passes Markdown written as text through. Its text takes a backslash only before `\`, `{`, `}` and `\|`: write a Markdown escape or a backslash break as `\\`, or the message fails ([Markup](./parser-mf2/README.md#markup)). |
| `parser-i18next` | Passes markup through. Keep the default `escapeValue: false` ([Usage](./parser-i18next/README.md#usage)). | Passes Markdown through. Keep the default `escapeValue: false` ([Usage](./parser-i18next/README.md#usage)). |
| `parser-fluent` | Passes HTML tags written as text through. Its isolation marks reach an attribute value: `<T>` of extension-html 3.0.2 or newer removes them, while an attribute filled with `t()` needs `useIsolating: false` ([Whitespace and Line Starts](./parser-fluent/README.md#whitespace-and-line-starts)). | Passes Markdown written as text through. A line after the first must not start with `[`, `*` or `.`, nor hold a blank other than a space among the blanks it starts with: start emphasis there with `_` (`_new_`), and put an empty string literal before any other such line, `{ "" }[the docs](/docs)`, as a literal such as `{ "[" }` carries its isolation marks into the markup. A brace is written as a string literal, `{ "{" }`, and a lone carriage return as an escape, `{ "\u000D" }` ([Whitespace and Line Starts](./parser-fluent/README.md#whitespace-and-line-starts)). |

## Creating Custom Parsers

You can create your own parser to support any message syntax you need.

### Basic Structure

A parser is a function that returns an object with a `parse` method. What base guarantees before it calls `parse`, and what it requires back, is the [parser contract](https://github.com/sveltekit-i18n/base/blob/master/docs/README.md#the-parser-contract); this repository keeps it as a set of checks in [`contract/`](./contract) that every shipped parser runs against itself:

```javascript
const customParser = (config = {}) => ({
  parse: (value, params, locale, key) => {
    // value: the translation from your JSON file; usually a string, but any
    //   value can arrive (a number, null, an array, an object)
    // params: array of parameters passed to t()
    // locale: current locale (e.g., 'en', 'cs')
    // key: translation key (e.g., 'common.greeting')

    // Return the interpolated string, and never throw
    return value;
  },
});
```

`parse` runs during render and base does not catch what it throws, so a parser hands back anything it cannot handle as it is and keeps every error inside. Each example below starts by handing a non-string value back untouched.

### Example: Simple Template Literals

```javascript
const templateParser = () => ({
  parse: (value, params) => {
    if (typeof value !== 'string') return value;
    const vars = params[0] || {};
    return value.replace(/\${(\w+)}/g, (_, key) => vars[key] ?? key);
  },
});

// Usage in translations:
// { "greeting": "Hello, ${name}!" }
```

### Example: Mustache-style Syntax

```javascript
const mustacheParser = () => ({
  parse: (value, params) => {
    if (typeof value !== 'string') return value;
    const vars = params[0] || {};
    return value.replace(/\{\{(\w+)\}\}/g, (_, key) => vars[key] ?? '');
  },
});

// Usage in translations:
// { "greeting": "Hello, {{name}}!" }
```

### Example: Advanced with Modifiers

```javascript
const advancedParser = (config = {}) => ({
  parse: (value, params, locale) => {
    if (typeof value !== 'string') return value;
    const vars = params[0] || {};
    
    return value.replace(/\{(\w+)(?::(\w+))?\}/g, (match, key, modifier) => {
      const val = vars[key];
      
      if (modifier === 'upper') return String(val).toUpperCase();
      if (modifier === 'lower') return String(val).toLowerCase();
      if (modifier === 'number') {
        // Intl throws on a locale tag that is not well-formed.
        try { return new Intl.NumberFormat(locale).format(val); } catch { return String(val); }
      }
      
      return val ?? key;
    });
  },
});

// Usage in translations:
// { "greeting": "Hello, {name:upper}!", "count": "{value:number}" }
```

### The Build-time Half

A parser may also export `extractParamsFactory` (typed `Parser.ExtractParamsFactory` in `@sveltekit-i18n/base`): given the options the parser is built from, it returns a function reporting the parameters a message names. It is a separate named export rather than a member of the parser object, so a bundle that never reaches it drops it, and the core never calls it; a schema generator such as [`@sveltekit-i18n/typegen`](https://github.com/sveltekit-i18n/typegen) does. See [the build-time half](https://github.com/sveltekit-i18n/base/blob/master/docs/README.md#the-build-time-half) of the parser contract. It may likewise export `extractSelectorsFactory` (`Parser.ExtractSelectorsFactory`, base 3.7): a function reporting the plurals and selects a message states, with the `kinds` it can report on it, so a catalogue checker can find a locale's message that lacks a branch the locale needs. See [message selector extraction](https://github.com/sveltekit-i18n/base/blob/master/docs/README.md#message-selector-extraction).

### Using Your Custom Parser

```javascript
import { I18n } from '@sveltekit-i18n/base';
import customParser from './custom-parser';

const config = {
  parser: customParser(),
  loaders: [/* ... */],
};

export const i18n = new I18n(config);
```

## Parser Configuration

Each parser accepts its own configuration options. Check the specific parser documentation:

- [parser-curly options](./parser-curly/README.md#options)
- [parser-icu options](./parser-icu/README.md#parser-options)
- [parser-mf2 options](./parser-mf2/README.md#parser-options)
- [parser-i18next options](./parser-i18next/README.md#options)
- [parser-fluent options](./parser-fluent/README.md#parser-options)

## Documentation

- 🌐 [sveltekit-i18n.github.io](https://sveltekit-i18n.github.io) – The documentation site, with a live playground
- 📖 [Complete Documentation Index](https://github.com/sveltekit-i18n/lib/tree/master/docs/INDEX.md) – All guides and references
- 🚀 [Getting Started](https://github.com/sveltekit-i18n/lib/tree/master/docs/GETTING_STARTED.md) – Quick tutorial
- 📚 [Best Practices](https://github.com/sveltekit-i18n/lib/tree/master/docs/BEST_PRACTICES.md) – Production patterns

## TypeScript Support

All official parsers include full TypeScript support:

```typescript
import parser from '@sveltekit-i18n/parser-curly';
import type { Config } from '@sveltekit-i18n/parser-curly';

const config: Config = {
  parser: parser({
    onReport: console.warn,
    // typed options
  }),
  loaders: [/* ... */],
};
```

Translation keys and their payloads are typed by [`config.schema`](https://github.com/sveltekit-i18n/base/blob/master/docs/README.md#schema): each key mapped to the payload its message expects. [`@sveltekit-i18n/typegen`](https://github.com/sveltekit-i18n/typegen), a Vite plugin, fills it from the app's own catalogue, reading every message through the parser's `extractParamsFactory` — each parser's README says which package and options to name. [`@sveltekit-i18n/extension-typed-access`](https://github.com/sveltekit-i18n/extensions/tree/master/extension-typed-access) types its member form, `t.cart.summary.itemCount({ count: 3 })`, from the same schema, payloads included.

## Contributing

For general contribution guidelines, see the [Contributing Guide](https://github.com/sveltekit-i18n/lib/blob/master/CONTRIBUTING.md).

Issues for these parsers live in the shared tracker, [sveltekit-i18n/lib](https://github.com/sveltekit-i18n/lib/issues).

## Sponsor

You can support the maintenance of these packages through
[GitHub Sponsors](https://github.com/sponsors/sveltekit-i18n).

## License

MIT
