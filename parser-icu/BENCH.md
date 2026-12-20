# Benchmark

What `npm run bench` measured on `@sveltekit-i18n/parser-icu` 3.1.2, written by the release that published it. A pull request compares its branch with its base in a comment; this file keeps the figures of each release beside its code.

Node v24.24.0, linux x64; times are medians of 11 processes, each the median of its rounds, and heap held is the median of as many processes again, each giving one reading per row. A spread leaves out a quarter of a row's samples, rounded down, at each end. Sizes include the parser's dependencies. Heap held is the JavaScript heap: what ICU allocates for an `Intl` object is outside it.
Dependencies: intl-messageformat 13.0.0.

## Sizes

Bytes of a browser bundle, the dependencies included: the same on every machine.

| Row | Value |
| --- | ---: |
| browser bundle of parser(), minified | 36,450 B |
| browser bundle of parser(), minified and gzipped | 11,098 B |
| browser bundle of parser() and extractParamsFactory, minified | 37,914 B |
| browser bundle of parser() and extractParamsFactory, minified and gzipped | 11,664 B |

## Times

Microseconds and milliseconds, of one machine at one time: compare them only with figures measured beside them.

| Row | Median | Spread |
| --- | ---: | --- |
| parser(options) | 0.279 µs | 0.261 µs to 0.368 µs |
| parse, plain text, a message parsed for the first time | 4.89 µs | 4.84 µs to 4.92 µs |
| parse, plain text, the same message again | 0.151 µs | 0.127 µs to 0.152 µs |
| extractParams, plain text | 0.614 µs | 0.607 µs to 0.625 µs |
| parse, one placeholder, a message parsed for the first time | 6.03 µs | 5.61 µs to 6.57 µs |
| parse, one placeholder, the same message again | 0.387 µs | 0.37 µs to 0.402 µs |
| extractParams, one placeholder | 1.41 µs | 1.4 µs to 1.46 µs |
| parse, plural, a message parsed for the first time | 9.56 µs | 9.52 µs to 9.61 µs |
| parse, plural, the same message again | 1.34 µs | 1.33 µs to 1.35 µs |
| extractParams, plural | 4.2 µs | 4.16 µs to 4.25 µs |
| parse, select, a message parsed for the first time | 7.92 µs | 7.87 µs to 7.95 µs |
| parse, select, the same message again | 0.239 µs | 0.236 µs to 0.246 µs |
| extractParams, select | 4.19 µs | 4.16 µs to 4.49 µs |
| parse, number, a message parsed for the first time | 6.62 µs | 6.57 µs to 6.69 µs |
| parse, number, the same message again | 0.717 µs | 0.704 µs to 0.763 µs |
| extractParams, number | 1.56 µs | 1.54 µs to 1.62 µs |
| parse, date, a message parsed for the first time | 6.72 µs | 6.65 µs to 6.78 µs |
| parse, date, the same message again | 0.924 µs | 0.919 µs to 0.933 µs |
| extractParams, date | 1.55 µs | 1.54 µs to 1.57 µs |
| extractParams over a catalogue of 10,000 messages | 23.5 ms | 23.3 ms to 23.8 ms |

## Heap

Bytes of the JavaScript heap a parser holds, the same on every run of one Node version, to a fraction of a byte.

| Row | Median | Spread |
| --- | ---: | --- |
| JS heap held per parser built and dropped, from 200 to 600 parsers | 0 B/parser | 0 B/parser |
| JS heap held per message parsed, from 2,502 to 4,998 messages | 2,832.6 B/message | 2,832.6 B/message |
| JS heap held per message parsed, from 60,000 to 100,002 messages | 0 B/message | 0 B/message |
| JS heap held per parse of a message parsed before, over 40,000 parses | 0 B/parse | 0 B/parse |
