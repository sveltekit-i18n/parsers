# Benchmark

What `npm run bench` measured on `@sveltekit-i18n/parser-curly` 3.4.0, written by the release that published it. A pull request compares its branch with its base in a comment; this file keeps the figures of each release beside its code.

Node v24.24.0, linux x64; times are medians of 11 processes, each the median of its rounds, and heap held is the median of as many processes again, each giving one reading per row. A spread leaves out a quarter of a row's samples, rounded down, at each end. Sizes include the parser's dependencies. Heap held is the JavaScript heap: what ICU allocates for an `Intl` object is outside it.
Dependencies: @curly-message/parser 4.2.1.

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
| parser(options) | 0.194 µs | 0.189 µs to 0.207 µs |
| parse, plain text, a message parsed for the first time | 0.138 µs | 0.136 µs to 0.141 µs |
| parse, plain text, the same message again | 0.141 µs | 0.137 µs to 0.142 µs |
| extractParams, plain text | 0.158 µs | 0.153 µs to 0.194 µs |
| parse, one placeholder, a message parsed for the first time | 3.44 µs | 3.27 µs to 4.17 µs |
| parse, one placeholder, the same message again | 0.331 µs | 0.317 µs to 0.345 µs |
| extractParams, one placeholder | 0.787 µs | 0.768 µs to 1.24 µs |
| parse, plural, a message parsed for the first time | 3.8 µs | 3.74 µs to 3.86 µs |
| parse, plural, the same message again | 1.17 µs | 1.14 µs to 1.19 µs |
| extractParams, plural | 2.43 µs | 2.37 µs to 2.49 µs |
| parse, select, a message parsed for the first time | 2.83 µs | 2.78 µs to 2.85 µs |
| parse, select, the same message again | 0.349 µs | 0.342 µs to 0.357 µs |
| extractParams, select | 2.26 µs | 2.21 µs to 2.29 µs |
| parse, number, a message parsed for the first time | 2.71 µs | 2.61 µs to 2.83 µs |
| parse, number, the same message again | 1.36 µs | 1.32 µs to 1.37 µs |
| extractParams, number | 1.15 µs | 1.09 µs to 1.22 µs |
| parse, date, a message parsed for the first time | 2.82 µs | 2.78 µs to 2.91 µs |
| parse, date, the same message again | 1.55 µs | 1.51 µs to 1.59 µs |
| extractParams, date | 1 µs | 0.988 µs to 1.04 µs |
| extractParams over a catalogue of 10,000 messages | 12.6 ms | 12.3 ms to 12.8 ms |
| extractSelectors, plain text | 0.251 µs | 0.143 µs to 0.26 µs |
| extractSelectors, one placeholder | 0.447 µs | 0.438 µs to 0.48 µs |
| extractSelectors, plural | 2.45 µs | 2.42 µs to 2.6 µs |
| extractSelectors, select | 1.89 µs | 1.84 µs to 1.98 µs |
| extractSelectors, number | 0.607 µs | 0.603 µs to 0.628 µs |
| extractSelectors, date | 0.555 µs | 0.54 µs to 0.564 µs |
| extractSelectors over a catalogue of 10,000 messages | 9.99 ms | 9.93 ms to 10 ms |

## Heap

Bytes of the JavaScript heap a parser holds, the same on every run of one Node version, to a fraction of a byte.

| Row | Median | Spread |
| --- | ---: | --- |
| JS heap held per parser built and dropped, from 200 to 600 parsers | 0 B/parser | 0 B/parser |
| JS heap held per message parsed, from 2,502 to 4,998 messages | 957.9 B/message | 957.9 B/message to 958 B/message |
| JS heap held per message parsed, from 60,000 to 100,002 messages | 0 B/message | 0 B/message |
| JS heap held per parse of a message parsed before, over 40,000 parses | 0 B/parse | 0 B/parse |
