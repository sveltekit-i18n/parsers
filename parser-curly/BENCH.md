# Benchmark

What `npm run bench` measured on `@sveltekit-i18n/parser-curly` 3.4.1, written by the release that published it. A pull request compares its branch with its base in a comment; this file keeps the figures of each release beside its code.

Node v24.24.0, linux x64; times are medians of 11 processes, each the median of its rounds, and heap held is the median of as many processes again, each giving one reading per row. A spread leaves out a quarter of a row's samples, rounded down, at each end. Sizes include the parser's dependencies. Heap held is the JavaScript heap: what ICU allocates for an `Intl` object is outside it.
Dependencies: @curly-message/parser 4.2.2.

## Sizes

Bytes of a browser bundle, the dependencies included: the same on every machine.

| Row | Value |
| --- | ---: |
| browser bundle of parser(), minified | 23,801 B |
| browser bundle of parser(), minified and gzipped | 9,397 B |
| browser bundle of parser() and extractParamsFactory, minified | 25,884 B |
| browser bundle of parser() and extractParamsFactory, minified and gzipped | 10,198 B |
| browser bundle of parser() and extractSelectorsFactory, minified | 25,513 B |
| browser bundle of parser() and extractSelectorsFactory, minified and gzipped | 10,072 B |

## Times

Microseconds and milliseconds, of one machine at one time: compare them only with figures measured beside them.

| Row | Median | Spread |
| --- | ---: | --- |
| parser(options) | 0.192 µs | 0.181 µs to 0.196 µs |
| parse, plain text, a message parsed for the first time | 0.13 µs | 0.129 µs to 0.134 µs |
| parse, plain text, the same message again | 0.13 µs | 0.129 µs to 0.132 µs |
| extractParams, plain text | 0.157 µs | 0.151 µs to 0.27 µs |
| parse, one placeholder, a message parsed for the first time | 3.25 µs | 3.18 µs to 3.65 µs |
| parse, one placeholder, the same message again | 0.318 µs | 0.305 µs to 0.328 µs |
| extractParams, one placeholder | 1.17 µs | 1.14 µs to 1.18 µs |
| parse, plural, a message parsed for the first time | 3.56 µs | 3.53 µs to 3.62 µs |
| parse, plural, the same message again | 1.09 µs | 1.08 µs to 1.1 µs |
| extractParams, plural | 2.32 µs | 2.27 µs to 2.34 µs |
| parse, select, a message parsed for the first time | 2.65 µs | 2.58 µs to 2.68 µs |
| parse, select, the same message again | 0.333 µs | 0.327 µs to 0.344 µs |
| extractParams, select | 2.1 µs | 2.08 µs to 2.12 µs |
| parse, number, a message parsed for the first time | 2.55 µs | 2.51 µs to 2.63 µs |
| parse, number, the same message again | 1.26 µs | 1.26 µs to 1.28 µs |
| extractParams, number | 1.14 µs | 1.11 µs to 1.17 µs |
| parse, date, a message parsed for the first time | 2.72 µs | 2.67 µs to 2.76 µs |
| parse, date, the same message again | 1.48 µs | 1.47 µs to 1.48 µs |
| extractParams, date | 0.952 µs | 0.95 µs to 0.96 µs |
| extractParams over a catalogue of 10,000 messages | 11.8 ms | 11.7 ms to 11.9 ms |
| extractSelectors, plain text | 0.24 µs | 0.136 µs to 0.242 µs |
| extractSelectors, one placeholder | 0.42 µs | 0.409 µs to 0.427 µs |
| extractSelectors, plural | 2.31 µs | 2.28 µs to 2.39 µs |
| extractSelectors, select | 1.78 µs | 1.75 µs to 1.82 µs |
| extractSelectors, number | 0.573 µs | 0.563 µs to 0.58 µs |
| extractSelectors, date | 0.521 µs | 0.51 µs to 0.531 µs |
| extractSelectors over a catalogue of 10,000 messages | 9.34 ms | 9.32 ms to 9.4 ms |

## Heap

Bytes of the JavaScript heap a parser holds, the same on every run of one Node version, to a fraction of a byte.

| Row | Median | Spread |
| --- | ---: | --- |
| JS heap held per parser built and dropped, from 200 to 600 parsers | 0 B/parser | 0 B/parser |
| JS heap held per message parsed, from 2,502 to 4,998 messages | 957.9 B/message | 957.9 B/message |
| JS heap held per message parsed, from 60,000 to 100,002 messages | 0 B/message | 0 B/message |
| JS heap held per parse of a message parsed before, over 40,000 parses | 0 B/parse | 0 B/parse |
