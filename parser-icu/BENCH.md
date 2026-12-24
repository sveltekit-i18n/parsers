# Benchmark

What `npm run bench` measured on `@sveltekit-i18n/parser-icu` 3.2.0, written by the release that published it. A pull request compares its branch with its base in a comment; this file keeps the figures of each release beside its code.

Node v24.24.0, linux x64; times are medians of 11 processes, each the median of its rounds, and heap held is the median of as many processes again, each giving one reading per row. A spread leaves out a quarter of a row's samples, rounded down, at each end. Sizes include the parser's dependencies. Heap held is the JavaScript heap: what ICU allocates for an `Intl` object is outside it.
Dependencies: intl-messageformat 13.0.0.

## Sizes

Bytes of a browser bundle, the dependencies included: the same on every machine.

| Row | Value |
| --- | ---: |
| browser bundle of parser(), minified | 36,450 B |
| browser bundle of parser(), minified and gzipped | 11,098 B |
| browser bundle of parser() and extractParamsFactory, minified | 38,172 B |
| browser bundle of parser() and extractParamsFactory, minified and gzipped | 11,754 B |
| browser bundle of parser() and extractSelectorsFactory, minified | 37,458 B |
| browser bundle of parser() and extractSelectorsFactory, minified and gzipped | 11,525 B |

## Times

Microseconds and milliseconds, of one machine at one time: compare them only with figures measured beside them.

| Row | Median | Spread |
| --- | ---: | --- |
| parser(options) | 0.327 µs | 0.315 µs to 0.373 µs |
| parse, plain text, a message parsed for the first time | 6.19 µs | 6.08 µs to 6.34 µs |
| parse, plain text, the same message again | 0.181 µs | 0.168 µs to 0.19 µs |
| extractParams, plain text | 0.871 µs | 0.811 µs to 0.917 µs |
| parse, one placeholder, a message parsed for the first time | 8.45 µs | 8.22 µs to 8.48 µs |
| parse, one placeholder, the same message again | 0.475 µs | 0.47 µs to 0.487 µs |
| extractParams, one placeholder | 1.6 µs | 1.58 µs to 1.61 µs |
| parse, plural, a message parsed for the first time | 11 µs | 11 µs to 11.2 µs |
| parse, plural, the same message again | 1.88 µs | 1.86 µs to 1.89 µs |
| extractParams, plural | 4.7 µs | 4.66 µs to 4.73 µs |
| parse, select, a message parsed for the first time | 9.26 µs | 9.21 µs to 9.32 µs |
| parse, select, the same message again | 0.283 µs | 0.272 µs to 0.29 µs |
| extractParams, select | 4.86 µs | 4.81 µs to 4.95 µs |
| parse, number, a message parsed for the first time | 7.64 µs | 7.53 µs to 7.7 µs |
| parse, number, the same message again | 1.02 µs | 1.01 µs to 1.04 µs |
| extractParams, number | 2.02 µs | 2.02 µs to 2.05 µs |
| parse, date, a message parsed for the first time | 7.92 µs | 7.85 µs to 7.96 µs |
| parse, date, the same message again | 1.28 µs | 1.26 µs to 1.29 µs |
| extractParams, date | 1.97 µs | 1.95 µs to 1.98 µs |
| extractParams over a catalogue of 10,000 messages | 25.9 ms | 25.8 ms to 26 ms |
| extractSelectors, plain text | 0.446 µs | 0.415 µs to 0.458 µs |
| extractSelectors, one placeholder | 1.42 µs | 1.42 µs to 1.44 µs |
| extractSelectors, plural | 5 µs | 4.99 µs to 5.01 µs |
| extractSelectors, select | 5.18 µs | 5.16 µs to 5.19 µs |
| extractSelectors, number | 1.73 µs | 1.71 µs to 1.73 µs |
| extractSelectors, date | 1.7 µs | 1.67 µs to 1.71 µs |
| extractSelectors over a catalogue of 10,000 messages | 26.6 ms | 26.6 ms |

## Heap

Bytes of the JavaScript heap a parser holds, the same on every run of one Node version, to a fraction of a byte.

| Row | Median | Spread |
| --- | ---: | --- |
| JS heap held per parser built and dropped, from 200 to 600 parsers | 0 B/parser | 0 B/parser |
| JS heap held per message parsed, from 2,502 to 4,998 messages | 2,832.6 B/message | 2,832.6 B/message |
| JS heap held per message parsed, from 60,000 to 100,002 messages | 0 B/message | 0 B/message |
| JS heap held per parse of a message parsed before, over 40,000 parses | 0 B/parse | 0 B/parse |
