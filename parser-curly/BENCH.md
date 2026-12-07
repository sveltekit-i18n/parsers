# Benchmark

What `npm run bench` measured on `@sveltekit-i18n/parser-curly` 3.3.1, written by the release that published it. A pull request compares its branch with its base in a comment; this file keeps the figures of each release beside its code.

Node v24.22.3, linux x64; times are medians of 11 processes, each the median of its rounds, and heap held is the median of as many processes again, each giving one reading per row. A spread leaves out a quarter of a row's samples, rounded down, at each end. Sizes include the parser's dependencies. Heap held is the JavaScript heap: what ICU allocates for an `Intl` object is outside it.
Dependencies: @curly-message/parser 4.1.0.

## Sizes

Bytes of a browser bundle, the dependencies included: the same on every machine.

| Row | Value |
| --- | ---: |
| browser bundle of parser(), minified | 23,485 B |
| browser bundle of parser(), minified and gzipped | 9,300 B |
| browser bundle of parser() and extractParamsFactory, minified | 24,694 B |
| browser bundle of parser() and extractParamsFactory, minified and gzipped | 9,798 B |

## Times

Microseconds and milliseconds, of one machine at one time: compare them only with figures measured beside them.

| Row | Median | Spread |
| --- | ---: | --- |
| parser(options) | 0.183 µs | 0.18 µs to 0.189 µs |
| parse, plain text, a message parsed for the first time | 0.128 µs | 0.118 µs to 0.17 µs |
| parse, plain text, the same message again | 0.114 µs | 0.112 µs to 0.119 µs |
| extractParams, plain text | 0.304 µs | 0.208 µs to 0.31 µs |
| parse, one placeholder, a message parsed for the first time | 2.33 µs | 2.21 µs to 2.96 µs |
| parse, one placeholder, the same message again | 0.326 µs | 0.293 µs to 0.384 µs |
| extractParams, one placeholder | 1.06 µs | 1.01 µs to 1.07 µs |
| parse, plural, a message parsed for the first time | 3.02 µs | 2.99 µs to 3.06 µs |
| parse, plural, the same message again | 0.724 µs | 0.715 µs to 0.739 µs |
| extractParams, plural | 2.38 µs | 2.35 µs to 2.42 µs |
| parse, select, a message parsed for the first time | 2.23 µs | 2.21 µs to 2.26 µs |
| parse, select, the same message again | 0.296 µs | 0.295 µs to 0.298 µs |
| extractParams, select | 2.06 µs | 2.04 µs to 2.07 µs |
| parse, number, a message parsed for the first time | 2.09 µs | 2.08 µs to 2.12 µs |
| parse, number, the same message again | 0.893 µs | 0.885 µs to 0.894 µs |
| extractParams, number | 1.11 µs | 1.08 µs to 1.12 µs |
| parse, date, a message parsed for the first time | 2.15 µs | 2.11 µs to 2.15 µs |
| parse, date, the same message again | 1.07 µs | 1.05 µs to 1.07 µs |
| extractParams, date | 0.943 µs | 0.931 µs to 0.955 µs |
| extractParams over a catalogue of 10,000 messages | 12.6 ms | 12.5 ms to 12.8 ms |

## Heap

Bytes of the JavaScript heap a parser holds, the same on every run of one Node version, to a fraction of a byte.

| Row | Median | Spread |
| --- | ---: | --- |
| JS heap held per parser built and dropped, from 200 to 600 parsers | 0 B/parser | 0 B/parser |
| JS heap held per message parsed, from 2,502 to 4,998 messages | 946 B/message | 945.9 B/message to 946 B/message |
| JS heap held per message parsed, from 60,000 to 100,002 messages | 0 B/message | 0 B/message |
| JS heap held per parse of a message parsed before, over 40,000 parses | 0 B/parse | 0 B/parse |
