# Benchmark

What `npm run bench` measured on `@sveltekit-i18n/parser-fluent` 3.0.0, written by the release that published it. A pull request compares its branch with its base in a comment; this file keeps the figures of each release beside its code.

Node v24.22.3, linux x64; times are medians of 11 processes, each the median of its rounds, and heap held is the median of as many processes again, each giving one reading per row. A spread leaves out a quarter of a row's samples, rounded down, at each end. Sizes include the parser's dependencies. Heap held is the JavaScript heap: what ICU allocates for an `Intl` object is outside it.
Dependencies: @fluent/bundle 0.19.1.

## Sizes

Bytes of a browser bundle, the dependencies included: the same on every machine.

| Row | Value |
| --- | ---: |
| browser bundle of parser(), minified | 14,314 B |
| browser bundle of parser(), minified and gzipped | 5,349 B |
| browser bundle of parser() and extractParamsFactory, minified | 16,071 B |
| browser bundle of parser() and extractParamsFactory, minified and gzipped | 6,079 B |

## Times

Microseconds and milliseconds, of one machine at one time: compare them only with figures measured beside them.

| Row | Median | Spread |
| --- | ---: | --- |
| parser(options) | 0.434 µs | 0.397 µs to 0.509 µs |
| parse, plain text, a message parsed for the first time | 3.69 µs | 3.56 µs to 3.76 µs |
| parse, plain text, the same message again | 0.0764 µs | 0.0639 µs to 0.0835 µs |
| extractParams, plain text | 2.31 µs | 2.14 µs to 2.37 µs |
| parse, one placeholder, a message parsed for the first time | 3.74 µs | 3.72 µs to 3.77 µs |
| parse, one placeholder, the same message again | 0.24 µs | 0.238 µs to 0.241 µs |
| extractParams, one placeholder | 3.05 µs | 2.9 µs to 3.07 µs |
| parse, plural, a message parsed for the first time | 8.41 µs | 8.32 µs to 8.49 µs |
| parse, plural, the same message again | 2.17 µs | 1.91 µs to 2.33 µs |
| extractParams, plural | 7.13 µs | 6.93 µs to 7.19 µs |
| parse, select, a message parsed for the first time | 6.57 µs | 6.49 µs to 6.68 µs |
| parse, select, the same message again | 0.464 µs | 0.235 µs to 0.468 µs |
| extractParams, select | 6.17 µs | 6.16 µs to 6.24 µs |
| parse, number, a message parsed for the first time | 5.39 µs | 5.33 µs to 5.47 µs |
| parse, number, the same message again | 1.53 µs | 1.5 µs to 1.54 µs |
| extractParams, number | 3.39 µs | 3.35 µs to 3.47 µs |
| parse, date, a message parsed for the first time | 7.51 µs | 7.42 µs to 7.75 µs |
| parse, date, the same message again | 2.37 µs | 2.31 µs to 2.74 µs |
| extractParams, date | 3.88 µs | 3.86 µs to 3.91 µs |
| extractParams over a catalogue of 10,000 messages | 48 ms | 46.7 ms to 48.6 ms |

## Heap

Bytes of the JavaScript heap a parser holds, the same on every run of one Node version, to a fraction of a byte.

| Row | Median | Spread |
| --- | ---: | --- |
| JS heap held per parser built and dropped, from 200 to 600 parsers | 0.1 B/parser | 0 B/parser to 0.5 B/parser |
| JS heap held per message parsed, from 2,502 to 4,998 messages | 910 B/message | 910 B/message |
| JS heap held per message parsed, from 60,000 to 100,002 messages | 0 B/message | 0 B/message |
| JS heap held per parse of a message parsed before, over 40,000 parses | 0 B/parse | 0 B/parse |
