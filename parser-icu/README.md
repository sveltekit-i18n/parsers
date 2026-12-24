[![npm version](https://badge.fury.io/js/@sveltekit-i18n%2Fparser-icu.svg)](https://badge.fury.io/js/@sveltekit-i18n%2Fparser-icu) [![Tests](https://github.com/sveltekit-i18n/parsers/actions/workflows/tests-parser-icu.yml/badge.svg)](https://github.com/sveltekit-i18n/parsers/actions/workflows/tests-parser-icu.yml)

# @sveltekit-i18n/parser-icu

ICU message format parser for [@sveltekit-i18n/base](https://github.com/sveltekit-i18n/base), powered by [`intl-messageformat`](https://www.npmjs.com/package/intl-messageformat). This brings industry-standard [ICU message syntax](https://unicode-org.github.io/icu/userguide/format_parse/messages/) to your SvelteKit applications.

## Features

- 🌍 **Industry standard** – ICU message format used worldwide
- 📐 **Advanced plurals** – Complex plural rules for any language
- 🎯 **Select format** – Gender and other categorical selections
- 🔢 **Number formatting** – Locale-aware number display
- 📅 **Date/time formatting** – Full internationalization support
- 🔧 **Flexible** – Rich formatting options
- 🧩 **Build-time extraction** – Read a catalogue for the parameters its messages name and the branches its selectors state
- 📝 **TypeScript** – Full type support

## Installation

```bash
npm install @sveltekit-i18n/parser-icu
# bun add @sveltekit-i18n/parser-icu
# deno add npm:@sveltekit-i18n/parser-icu
```

**Note:** This parser has an external dependency, `intl-messageformat`, which is installed automatically.

**Requirements:** Node.js 22, Bun 1.2 or Deno 2, or newer. Version 3 is ESM-only, expects [`@sveltekit-i18n/base`](https://github.com/sveltekit-i18n/base) 3.7 or newer as a peer dependency, whose selector types its declarations name, and builds on `intl-messageformat` v13.

## Usage

### Basic Setup

```typescript
// src/lib/translations/index.ts
import { defineI18n } from '@sveltekit-i18n/base/kit';
import parser from '@sveltekit-i18n/parser-icu';
import type { Config } from '@sveltekit-i18n/parser-icu';

export const config: Config = {
  parser: parser({
    // Where a diagnostic goes; required, `null` included
    onReport: (report) => console.warn(report.message, report.error),
    // Optional: Intl.MessageFormat options
    // See: https://formatjs.github.io/docs/intl-messageformat/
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

## ICU Message Syntax

### Simple Messages

Basic text with simple placeholders:

```json
{
  "greeting": "Hello, {name}!",
  "welcome": "Welcome to {appName}."
}
```

```javascript
i18n.t('greeting', { name: 'Alice' })
// → "Hello, Alice!"
```

### Plural Format

Handle pluralization with proper grammar:

```json
{
  "items": "You have {count, plural, =0 {no items} one {# item} other {# items}}.",
  "photos": "{count, plural, =0 {No photos.} =1 {One photo.} other {# photos.}}"
}
```

```javascript
i18n.t('items', { count: 0 })
// → "You have no items."

i18n.t('items', { count: 1 })
// → "You have 1 item."

i18n.t('items', { count: 5 })
// → "You have 5 items."
```

**Plural categories:** `zero`, `one`, `two`, `few`, `many`, `other`

Use `#` to display the actual number, or `=N` for exact matches.

### Select Format

Choose text based on a value (like gender):

```json
{
  "response": "{gender, select, male {He} female {She} other {They}} will respond shortly.",
  "role": "{role, select, admin {Administrator} user {User} guest {Guest} other {Unknown}}",
  "status": "{status, select, active {✓ Active} inactive {✗ Inactive} other {? Unknown}}"
}
```

```javascript
i18n.t('response', { gender: 'female' })
// → "She will respond shortly."

i18n.t('role', { role: 'admin' })
// → "Administrator"
```

### SelectOrdinal Format

For ordinal numbers (1st, 2nd, 3rd, etc.):

```json
{
  "birthday": "It's my cat's {count, selectordinal, one {#st} two {#nd} few {#rd} other {#th}} birthday!",
  "place": "You finished {position, selectordinal, one {#st} two {#nd} few {#rd} other {#th}}!"
}
```

```javascript
i18n.t('birthday', { count: 1 })
// → "It's my cat's 1st birthday!"

i18n.t('birthday', { count: 3 })
// → "It's my cat's 3rd birthday!"

i18n.t('place', { position: 22 })
// → "You finished 22nd!"
```

### Number Formatting

Format numbers according to locale:

```json
{
  "price": "The price is: {value, number}",
  "currency": "Total: {amount, number, ::currency/USD}",
  "percent": "Discount: {value, number, ::percent}",
  "compact": "Population: {count, number, ::compact-short}"
}
```

```javascript
i18n.t('price', { value: 1234.56 })
// → "The price is: 1,234.56" (en) or "The price is: 1 234,56" (cs, grouped by a no-break space)

i18n.t('currency', { amount: 99.99 })
// → "Total: $99.99"

i18n.t('percent', { value: 0.15 })
// → "Discount: 15%"

i18n.t('compact', { count: 1500000 })
// → "Population: 1.5M"
```

### Date and Time Formatting

Format dates according to locale:

```json
{
  "today": "Today is: {date, date}",
  "full": "Date: {date, date, ::yyyyMMdd}",
  "time": "Time: {timestamp, time, ::HHmm}",
  "datetime": "Last seen: {value, date, ::MMMddyyyy} at {value, time, ::HHmmss}"
}
```

```javascript
i18n.t('today', { date: new Date() })
// → "Today is: 1/15/2024" (en) or "Today is: 15. 1. 2024" (cs)

i18n.t('full', { date: new Date(2024, 0, 15) })
// → "Date: 01/15/2024" (en) or "Date: 15. 01. 2024" (cs)
// A skeleton picks the fields; the locale orders and separates them.

i18n.t('time', { timestamp: new Date(2024, 0, 15, 14, 30) })
// → "Time: 14:30" (HH asks for a 24-hour clock)
```

### Nested Messages

Combine multiple formats:

```json
{
  "notification": "{count, plural, =0 {No new messages} one {One new message from {sender}} other {# new messages, latest from {sender}}}",
  "cart": "Your cart has {items, plural, =0 {no items} one {# item} other {# items}} totaling {total, number, ::currency/USD}"
}
```

```javascript
i18n.t('notification', { count: 1, sender: 'Alice' })
// → "One new message from Alice"

i18n.t('notification', { count: 5, sender: 'Bob' })
// → "5 new messages, latest from Bob"

i18n.t('cart', { items: 3, total: 149.97 })
// → "Your cart has 3 items totaling $149.97"
```

## Parser Options

Configure the parser with Intl.MessageFormat options, plus `onReport` and `cacheLimit`:

```typescript
import parser from '@sveltekit-i18n/parser-icu';

const config = {
  parser: parser({
    onReport: (report) => console.warn(report.message, report.error),
    // Optional: how many compiled messages are kept (default 10,000)
    cacheLimit: 20000,
    // Optional MessageFormat options
    ignoreTag: false,
    captureLocation: false,
    // See: https://formatjs.github.io/docs/intl-messageformat/#intlmessageformat-constructor
  }),
};
```

`onReport` is required, `null` included: this package writes to no channel of its own, so where a diagnostic goes is stated by whoever builds the parser. Pass `null` to discard reports.

`cacheLimit` is how many compiled messages the parser keeps - see [Caching and Error Handling](#caching-and-error-handling) for when to raise it.

`ignoreTag: true` reads every tag as text. [`@sveltekit-i18n/extension-html`](https://github.com/sveltekit-i18n/extensions/tree/master/extension-html#parsers), which renders the markup a message carries as elements, needs it: without it `<b>` is this parser's own rich-text syntax, and a message is reported as `failed-message` and returned raw whenever its payload carries no callback for a tag or a tag carries an attribute, as `<a href="/docs">` does. [`@sveltekit-i18n/extension-markdown`](https://github.com/sveltekit-i18n/extensions/tree/master/extension-markdown#parsers) needs it for an autolink (`<https://example.com>`), which this parser otherwise reads as a tag and fails. Build the [extractor](#extracting-parameters) with it too.

A report carries `code`, the `key` and `locale` the call was made for, a one-sentence `message`, and the `error` the formatter threw where there was one:

| `code` | When |
| --- | --- |
| `failed-message` | The message could not be compiled (malformed ICU syntax) or formatted (a payload variable is missing). The raw message is returned; a leaf that is not text and cannot become any renders as the empty string. |
| `unserializable-output` | A payload value, or a tag callback, yielded something the message could not be rendered into text with. The pieces are joined and something is lost on the way. |

## Format Options

The third parameter of `i18n.t()` defines named formats for the call, as `intl-messageformat`'s `formats` (`Partial<Formats>`): `Intl` options under a style name, per `number`, `date` and `time`. A message names the style in its placeholder:

```json
{
  "price": "The price is: {value, number, twoDecimals}",
  "published": "Published: {value, date, verbose}"
}
```

```svelte
<script module>
  const formats = {
    number: {
      twoDecimals: { minimumFractionDigits: 2, maximumFractionDigits: 2 },
    },
    date: {
      verbose: { year: 'numeric', month: 'long', day: 'numeric' },
    },
  };
</script>

<script>
  import { get } from '$lib/translations';

  const i18n = get();
</script>

<!-- Number formatting -->
<p>{i18n.t('price', { value: 1234.5 }, formats)}</p>
<!-- → "The price is: 1,234.50" -->

<!-- Date formatting -->
<p>{i18n.t('published', { value: new Date(2024, 0, 15) }, formats)}</p>
<!-- → "Published: January 15, 2024" -->
```

A style the call does not define falls back to the ones `intl-messageformat` ships (`short`, `medium`, `long` and `full` for dates and times, `integer`, `currency` and `percent` for numbers).

A message compiled with a `formats` object is cached under that object, so keep it where it outlives a render: in `<script module>`, as above, or in a module of its own. A `formats` object in a component's instance `<script>` is made again for every instance of the component, and on the server for every render, so what it caches serves that instance only; an object literal written in the call caches nothing past the call. A message compiled with the object copies its `number`, `date` and `time` maps then, and keeps the options of each style by reference, except those of a style named like one `intl-messageformat` ships, which it copies too: a style added, removed or replaced afterwards, a map replaced, or an option changed inside a style named like a shipped one does not reach that message while it is cached, while an option changed inside any other style does. To change the formats, pass a new object: a Svelte deep `$state` object keeps its identity when changed, so reassign it, or hold it in `$state.raw` or `$derived`.

## Caching and Error Handling

Compiled messages are cached per parser instance, keyed by locale and message, so repeated reads of the same message skip recompilation. The cache holds up to [`cacheLimit`](#parser-options) entries, 10,000 by default, as one count across every locale: the least recently used message makes room. Per-call [format options](#format-options) change the compilation, so each `formats` object keeps a cache of its own, bounded by the same `cacheLimit` and gone once the object is: a parser holds at most `cacheLimit` × (1 + the `formats` objects still alive) messages, and an object made for one render takes nothing from the messages every render reads.

An entry's size depends on its message; on Node 22, as process memory: a message of text alone with none of `'`, `#`, `<`, `{` or `}` keeps the catalogue's own string and takes some 1.5 to 3 KB beside its text, however long it is, and a short message with a placeholder - a greeting, a plural or a select of a hundred characters or so - some 4 to 8 KB, so the default holds some 15 to 30 MB of the one and 40 to 80 MB of the other. Every other message - one with a placeholder, a tag, an apostrophe or a `#` - is read character by character and grows with the text it holds, variants included, by some 30 bytes a character, about 50 for a character outside Latin-1 (Czech's `ř`, Cyrillic, CJK): a 500-character paragraph with a placeholder takes some 18 KB, a nested plural of 36 variants some 80 KB, and an 8,000-character text with one placeholder some 250 to 400 KB (text alone read this way can shrink once it is first shown). `cacheLimit` counts messages, not bytes: size it by the working set below, then check what that many of your largest such messages take - 10,000 entries of 8,000-character messages with a placeholder are some 2.5 to 4 GB. Raise the limit when the messages your app reads over and over do not fit: a server shares one parser across every request, so what it reads is the locales it serves times the keys the busy pages display - 20 locales of 1,000 keys each is 20,000 entries. Past the limit, the messages of one locale push out those of the next and every request compiles them again; at 50 locales of 1,000 keys a request takes about five times as long as with a limit that holds them all. `cacheLimit: 0` compiles on every call, and `Infinity` never evicts, so memory grows with every message and locale the parser meets.

Every message the parser formats, per-call `formats` included, draws on one set of `Intl` formatters kept per parser instance: one per locale and options, up to 1,000 date and time formatters and 10,000 number formats and plural rules, the oldest making room. A per-call style whose options are not plain data (an option inherited from a prototype, or read through a getter) is built for the call instead, so it always shows what it reads. A `formatters` set in the parser options replaces the kept set and is used as it is. Its functions can take TypeScript's own `Intl` option types, such as `Intl.NumberFormatOptions`, on any lib: a number format's options are typed as either those or `intl-messageformat`'s, which lists `trailingZeroDisplay: 'stripToMinimum'`. A `getNumberFormat` whose parameters are left to be inferred still casts its options where they reach `Intl.NumberFormat`. A kept formatter goes on showing what the host's `Intl` had when it was built, its locale data and its default time zone: on a host whose default zone changes while it runs (Node, Bun or Deno with `process.env.TZ` set at runtime), a date or time that names no `timeZone` keeps the zone it was first formatted in.

A kept formatter holds native memory - on Node 22 some 30 KB for a date or time formatter, up to 5 KB for plural rules and 2 KB for a number format, so about 100 MB per parser with every kind at its limit. Each distinct locale and option value is a formatter of its own, so the kinds fill only when those values are many; but a locale or a value that comes from the visitor - a `timeZone` or `currency` read from a cookie or a header - can fill one alone. Check such a value against a known set before it reaches a message. Past a limit, each new formatter makes room for the next: an app that formats with more than 1,000 distinct date and time options and locales per parser builds a formatter on most such calls, several times as slow, and on Node and Deno the formatters it drops are freed only at the engine's next full collection, which a steady stream of new ones can put off by gigabytes; the process keeps the memory it grew to.

A key naming no message is nothing to format and yields the empty string; what a missing translation renders as is [`fallbackValue`](https://github.com/sveltekit-i18n/base/blob/master/docs/README.md#fallbackvalue), which base answers before this parser is called.

If a message cannot be compiled (malformed ICU syntax) or formatted (for example, a payload variable is missing), the parser does not throw. It reports the failure through [`onReport`](#parser-options) and returns the raw message, so one broken translation cannot crash your page. A report channel that throws is contained too.

`parse` always returns a string. `IntlMessageFormat.format()` yields the message in pieces as soon as a value it interpolates is not text - an object in the payload, or a tag callback returning one - and this parser joins them, reporting `unserializable-output`. Rich, non-string output belongs to a parser that declares it (base admits one) or to an extension that renders parts; it is not what this parser promises.

## TypeScript Support

Full TypeScript support with complete type definitions:

```typescript
import { I18n } from '@sveltekit-i18n/base';
import parser from '@sveltekit-i18n/parser-icu';
import type { Config } from '@sveltekit-i18n/parser-icu';

const config: Config = {
  parser: parser({ onReport: console.warn }),
  loaders: [/* ... */],
};

const i18n = new I18n(config);
```

All ICU message format options and configurations are fully typed. Translation keys and their payloads are typed by [`config.schema`](https://github.com/sveltekit-i18n/base/blob/master/docs/README.md#schema), which [`@sveltekit-i18n/typegen`](https://github.com/sveltekit-i18n/typegen) fills from your catalogue through this parser's extractor - see [Extracting Parameters](#extracting-parameters).

## Extracting Parameters

What a message expects of its payload is fixed when the message is written, so a catalogue can be read for its parameters instead of them being discovered at render time. `extractParamsFactory` is the build-time half of the base parser contract, a named export beside the default one: a message scanner is of no use while rendering, so the package declares `sideEffects: false` and a bundle that never reaches it drops it.

```typescript
import { extractParamsFactory } from '@sveltekit-i18n/parser-icu';

const extractParams = extractParamsFactory();

extractParams('You have {count, plural, =0 {no photos} other {# photos}}.');
// -> [{ name: 'count', kind: 'number', values: ['0'], optional: false }]
```

Each parameter is reported once, in the order the message first names it - but for the options of a `select`, a `plural` or a `selectordinal` under an integer key (`0`, `12`), which are read before its others, in ascending order - and says what every placeholder naming it says together. `name` is the payload key, arbitrary text rather than an identifier, so whatever writes it down quotes it. `kind` is what the placeholder's format narrows the value to:

| Placeholder | `kind` |
| --- | --- |
| `{value}` | `'unknown'` |
| `{value, number, ...}` | `'number'` |
| `{value, date, ...}`, `{value, time, ...}` | `'date'` - a `Date` or milliseconds since the epoch |
| `{value, select, ...}` | `'string'` |
| `{value, plural, ...}`, `{value, selectordinal, ...}` | `'number'` |
| `<value>...</value>` | `'function'` - the callback the payload carries for the tag |

A parameter several placeholders name accepts what all of them say together, and `unknown` is the top of that lattice rather than a member of it: it is what a parameter accepts while nothing has narrowed it, and it drops out the moment something does. So `{value}` alone reports `unknown`, while `{value} of {value, number}` reports `'number'`.

`values` lists a `select`'s option keys and a plural's exact matches (`=0`, `=1`), which are the option keys that are values of the parameter - a plural's `one`/`few`/`other` are categories the locale decides for a number the caller does not choose, and `other` is a fallback branch rather than a value. It is a hint and never a closed set: a value none of them matches takes the `other` branch rather than failing.

`optional` reports a parameter every placeholder naming it puts inside a selector branch, since only some branches of the message use it, and `when` names those branches outermost first so a generator can emit a discriminated payload instead of the flat approximation. Named outside every branch once, the parameter is expected outright.

Build the extractor from the same options `parser()` is built from: an option that changes what a message means changes what it names. `ignoreTag: true` turns `<b>text</b>` into literal text, and the callback the payload carried for it is gone. `formatters` and `cacheLimit` reach nothing here - extraction formats and caches nothing.

Only the text of a message is scanned. A translation leaf that is not text names no parameters rather than throwing, and neither does a message this parser cannot compile.

This is what types `t` and `l` by key and payload: [`@sveltekit-i18n/typegen`](https://github.com/sveltekit-i18n/typegen), a Vite plugin, runs the config the module it is pointed at exports as `config`, reads every message through the extractor and writes the schema, which it registers for every config that states no [`schema`](https://github.com/sveltekit-i18n/base/blob/master/docs/README.md#schema) of its own, so there is nothing to wire. It is told which package the extractor comes from and the options the parser is built with:

```javascript
// vite.config.js
typegen({
  config: 'src/lib/translations/index.ts',
  extractParams: { from: '@sveltekit-i18n/parser-icu', options: { ignoreTag: true } },
})
```

The plugin hands `options` to the factory as JSON, so only data reaches the extractor: `formatters` cannot be passed, and it changes nothing extraction reports.

## Extracting Selectors

`extractSelectorsFactory` is the other build-time export, the optional [selector extraction](https://github.com/sveltekit-i18n/base/blob/master/docs/README.md#message-selector-extraction) of the base parser contract: it reports each `plural`, `selectordinal` and `select` a message states, so a catalogue checker can tell whether a locale's message has every branch that locale needs - a Czech `plural` with only `one` and `other` has no branch of its own for `few`. Like `extractParamsFactory`, it is a named export a bundle that never reaches it drops, and it takes the same options.

```typescript
import { extractSelectorsFactory } from '@sveltekit-i18n/parser-icu';

const extractSelectors = extractSelectorsFactory();

extractSelectors.kinds; // ['plural', 'ordinal', 'select']

extractSelectors('{count, plural, =0 {no photos} one {# photo} other {# photos}}');
// -> [{ param: 'count', kind: 'plural', branches: ['=0', 'one', 'other'], fallback: 'other' }]
```

Each selector is reported where it stands, in the order the message states them, with its option keys by their value - the integer keys (`0`, `12`), and what stands under them, before its others, in ascending order - an exact match in ICU's own spelling, such as `=0`, beside the categories - and `other` as the `fallback` where the message states it, the branch every value no other branch takes renders through; a message the options let leave `other` out (`requiresOtherClause: false`) has no `fallback`. `selectordinal` is `'ordinal'`. A selector inside a branch of another carries `when`, the enclosing branches outermost first. A leaf that is not text, and a message this parser cannot compile, yield no selectors.

## Examples

### Complete Multi-page App

```typescript
// src/lib/translations/index.ts
import { defineI18n } from '@sveltekit-i18n/base/kit';
import parser from '@sveltekit-i18n/parser-icu';
import type { Config } from '@sveltekit-i18n/parser-icu';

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
  "items": "You have {count, plural, =0 {no items} one {# item} other {# items}}."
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

## When to Use ICU Parser

### Use parser-icu if:
- ✅ You need industry-standard ICU message format
- ✅ You're migrating from other i18n libraries (react-intl, vue-i18n, etc.)
- ✅ You want comprehensive number/date/time formatting
- ✅ You're comfortable with ICU syntax

### Use parser-curly if:
- ✅ You want one small dependency: the format's reference implementation
- ✅ You prefer simpler, more readable syntax
- ✅ You need a lightweight solution
- ✅ Plural and ordinal selection by CLDR category is all the selection you need

## Comparison

**ICU (parser-icu):**
```json
{
  "items": "You have {count, plural, =0 {no items} one {# item} other {# items}}."
}
```

**Curly (parser-curly):**
```json
{
  "items": "You have {{count:plural; 0:no items; one:{{count:number}} item; other:{{count:number}} items;}}."
}
```

Both select by the locale's plural categories. ICU's `other` catches every category a message leaves out, while a Curly message writes each category its locale uses. Choose based on your preference and requirements.

## More Resources

- 📖 [ICU Message Format Guide](https://unicode-org.github.io/icu/userguide/format_parse/messages/) – Official ICU documentation
- 📚 [FormatJS Documentation](https://formatjs.github.io/docs/intl-messageformat/) – intl-messageformat docs
- 🌐 [sveltekit-i18n.github.io](https://sveltekit-i18n.github.io) – The documentation site, with a live playground
- 🎨 [All Parsers](https://github.com/sveltekit-i18n/parsers) – Parser overview
- 💡 [Playground](https://sveltekit-i18n.github.io/playground) – Runs this parser, beside the other ones
- 📋 [Changelog](https://github.com/sveltekit-i18n/parsers/blob/master/parser-icu/CHANGELOG.md) – Version history

## Issues

If you're facing issues with this parser, create a ticket [here](https://github.com/sveltekit-i18n/lib/issues).

## Sponsor

You can support the maintenance of this package through
[GitHub Sponsors](https://github.com/sponsors/sveltekit-i18n).

## License

MIT
