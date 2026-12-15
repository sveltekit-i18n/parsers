# Benchmark

What `npm run bench` measured on `@sveltekit-i18n/parser-curly` 3.3.3, written by the release that published it. A pull request compares its branch with its base in a comment; this file keeps the figures of each release beside its code.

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
| parser(options) | 0.249 µs | 0.235 µs to 0.264 µs |
| parse, plain text, a message parsed for the first time | 0.164 µs | 0.152 µs to 0.172 µs |
| parse, plain text, the same message again | 0.15 µs | 0.142 µs to 0.161 µs |
| extractParams, plain text | 0.26 µs | 0.255 µs to 0.439 µs |
| parse, one placeholder, a message parsed for the first time | 2.93 µs | 2.82 µs to 3.91 µs |
| parse, one placeholder, the same message again | 0.391 µs | 0.372 µs to 0.448 µs |
| extractParams, one placeholder | 1.65 µs | 1.41 µs to 1.72 µs |
| parse, plural, a message parsed for the first time | 3.85 µs | 3.6 µs to 3.91 µs |
| parse, plural, the same message again | 1.08 µs | 1.04 µs to 1.11 µs |
| extractParams, plural | 3.01 µs | 2.94 µs to 3.11 µs |
| parse, select, a message parsed for the first time | 2.9 µs | 2.79 µs to 2.95 µs |
| parse, select, the same message again | 0.407 µs | 0.398 µs to 0.41 µs |
| extractParams, select | 2.7 µs | 2.69 µs to 2.8 µs |
| parse, number, a message parsed for the first time | 2.8 µs | 2.67 µs to 2.92 µs |
| parse, number, the same message again | 1.36 µs | 1.33 µs to 1.38 µs |
| extractParams, number | 1.54 µs | 1.51 µs to 1.59 µs |
| parse, date, a message parsed for the first time | 2.79 µs | 2.54 µs to 2.87 µs |
| parse, date, the same message again | 1.49 µs | 1.47 µs to 1.55 µs |
| extractParams, date | 1.33 µs | 1.3 µs to 1.38 µs |
| extractParams over a catalogue of 10,000 messages | 15.1 ms | 14.7 ms to 15.6 ms |

## Heap

Bytes of the JavaScript heap a parser holds, the same on every run of one Node version, to a fraction of a byte.

| Row | Median | Spread |
| --- | ---: | --- |
| JS heap held per parser built and dropped, from 200 to 600 parsers | 0 B/parser | 0 B/parser |
| JS heap held per message parsed, from 2,502 to 4,998 messages | 945.9 B/message | 945.9 B/message to 946 B/message |
| JS heap held per message parsed, from 60,000 to 100,002 messages | 0 B/message | 0 B/message |
| JS heap held per parse of a message parsed before, over 40,000 parses | 0 B/parse | 0 B/parse |
