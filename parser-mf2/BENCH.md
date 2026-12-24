# Benchmark

What `npm run bench` measured on `@sveltekit-i18n/parser-mf2` 3.2.0, written by the release that published it. A pull request compares its branch with its base in a comment; this file keeps the figures of each release beside its code.

Node v24.24.0, linux x64; times are medians of 11 processes, each the median of its rounds, and heap held is the median of as many processes again, each giving one reading per row. A spread leaves out a quarter of a row's samples, rounded down, at each end. Sizes include the parser's dependencies. Heap held is the JavaScript heap: what ICU allocates for an `Intl` object is outside it.
Dependencies: messageformat 4.1.0.

## Sizes

Bytes of a browser bundle, the dependencies included: the same on every machine.

| Row | Value |
| --- | ---: |
| browser bundle of parser(), minified | 24,310 B |
| browser bundle of parser(), minified and gzipped | 8,139 B |
| browser bundle of parser() and extractParamsFactory, minified | 26,260 B |
| browser bundle of parser() and extractParamsFactory, minified and gzipped | 8,874 B |
| browser bundle of parser() and extractSelectorsFactory, minified | 25,781 B |
| browser bundle of parser() and extractSelectorsFactory, minified and gzipped | 8,643 B |

## Times

Microseconds and milliseconds, of one machine at one time: compare them only with figures measured beside them.

| Row | Median | Spread |
| --- | ---: | --- |
| parser(options) | 1.12 µs | 1.05 µs to 1.17 µs |
| parse, plain text, a message parsed for the first time | 5.9 µs | 5.73 µs to 6.02 µs |
| parse, plain text, the same message again | 0.0949 µs | 0.0885 µs to 0.0964 µs |
| extractParams, plain text | 0.406 µs | 0.376 µs to 0.569 µs |
| parse, one placeholder, a message parsed for the first time | 4.78 µs | 4.65 µs to 4.97 µs |
| parse, one placeholder, the same message again | 0.572 µs | 0.548 µs to 0.589 µs |
| extractParams, one placeholder | 0.869 µs | 0.835 µs to 0.89 µs |
| parse, plural, a message parsed for the first time | 29.7 µs | 29.2 µs to 30.7 µs |
| parse, plural, the same message again | 22 µs | 21.3 µs to 22.5 µs |
| extractParams, plural | 5.34 µs | 4.87 µs to 5.59 µs |
| parse, select, a message parsed for the first time | 7.63 µs | 7.51 µs to 7.77 µs |
| parse, select, the same message again | 0.726 µs | 0.72 µs to 0.743 µs |
| extractParams, select | 3.72 µs | 3.61 µs to 3.85 µs |
| parse, number, a message parsed for the first time | 19.2 µs | 18.6 µs to 19.6 µs |
| parse, number, the same message again | 14.3 µs | 13.7 µs to 14.6 µs |
| extractParams, number | 1.09 µs | 1.04 µs to 1.15 µs |
| parse, date, a message parsed for the first time | 40.7 µs | 38.9 µs to 41.7 µs |
| parse, date, the same message again | 32.5 µs | 31.7 µs to 33.5 µs |
| extractParams, date | 1.26 µs | 1.04 µs to 1.3 µs |
| extractParams over a catalogue of 10,000 messages | 19.7 ms | 19.4 ms to 20 ms |
| extractSelectors, plain text | 0.247 µs | 0.236 µs to 0.264 µs |
| extractSelectors, one placeholder | 0.558 µs | 0.542 µs to 0.565 µs |
| extractSelectors, plural | 2.77 µs | 2.74 µs to 2.85 µs |
| extractSelectors, select | 2.57 µs | 2.54 µs to 2.66 µs |
| extractSelectors, number | 0.751 µs | 0.725 µs to 0.771 µs |
| extractSelectors, date | 0.739 µs | 0.725 µs to 0.754 µs |
| extractSelectors over a catalogue of 10,000 messages | 13 ms | 12.8 ms to 14.3 ms |

## Heap

Bytes of the JavaScript heap a parser holds, the same on every run of one Node version, to a fraction of a byte.

| Row | Median | Spread |
| --- | ---: | --- |
| JS heap held per parser built and dropped, from 200 to 600 parsers | 0 B/parser | 0 B/parser |
| JS heap held per message parsed, from 2,502 to 4,998 messages | 1,827.3 B/message | 1,827.3 B/message |
| JS heap held per message parsed, from 60,000 to 100,002 messages | 0 B/message | 0 B/message |
| JS heap held per parse of a message parsed before, over 40,000 parses | 0 B/parse | 0 B/parse |
