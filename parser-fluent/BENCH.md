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
| parser(options) | 0.222 µs | 0.209 µs to 0.27 µs |
| parse, plain text, a message parsed for the first time | 3.17 µs | 3.13 µs to 3.33 µs |
| parse, plain text, the same message again | 0.093 µs | 0.0537 µs to 0.0945 µs |
| extractParams, plain text | 1.82 µs | 1.81 µs to 1.84 µs |
| parse, one placeholder, a message parsed for the first time | 3.07 µs | 3.02 µs to 3.08 µs |
| parse, one placeholder, the same message again | 0.205 µs | 0.2 µs to 0.212 µs |
| extractParams, one placeholder | 2.49 µs | 2.45 µs to 2.54 µs |
| parse, plural, a message parsed for the first time | 7.15 µs | 7.13 µs to 7.27 µs |
| parse, plural, the same message again | 1.9 µs | 1.89 µs to 2.22 µs |
| extractParams, plural | 5.88 µs | 5.83 µs to 6.01 µs |
| parse, select, a message parsed for the first time | 5.59 µs | 5.52 µs to 5.67 µs |
| parse, select, the same message again | 0.192 µs | 0.186 µs to 0.358 µs |
| extractParams, select | 5.19 µs | 5.16 µs to 5.21 µs |
| parse, number, a message parsed for the first time | 4.75 µs | 4.69 µs to 4.82 µs |
| parse, number, the same message again | 1.4 µs | 1.39 µs to 1.41 µs |
| extractParams, number | 2.88 µs | 2.85 µs to 2.9 µs |
| parse, date, a message parsed for the first time | 6.3 µs | 6.28 µs to 6.49 µs |
| parse, date, the same message again | 2.04 µs | 2.02 µs to 2.24 µs |
| extractParams, date | 3.32 µs | 3.3 µs to 3.33 µs |
| extractParams over a catalogue of 10,000 messages | 39.9 ms | 39.1 ms to 41.4 ms |

## Heap

Bytes of the JavaScript heap a parser holds, the same on every run of one Node version, to a fraction of a byte.

| Row | Median | Spread |
| --- | ---: | --- |
| JS heap held per parser built and dropped, from 200 to 600 parsers | 0.1 B/parser | 0 B/parser to 0.2 B/parser |
| JS heap held per message parsed, from 2,502 to 4,998 messages | 910 B/message | 909.9 B/message to 910 B/message |
| JS heap held per message parsed, from 60,000 to 100,002 messages | 0 B/message | 0 B/message |
| JS heap held per parse of a message parsed before, over 40,000 parses | 0 B/parse | 0 B/parse |
