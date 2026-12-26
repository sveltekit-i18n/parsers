# Benchmark

What `npm run bench` measured on `@sveltekit-i18n/parser-curly` 3.4.2, written by the release that published it. A pull request compares its branch with its base in a comment; this file keeps the figures of each release beside its code.

Node v24.24.0, linux x64; times are medians of 11 processes, each the median of its rounds, and heap held is the median of as many processes again, each giving one reading per row. A spread leaves out a quarter of a row's samples, rounded down, at each end. Sizes include the parser's dependencies. Heap held is the JavaScript heap: what ICU allocates for an `Intl` object is outside it.
Dependencies: @curly-message/parser 4.2.3.

## Sizes

Bytes of a browser bundle, the dependencies included: the same on every machine.

| Row | Value |
| --- | ---: |
| browser bundle of parser(), minified | 23,967 B |
| browser bundle of parser(), minified and gzipped | 9,447 B |
| browser bundle of parser() and extractParamsFactory, minified | 26,050 B |
| browser bundle of parser() and extractParamsFactory, minified and gzipped | 10,242 B |
| browser bundle of parser() and extractSelectorsFactory, minified | 25,679 B |
| browser bundle of parser() and extractSelectorsFactory, minified and gzipped | 10,118 B |

## Times

Microseconds and milliseconds, of one machine at one time: compare them only with figures measured beside them.

| Row | Median | Spread |
| --- | ---: | --- |
| parser(options) | 0.222 µs | 0.215 µs to 0.244 µs |
| parse, plain text, a message parsed for the first time | 0.14 µs | 0.138 µs to 0.152 µs |
| parse, plain text, the same message again | 0.136 µs | 0.133 µs to 0.147 µs |
| extractParams, plain text | 0.175 µs | 0.165 µs to 0.277 µs |
| parse, one placeholder, a message parsed for the first time | 2.82 µs | 2.65 µs to 3.6 µs |
| parse, one placeholder, the same message again | 0.356 µs | 0.347 µs to 0.388 µs |
| extractParams, one placeholder | 1.29 µs | 0.814 µs to 1.36 µs |
| parse, plural, a message parsed for the first time | 3.64 µs | 3.56 µs to 3.69 µs |
| parse, plural, the same message again | 1.02 µs | 0.996 µs to 1.06 µs |
| extractParams, plural | 2.67 µs | 2.65 µs to 2.73 µs |
| parse, select, a message parsed for the first time | 2.81 µs | 2.76 µs to 2.87 µs |
| parse, select, the same message again | 0.37 µs | 0.36 µs to 0.382 µs |
| extractParams, select | 2.5 µs | 2.47 µs to 2.53 µs |
| parse, number, a message parsed for the first time | 2.54 µs | 2.49 µs to 2.62 µs |
| parse, number, the same message again | 1.22 µs | 1.21 µs to 1.24 µs |
| extractParams, number | 1.23 µs | 1.22 µs to 1.24 µs |
| parse, date, a message parsed for the first time | 2.61 µs | 2.55 µs to 2.67 µs |
| parse, date, the same message again | 1.44 µs | 1.43 µs to 1.45 µs |
| extractParams, date | 1.06 µs | 1.05 µs to 1.08 µs |
| extractParams over a catalogue of 10,000 messages | 13.3 ms | 13.2 ms to 13.4 ms |
| extractSelectors, plain text | 0.256 µs | 0.246 µs to 0.273 µs |
| extractSelectors, one placeholder | 0.557 µs | 0.487 µs to 0.928 µs |
| extractSelectors, plural | 2.63 µs | 2.59 µs to 2.66 µs |
| extractSelectors, select | 2.18 µs | 2.17 µs to 2.21 µs |
| extractSelectors, number | 0.705 µs | 0.686 µs to 0.747 µs |
| extractSelectors, date | 0.663 µs | 0.616 µs to 0.681 µs |
| extractSelectors over a catalogue of 10,000 messages | 10.9 ms | 10.4 ms to 11.2 ms |

## Heap

Bytes of the JavaScript heap a parser holds, the same on every run of one Node version, to a fraction of a byte.

| Row | Median | Spread |
| --- | ---: | --- |
| JS heap held per parser built and dropped, from 200 to 600 parsers | 0 B/parser | 0 B/parser |
| JS heap held per message parsed, from 2,502 to 4,998 messages | 967.3 B/message | 967.3 B/message |
| JS heap held per message parsed, from 60,000 to 100,002 messages | 0 B/message | 0 B/message |
| JS heap held per parse of a message parsed before, over 40,000 parses | 0 B/parse | 0 B/parse |
