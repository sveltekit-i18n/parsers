[![npm version](https://badge.fury.io/js/@sveltekit-i18n%2Fparser-mf2.svg)](https://badge.fury.io/js/@sveltekit-i18n%2Fparser-mf2) [![Tests](https://github.com/sveltekit-i18n/parsers/actions/workflows/tests-parser-mf2.yml/badge.svg)](https://github.com/sveltekit-i18n/parsers/actions/workflows/tests-parser-mf2.yml)

# @sveltekit-i18n/parser-mf2

[Unicode MessageFormat 2](https://unicode.org/reports/tr35/tr35-messageFormat.html) for [@sveltekit-i18n/base](https://github.com/sveltekit-i18n/base), powered by [`messageformat`](https://github.com/messageformat/messageformat), the format's reference implementation and this package's only dependency. MessageFormat 2 is the Unicode standard's successor to ICU MessageFormat: variables and functions in single braces, declarations that annotate a value once for the whole message, and selection on any number of values at once. This README is a practical guide to the syntax — the full grammar and the resolution rules are in the specification.

## Features

- 🌍 **Unicode standard** – MessageFormat 2, as specified in LDML
- 📐 **Selection** – Plural categories, exact matches and several selectors at once
- 🎯 **Declarations** – `.input` and `.local` annotate a value once for the whole message
- 🔢 **Number formatting** – `:number`, `:integer`, `:currency`, `:percent`, `:unit`
- 📅 **Date/time formatting** – `:date`, `:datetime`, `:time`, registered out of the box
- 🔧 **Custom functions** – Register your own, or replace a built-in one
- 🧩 **Build-time extraction** – Read a catalogue for the parameters its messages name and the branches its selectors state
- 📝 **TypeScript** – Full type support

## Installation

```bash
npm install @sveltekit-i18n/parser-mf2
# bun add @sveltekit-i18n/parser-mf2
# deno add npm:@sveltekit-i18n/parser-mf2
```

**Note:** This parser has one external dependency (`messageformat`), which is installed automatically.

**Requirements:** Node.js 22.12, Bun 1.2 or Deno 2, or newer. Version 3 is ESM-only, expects [`@sveltekit-i18n/base`](https://github.com/sveltekit-i18n/base) 3.7 or newer as a peer dependency, whose selector types its declarations name, and builds on `messageformat` v4.

## Usage

### Basic Setup

```typescript
// src/lib/translations/index.ts
import { defineI18n } from '@sveltekit-i18n/base/kit';
import parser from '@sveltekit-i18n/parser-mf2';
import type { Config } from '@sveltekit-i18n/parser-mf2';

export const config: Config = {
  parser: parser({
    // Where a diagnostic goes; required, `null` included
    onReport: (report) => console.warn(report.message, report.error),
    // Optional: the engine's own options
    // See: https://github.com/messageformat/messageformat
  }),
  loaders: [
    {
      locale: ['en', 'cs'],
      namespace: 'home',
      routes: ['/'],
      loader: async ({ locale, namespace }) => (await import(`./${locale}/${namespace}.json`)).default,
    },
  ],
};

export const { handle, load, use, get } = defineI18n(config, {
  // The visitor's choice, where there is one; `Accept-Language` is tried next
  preferredLocale: (event) => event.cookies?.get('lang'),
});
```

Outside SvelteKit, `new I18n(config)` from `@sveltekit-i18n/base` builds the instance directly.

### Wire SvelteKit

```typescript
// src/hooks.server.ts
export { handle } from '$lib/translations';
```

```typescript
// src/routes/+layout.server.ts and src/routes/+layout.ts - the same line in both
export { load } from '$lib/translations';
```

```svelte
<!-- src/routes/+layout.svelte -->
<script>
  import { use } from '$lib/translations';

  let { data, children } = $props();

  use(() => data);
</script>

{@render children()}
```

The server negotiates the locale and loads it for the route into an instance of its own for every request, and the browser picks that up without fetching it again and follows every navigation. The core's [SvelteKit guide](https://github.com/sveltekit-i18n/base/blob/master/docs/README.md#sveltekit) covers the rest: which locale wins, `%lang%` and `%dir%` in `app.html`, and combining the hook and the loads with your own.

### Use in Components

```svelte
<script>
  import { get } from '$lib/translations';

  const i18n = get();

  let itemCount = 5;
  let gender = 'female';
</script>

<p>{i18n.t('home.items', { count: itemCount })}</p>
<p>{i18n.t('home.response', { gender })}</p>
```

`i18n.t(key, payload?)` takes the values the message's variables name; there is no per-call formatting slot, because a message states its own formatting as function options. The examples below use it.

## MessageFormat 2 Syntax

A placeholder is an expression in single braces: a variable (`{$name}`), a literal (`{|text|}`, `{42}`), or either with a function and its options (`{$count :number minimumFractionDigits=2}`). Braces, backslashes and pipes are escaped with a backslash: `\{`, `\}`, `\\`, `\|`. In a JSON catalogue each backslash is written twice, and a message with declarations or selection spans several lines, written as `\n`.

The outputs below are shown without the [bidi isolation](#bidi-isolation) marks the default settings place around a placeholder of unknown direction; they are invisible in a browser, and a test comparing strings has to expect them.

### Variables

```json
{
  "greeting": "Hello, {$name}!",
  "user": "Signed in as {$user.name}."
}
```

```javascript
i18n.t('greeting', { name: 'Alice' })
// → "Hello, Alice!"

i18n.t('user', { user: { name: 'Kat' } })
// → "Signed in as Kat."
```

A dotted name reads into an object value. A value that is no text becomes what `String()` makes of it: an object renders as `[object Object]`, an array as its elements joined by commas. An absent value - `undefined` - is not text either: the expression renders as its [fallback](#reports), `{$name}`, instead. `null` is not absence to the engine: bare, it renders as the engine's own fallback, `{�}` (the replacement character in braces), and is reported as `fallback-value` with the error the engine raised; under a function, the function decides what it makes of it - `:string` renders the text `null`, `:number` leaves the expression to the fallback.

### Functions

A function follows the operand after a colon and reads its options from the expression:

```json
{
  "count": "{$count :number} items",
  "precise": "{$value :number minimumFractionDigits=2}",
  "rounded": "{$value :integer}",
  "literal": "{42 :number} and {|plain text|}"
}
```

```javascript
i18n.t('count', { count: 1234.5 })
// → "1,234.5 items" (en) or "1 234,5 items" (cs, with a non-breaking space)

i18n.t('precise', { value: 3 })
// → "3.00"

i18n.t('rounded', { value: 1234.5 })
// → "1,235"

i18n.t('literal')
// → "42 and plain text"
```

`:number` and `:integer` take the digit, rounding, grouping and sign options of `Intl.NumberFormat` the specification lists (`minimumFractionDigits`, `useGrouping`, `signDisplay`, ...) and select on the value; `:integer` takes no fraction-digit options, and an option the specification does not list is ignored without a report. `:string` reads the operand as text and selects on it; `:offset add=1` or `subtract=1` shifts a number before it is formatted. Together with the [draft functions](#date-time-currency-percent-and-unit) registered by this package, these are the functions a message can name out of the box; [custom functions](#custom-functions) add to them.

### Declarations

A declaration annotates a value once, before the pattern, which is then written in double braces. `.input` annotates a payload variable; `.local` names a value of the message's own:

```json
{
  "photos": ".input {$count :integer}\n{{{$count} photos}}",
  "price": ".local $amount = {$value :number minimumFractionDigits=2}\n{{Price: {$amount}}}"
}
```

```javascript
i18n.t('photos', { count: 1234.5 })
// → "1,235 photos"

i18n.t('price', { value: 3 })
// → "Price: 3.00"
```

### Selection

`.match` selects a variant by one or more values. Each variant lists one key per selector - a literal, or `*` for anything - and one variant has to be `*` for every selector. A selector must be annotated: declare it with the function that selects on it.

```json
{
  "photos": ".input {$count :integer}\n.match $count\n0 {{No photos.}}\none {{One photo.}}\n* {{{$count} photos.}}",
  "response": ".input {$gender :string}\n.match $gender\nmale {{He will respond shortly.}}\nfemale {{She will respond shortly.}}\n* {{They will respond shortly.}}",
  "likes": ".input {$count :integer}\n.input {$gender :string}\n.match $count $gender\n0 * {{Nobody liked this.}}\none female {{She liked this.}}\none male {{He liked this.}}\none * {{They liked this.}}\n* * {{{$count} people liked this.}}"
}
```

```javascript
i18n.t('photos', { count: 0 })
// → "No photos."

i18n.t('photos', { count: 1 })
// → "One photo."

i18n.t('photos', { count: 5 })
// → "5 photos."

i18n.t('response', { gender: 'female' })
// → "She will respond shortly."

i18n.t('likes', { count: 1, gender: 'female' })
// → "She liked this."

i18n.t('likes', { count: 3, gender: 'female' })
// → "3 people liked this."
```

A number selects on its exact value first (`0`, `1`, `1.5`), then on its plural category for the locale: `zero`, `one`, `two`, `few`, `many`, `other`. `select=ordinal` switches `:integer` and `:number` to the ordinal categories:

```json
{
  "place": ".input {$position :integer select=ordinal}\n.match $position\none {{{$position}st}}\ntwo {{{$position}nd}}\nfew {{{$position}rd}}\n* {{{$position}th}}"
}
```

```javascript
i18n.t('place', { position: 3 })
// → "3rd"

i18n.t('place', { position: 22 })
// → "22nd"
```

### Date, Time, Currency, Percent and Unit

The specification classifies `:date`, `:datetime`, `:time`, `:currency`, `:percent` and `:unit` as DRAFT - liable to change, and outside its stability guarantee - and `messageformat` ships them apart from the required functions for that reason. This package registers them by default, so dates and money format out of the box as they do with the other official parsers, and tracks the upstream draft status: what `messageformat` ships as its draft functions is what a message can name here.

```json
{
  "today": "Today is {$date :date}",
  "long": "Today is {$date :date length=long}",
  "weekday": "{$date :date fields=year-month-day-weekday length=long}",
  "seen": "Last seen {$date :datetime}",
  "time": "At {$date :time}",
  "total": "Total: {$amount :currency currency=USD}",
  "discount": "Discount: {$rate :percent}",
  "weight": "{$mass :unit unit=kilogram}"
}
```

```javascript
const date = new Date('2024-01-15T12:00:00');

i18n.t('today', { date })
// → "Today is Jan 15, 2024" (en) or "Today is 15. 1. 2024" (cs)

i18n.t('long', { date })
// → "Today is January 15, 2024"

i18n.t('weekday', { date })
// → "Monday, January 15, 2024"

i18n.t('seen', { date })
// → "Last seen Jan 15, 2024, 12:00 PM"

i18n.t('time', { date })
// → "At 12:00 PM"

i18n.t('total', { amount: 99.99 })
// → "Total: $99.99"

i18n.t('discount', { rate: 0.15 })
// → "Discount: 15%"

i18n.t('weight', { mass: 5 })
// → "5 kg"
```

A date operand is a `Date`, milliseconds since the epoch, or text `Date` parses. `:date` takes `fields` (`weekday`, `day-weekday`, `month-day`, `month-day-weekday`, `year-month-day`, `year-month-day-weekday`) and `length` (`long`, `medium`, `short`); `:datetime` takes the same as `dateFields` and `dateLength`, plus `timePrecision` (`hour`, `minute`, `second`); `:time` takes `precision`. All three take `timeZone` and `calendar`, and the two with a time part `hour12` and `timeZoneStyle`. `:currency` requires `currency`, `:unit` requires `unit`, and both take the `Intl.NumberFormat` options of their style the specification lists, as `:percent` does; `:currency` states its fraction digits as one `fractionDigits` rather than the `Intl` pair. The option names are the specification's, not `Intl`'s: `dateStyle` or `style` names nothing and is ignored.

### Markup

```json
{
  "link": "Click {#link href=$url}here{/link}."
}
```

```javascript
i18n.t('link', { url: '/docs' })
// → "Click here."
```

Markup formats to nothing in text: this parser returns a string, so `{#link}` and `{/link}` leave only their content. Their options are still read, which is why the variables they name are [extracted](#extracting-parameters).

[`@sveltekit-i18n/extension-html`](https://github.com/sveltekit-i18n/extensions/tree/master/extension-html#parsers) renders HTML tags, not this markup: `{#link}` renders no element there either. Write the tags as text - `Read <a href="/docs">the docs</a>`, in a `.match` variant too - which the format leaves as it is, for its `<T>` to render as elements. A placeholder inside an attribute value carries its [isolation](#bidi-isolation) marks into the value - every text placeholder does, and in a right-to-left message a number or a date too. From extension-html 3.0.2, `<T>` renders every attribute but `title` without them, so `<a href="/docs/{$slug}">` links to `/docs/` and the slug. An attribute the app fills with `t()` keeps them: `href={i18n.t('docs.link', { slug })}` links to the slug between U+2068 and U+2069, which the browser percent-encodes into the path, so build the parser with `bidiIsolation: 'none'` where such an attribute interpolates.

[`@sveltekit-i18n/extension-markdown`](https://github.com/sveltekit-i18n/extensions/tree/master/extension-markdown#parsers) renders Markdown written as text, as the format leaves it, but for its backslashes: text takes one only before `\`, `{`, `}` and `|`, so a Markdown escape (`\*`), a backslash break or a backslash in a code span fails the message, which is reported as `failed-message` and returned raw. Write each such backslash as `\\`: `Price \\*5\\*` (`"Price \\\\*5\\\\*"` in JSON). Its `<T>` removes the isolation marks from a link's URL.

## Bidi Isolation

By default the engine isolates every placeholder unless both the message and the value are known to be left-to-right, so a right-to-left name inside a left-to-right sentence does not reorder the text around it. A value of unknown direction - text, unless a function states one - is wrapped in U+2068 FIRST STRONG ISOLATE and U+2069 POP DIRECTIONAL ISOLATE; one of known direction in U+2066 LEFT-TO-RIGHT ISOLATE or U+2067 RIGHT-TO-LEFT ISOLATE and U+2069 instead. A number or a date formatted for a left-to-right locale in a left-to-right message is known left-to-right on both sides and gets none. The marks are invisible in a browser, and the examples in this guide omit them. A test comparing strings has to expect them, or switch them off:

```javascript
// Under the default settings
expect(i18n.t('greeting', { name: 'Alice' })).toBe('Hello, \u2068Alice\u2069!');

// With `bidiIsolation: 'none'`
expect(i18n.t('greeting', { name: 'Alice' })).toBe('Hello, Alice!');
```

`bidiIsolation: 'none'` applies no isolation at all; `dir` states the message's base direction where the locale would guess wrong.

## Parser Options

Configure the parser with the engine's options, plus `onReport` and `cacheLimit`:

```typescript
import parser from '@sveltekit-i18n/parser-mf2';

const config = {
  parser: parser({
    onReport: (report) => console.warn(report.message, report.error),
    // Optional: how many compiled messages are kept (default 10,000)
    cacheLimit: 20000,
    // Optional engine options
    bidiIsolation: 'default',
    dir: 'auto',
    localeMatcher: 'best fit',
    functions: {},
  }),
};
```

| Option | Meaning |
| --- | --- |
| `onReport` | Where a diagnostic goes: a function, or `null` to discard reports. Required. |
| `cacheLimit` | How many compiled messages the parser keeps, 10,000 by default - see [Caching and Error Handling](#caching-and-error-handling) for when to raise it. |
| `bidiIsolation` | `'default'` isolates placeholders as [described above](#bidi-isolation); `'none'` applies no isolation. |
| `dir` | The message's base direction, `'ltr'`, `'rtl'` or `'auto'`; detected from the locale when not set. |
| `localeMatcher` | `'best fit'` or `'lookup'`, the `Intl` locale negotiation each function uses. |
| `functions` | Functions by name, spread over the draft ones: a new name adds a function, a known name replaces it. |

`onReport` is required, `null` included: this package writes to no channel of its own, so where a diagnostic goes is stated by whoever builds the parser. Pass `null` to discard reports.

### Custom Functions

A function receives the engine's context (`locales`, `dir`, `localeMatcher`, `onError`), the expression's options, and the operand, and returns a message value: an object naming its `type`, rendering itself with `toString`, and optionally stating its `dir` and selecting a variant key with `selectKey`. `messageformat/functions` exports the `MessageFunction` type, the built-in implementations (`DefaultFunctions`, `DraftFunctions`) and helpers for reading options.

```typescript
import parser from '@sveltekit-i18n/parser-mf2';
import type { MessageFunction } from 'messageformat/functions';

const upper: MessageFunction<string> = (context, options, input) => ({
  type: 'string',
  dir: 'ltr',
  toString: () => String(input).toUpperCase(),
});

const config = {
  parser: parser({ onReport: console.warn, functions: { upper } }),
};
```

```json
{
  "shout": "{$name :upper}!"
}
```

```javascript
i18n.t('shout', { name: 'alice' })
// → "ALICE!"
```

A function that throws, or returns something that is no message value, leaves its expression to the [fallback](#reports).

## Reports

A report carries `code`, the `key` and `locale` the call was made for, a one-sentence `message`, and the `error` the engine threw or handed back where there was one:

| `code` | When |
| --- | --- |
| `failed-message` | The message could not be compiled - a syntax error, or a data model error such as a selector without an annotation or a `.match` without a `*` variant - or could not be formatted at all. The raw message is returned; a leaf that is not text and cannot become any renders as the empty string. |
| `fallback-value` | One expression could not be resolved: a variable the payload lacks, a function nobody registered, or a function that rejected its operand or options. The rest of the message rendered, and the output carries the format's fallback for that expression, `{$name}`. |

```javascript
const config = {
  parser: parser({
    onReport: (report) => logger.warn(report.message, report),
  }),
};
```

A report never raises, and neither does a report channel that throws: the failure is contained and the render goes on.

## Caching and Error Handling

Compiled messages are cached per parser instance, keyed by locale and message, so repeated reads of the same message skip recompilation. The cache holds up to [`cacheLimit`](#parser-options) entries, 10,000 by default, as one count across every locale: the least recently used message makes room.

A short message takes about 1.5 to 3 KB, counting what the engine keeps outside the JavaScript heap, so the default holds some 15 to 30 MB of them. An entry grows with the length of its message and its variants: an 8,000-character text takes some 9 KB, and a match over three selectors and 36 variants over 30 KB. Raise the limit when the messages your app reads over and over do not fit: a server shares one parser across every request, so what it reads is the locales it serves times the keys the busy pages display - 20 locales of 1,000 keys each is 20,000 entries. Past the limit, the messages of one locale push out those of the next and every request compiles them again. At 50 locales of 1,000 keys, a request of text and placeholders takes some fifteen times as long as with a limit that holds them all. One whose messages format numbers takes some 25 to 40% longer, since formatting a number costs more than compiling its message. `cacheLimit: 0` compiles on every call, and `Infinity` never evicts, so memory grows with every message and locale the parser meets.

A key naming no message is nothing to format and yields the empty string; what a missing translation renders as is [`fallbackValue`](https://github.com/sveltekit-i18n/base/blob/master/docs/README.md#fallbackvalue), which base answers before this parser is called.

If a message cannot be compiled, the parser does not throw. It reports the failure through [`onReport`](#reports) and returns the raw message, so one broken translation cannot crash your page. An expression that cannot be resolved does not take the message down either: it renders as the format's fallback, `{$name}`, and is reported as `fallback-value`. `parse` always returns a string.

## TypeScript Support

```typescript
import { I18n } from '@sveltekit-i18n/base';
import parser from '@sveltekit-i18n/parser-mf2';
import type { Config, Parser } from '@sveltekit-i18n/parser-mf2';

type Payload = { applicationName: string };

const config: Config<Payload> = {
  parser: parser({
    onReport: (report: Parser.Report) => { console.warn(report.message); },
  }),
  loaders: [/* ... */],
};

const i18n = new I18n(config);

i18n.t('common.welcome', { applicationName: 'My app' })
// → ok

i18n.t('common.welcome', { aplicationName: 'My app' })
// → type error: typo caught
```

`Config<Payload>` types the payload `i18n.t` accepts; left bare, `Config` accepts any payload key. `Parser` holds the option, report and parameter types (`Parser.Options`, `Parser.Report`, `Parser.OnReport`, `Parser.Params`, `Parser.Payload`). Translation keys and their payloads are typed by [`config.schema`](https://github.com/sveltekit-i18n/base/blob/master/docs/README.md#schema), which [`@sveltekit-i18n/typegen`](https://github.com/sveltekit-i18n/typegen) fills from your catalogue through this parser's extractor - see [Extracting Parameters](#extracting-parameters).

## Extracting Parameters

What a message expects of its payload is fixed when the message is written, so a catalogue can be read for its parameters instead of them being discovered at render time. `extractParamsFactory` is the build-time half of the base parser contract, a named export beside the default one: a message scanner is of no use while rendering, so the package declares `sideEffects: false` and a bundle that never reaches it drops it.

```typescript
import { extractParamsFactory } from '@sveltekit-i18n/parser-mf2';

const extractParams = extractParamsFactory();

extractParams('.input {$count :integer}\n.match $count\n0 {{No photos.}}\n* {{{$count} photos.}}');
// → [{ name: 'count', kind: 'number', values: ['0'], optional: false }]
```

Each parameter is reported once, in the order the message first names it, and says what every expression naming it says together. `name` is the payload key, arbitrary text rather than an identifier, so whatever writes it down quotes it. `kind` is what the function annotating the expression narrows the value to:

| Expression | `kind` |
| --- | --- |
| `{$value}` | `'unknown'` |
| `{$value :number}`, `:integer`, `:offset`, `:currency`, `:percent`, `:unit` | `'number'` |
| `{$value :string}` | `'string'` |
| `{$value :date}`, `:datetime`, `:time` | `'date'` - a `Date` or milliseconds since the epoch |
| `{$value :custom}` | `'unknown'` - a function the specification does not define narrows nothing |
| `minimumFractionDigits=$digits`, `{#b class=$cls}` | `'unknown'` - an option is the function's, or the markup's, to read |

A parameter several expressions name accepts what all of them say together, and `unknown` is the top of that lattice rather than a member of it: it is what a parameter accepts while nothing has narrowed it, and it drops out the moment something does. So `{$value}` alone reports `unknown`, while `{$value} of {$value :number}` reports `'number'`.

A declaration names a parameter too. `.input {$count :integer}` annotates `count` for the whole message; `.local $total = {$price :number}` is the message's own variable, never reported, but `price`, which its expression reads, is - with the kind the local's function gives it, wherever the local is used. A selector names its parameter outright, through a local where it is declared as one. `values` lists the variant keys of a `:string` selector and the exact numeric keys of a numeric one, which are the keys that are values of the parameter - `one`/`few`/`other` are categories the locale decides for a number the caller does not choose, and `*` is the catch-all rather than a value. It is a hint and never a closed set: a value none of them matches takes the `*` variant rather than failing.

`optional` reports a parameter every expression naming it puts inside a variant, since only some variants of the message use it, and `when` names those variants - one `{ param, branch }` per selector, `branch` being the key or `*` - so a generator can emit a discriminated payload instead of the flat approximation. Named outside every variant once, in a declaration, as a selector or in a pattern message, the parameter is expected outright.

Build the extractor from the same options `parser()` is built from, for symmetry: the syntax is the specification's and a custom function narrows nothing, so no option changes what a message names. `onReport` and `cacheLimit` are not among them - extraction reports and caches nothing.

Only the text of a message is scanned. A translation leaf that is not text names no parameters rather than throwing, and neither does a message this parser cannot compile.

This is what types `t` and `l` by key and payload: [`@sveltekit-i18n/typegen`](https://github.com/sveltekit-i18n/typegen), a Vite plugin, runs the config the module it is pointed at exports as `config`, reads every message through the extractor and writes the schema, which it registers for every config that states no [`schema`](https://github.com/sveltekit-i18n/base/blob/master/docs/README.md#schema) of its own, so there is nothing to wire. It is told which package the extractor comes from:

```javascript
// vite.config.js
typegen({ config: 'src/lib/translations/index.ts', extractParams: { from: '@sveltekit-i18n/parser-mf2' } })
```

No option is needed, since none changes what a message names. The plugin hands any it is given to the factory as JSON, so `functions` could not reach the extractor either.

## Extracting Selectors

`extractSelectorsFactory` is the other build-time export, the optional [selector extraction](https://github.com/sveltekit-i18n/base/blob/master/docs/README.md#message-selector-extraction) of the base parser contract: it reports each selector of a `.match`, so a catalogue checker can tell whether a locale's message has every branch that locale needs - a Czech plural with only `one` and `*` has no variant of its own for `few`. Like `extractParamsFactory`, it is a named export a bundle that never reaches it drops, and it takes the same options.

```typescript
import { extractSelectorsFactory } from '@sveltekit-i18n/parser-mf2';

const extractSelectors = extractSelectorsFactory();

extractSelectors.kinds; // ['plural', 'ordinal', 'select']

extractSelectors('.input {$count :integer}\n.match $count\n0 {{No photos.}}\none {{One photo.}}\n* {{{$count} photos.}}');
// -> [{ param: 'count', kind: 'plural', branches: ['0', 'one', '*'], fallback: '*' }]
```

Each selector is reported by its position in the `.match`, as a selection of the payload variable it reads, through any `.local` in between, with the keys its variants list at that position, each by its value - a quoted `|one|` as `one`, a number in its own spelling, and the nameless catch-all as `*`, which a quoted `|*|` also reads as - and `*`, the catch-all, as the `fallback`. `:number` and `:integer` select by plural category (`'plural'`), also under `select=cardinal`, by ordinal one under `select=ordinal` (`'ordinal'`) and by the value alone under `select=exact` (`'select'`). `:offset` and `:percent` ignore what a `select` of their own says and select by plural category too, unless the number they read carries a `select`, as `$n` declared by `.input {$n :number select=ordinal}` does: they then select by that one, provided they state a literal `select` themselves. `:string` selects by the value (`'select'`). A selector that reads no payload variable, one through a function that does not select or through one `functions` replaces, and one whose `select` - its own on `:number` and `:integer`, or the one it carries - selects by none of these - a variable, one a local carries without a literal of its own, or `plural`, which the formatter hands `Intl.PluralRules` as a type it rejects, so the message renders its `*` variant for any number no exact key equals - are not reported. To a numeric selector a quoted `|*|` is a literal no value equals, as `1.0` is one no number formats as; a `:string` selector selects it for the value `*`, a branch apart from the catch-all, which `branches` lists once, as `*`. A leaf that is not text, and a message this parser cannot compile, yield no selectors.

## Examples

### Complete Multi-page App

```typescript
// src/lib/translations/index.ts
import { defineI18n } from '@sveltekit-i18n/base/kit';
import parser from '@sveltekit-i18n/parser-mf2';
import type { Config } from '@sveltekit-i18n/parser-mf2';

export const config: Config = {
  parser: parser({ onReport: console.warn }),
  loaders: [
    {
      locale: ['en', 'cs'],
      namespace: 'common',
      loader: async ({ locale, namespace }) => (await import(`./${locale}/${namespace}.json`)).default,
    },
    {
      locale: ['en', 'cs'],
      namespace: 'home',
      routes: ['/'],
      loader: async ({ locale, namespace }) => (await import(`./${locale}/${namespace}.json`)).default,
    },
  ],
};

export const { handle, load, use, get } = defineI18n(config);
```

`hooks.server.ts`, both root layout files and the root `+layout.svelte` are wired as in [Wire SvelteKit](#wire-sveltekit).

```jsonc
// src/lib/translations/en/common.json
{
  "app.name": "My App",
  "nav.home": "Home",
  "nav.about": "About",
  "items": ".input {$count :integer}\n.match $count\n0 {{You have no items.}}\none {{You have one item.}}\n* {{You have {$count} items.}}"
}
```

```svelte
<!-- src/routes/+page.svelte -->
<script>
  import { get } from '$lib/translations';

  const i18n = get();

  let cartItems = 3;
</script>

<h1>{i18n.t('common.app.name')}</h1>
<p>Current locale: {i18n.locale}</p>
<p>{i18n.t('common.items', { count: cartItems })}</p>
```

## Comparison

**MessageFormat 2 (parser-mf2):**
```json
{
  "items": ".input {$count :integer}\n.match $count\n0 {{no items}}\none {{one item}}\n* {{{$count} items}}"
}
```

**ICU (parser-icu):**
```json
{
  "items": "{count, plural, =0 {no items} one {one item} other {# items}}"
}
```

**Curly (parser-curly):**
```json
{
  "items": "{{count:plural; 0:no items; one:one item; other:{{count:number}} items;}}"
}
```

All three select by the locale's plural categories. ICU's `other` and MessageFormat 2's `*` catch every category a message leaves out, while a Curly message writes each category its locale uses. MessageFormat 2 is the Unicode standard's current format, ICU the one it succeeds, and Curly the smallest of the three; choose based on your preference and requirements.

## More Resources

- 📖 [Unicode MessageFormat 2](https://unicode.org/reports/tr35/tr35-messageFormat.html) – The specification
- 📚 [messageformat](https://github.com/messageformat/messageformat) – The reference implementation
- 🌐 [sveltekit-i18n.github.io](https://sveltekit-i18n.github.io) – The documentation site, with a live playground
- 🎨 [All Parsers](https://github.com/sveltekit-i18n/parsers) – Parser overview
- 💡 [Playground](https://sveltekit-i18n.github.io/playground) – Runs this parser, beside the other ones
- 📋 [Changelog](https://github.com/sveltekit-i18n/parsers/blob/master/parser-mf2/CHANGELOG.md) – Version history

## Issues

If you're facing issues with this parser, create a ticket [here](https://github.com/sveltekit-i18n/lib/issues).

## Sponsor

You can support the maintenance of this package through
[GitHub Sponsors](https://github.com/sponsors/sveltekit-i18n).

## License

MIT
