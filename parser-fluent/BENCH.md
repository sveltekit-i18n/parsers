# Benchmark

What `npm run bench` measured on `@sveltekit-i18n/parser-fluent` 3.1.0, written by the release that published it. A pull request compares its branch with its base in a comment; this file keeps the figures of each release beside its code.

Node v24.24.0, linux x64; times are medians of 11 processes, each the median of its rounds, and heap held is the median of as many processes again, each giving one reading per row. A spread leaves out a quarter of a row's samples, rounded down, at each end. Sizes include the parser's dependencies. Heap held is the JavaScript heap: what ICU allocates for an `Intl` object is outside it.
Dependencies: @fluent/bundle 0.19.1.

## Sizes

Bytes of a browser bundle, the dependencies included: the same on every machine.

| Row | Value |
| --- | ---: |
| browser bundle of parser(), minified | 14,314 B |
| browser bundle of parser(), minified and gzipped | 5,347 B |
| browser bundle of parser() and extractParamsFactory, minified | 16,496 B |
| browser bundle of parser() and extractParamsFactory, minified and gzipped | 6,223 B |
| browser bundle of parser() and extractSelectorsFactory, minified | 15,734 B |
| browser bundle of parser() and extractSelectorsFactory, minified and gzipped | 5,911 B |

## Times

Microseconds and milliseconds, of one machine at one time: compare them only with figures measured beside them.

| Row | Median | Spread |
| --- | ---: | --- |
| parser(options) | 0.286 µs | 0.213 µs to 0.309 µs |
| parse, plain text, a message parsed for the first time | 4.06 µs | 4.01 µs to 4.13 µs |
| parse, plain text, the same message again | 0.0654 µs | 0.0649 µs to 0.0682 µs |
| extractParams, plain text | 2.35 µs | 2.33 µs to 2.37 µs |
| parse, one placeholder, a message parsed for the first time | 4.05 µs | 3.99 µs to 4.11 µs |
| parse, one placeholder, the same message again | 0.326 µs | 0.313 µs to 0.334 µs |
| extractParams, one placeholder | 3.31 µs | 3.26 µs to 3.37 µs |
| parse, plural, a message parsed for the first time | 10.2 µs | 10.1 µs to 10.3 µs |
| parse, plural, the same message again | 3.03 µs | 2.5 µs to 3.07 µs |
| extractParams, plural | 7.79 µs | 7.75 µs to 7.83 µs |
| parse, select, a message parsed for the first time | 7.34 µs | 7.29 µs to 7.53 µs |
| parse, select, the same message again | 0.289 µs | 0.282 µs to 0.318 µs |
| extractParams, select | 7.18 µs | 7.11 µs to 7.22 µs |
| parse, number, a message parsed for the first time | 6.44 µs | 6.32 µs to 6.61 µs |
| parse, number, the same message again | 1.71 µs | 1.7 µs to 1.73 µs |
| extractParams, number | 3.49 µs | 3.43 µs to 3.68 µs |
| parse, date, a message parsed for the first time | 9.3 µs | 8.95 µs to 9.85 µs |
| parse, date, the same message again | 3.14 µs | 2.62 µs to 3.17 µs |
| extractParams, date | 4.12 µs | 4.07 µs to 4.31 µs |
| extractParams over a catalogue of 10,000 messages | 52.7 ms | 47.7 ms to 53.9 ms |
| extractSelectors, plain text | 2.21 µs | 2.21 µs to 2.23 µs |
| extractSelectors, one placeholder | 2.84 µs | 2.81 µs to 2.86 µs |
| extractSelectors, plural | 6.04 µs | 6.01 µs to 6.1 µs |
| extractSelectors, select | 5.79 µs | 5.77 µs to 5.82 µs |
| extractSelectors, number | 3.22 µs | 3.21 µs to 3.24 µs |
| extractSelectors, date | 3.83 µs | 3.79 µs to 3.84 µs |
| extractSelectors over a catalogue of 10,000 messages | 42 ms | 41.7 ms to 42.1 ms |

## Heap

Bytes of the JavaScript heap a parser holds, the same on every run of one Node version, to a fraction of a byte.

| Row | Median | Spread |
| --- | ---: | --- |
| JS heap held per parser built and dropped, from 200 to 600 parsers | 0 B/parser | 0 B/parser to 0.4 B/parser |
| JS heap held per message parsed, from 2,502 to 4,998 messages | 910 B/message | 910 B/message |
| JS heap held per message parsed, from 60,000 to 100,002 messages | 0 B/message | 0 B/message |
| JS heap held per parse of a message parsed before, over 40,000 parses | 0 B/parse | 0 B/parse |
