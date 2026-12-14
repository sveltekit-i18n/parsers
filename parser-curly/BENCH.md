# Benchmark

What `npm run bench` measured on `@sveltekit-i18n/parser-curly` 3.3.2, written by the release that published it. A pull request compares its branch with its base in a comment; this file keeps the figures of each release beside its code.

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
| parser(options) | 0.244 µs | 0.234 µs to 0.254 µs |
| parse, plain text, a message parsed for the first time | 0.167 µs | 0.166 µs to 0.168 µs |
| parse, plain text, the same message again | 0.169 µs | 0.168 µs to 0.172 µs |
| extractParams, plain text | 0.288 µs | 0.285 µs to 0.46 µs |
| parse, one placeholder, a message parsed for the first time | 4 µs | 3.94 µs to 4.87 µs |
| parse, one placeholder, the same message again | 0.398 µs | 0.385 µs to 0.412 µs |
| extractParams, one placeholder | 1.86 µs | 1.24 µs to 1.99 µs |
| parse, plural, a message parsed for the first time | 4.5 µs | 4.46 µs to 4.54 µs |
| parse, plural, the same message again | 1.39 µs | 1.38 µs to 1.41 µs |
| extractParams, plural | 3.36 µs | 3.34 µs to 3.43 µs |
| parse, select, a message parsed for the first time | 3.33 µs | 3.27 µs to 3.35 µs |
| parse, select, the same message again | 0.421 µs | 0.408 µs to 0.432 µs |
| extractParams, select | 2.98 µs | 2.97 µs to 3 µs |
| parse, number, a message parsed for the first time | 3.37 µs | 3.33 µs to 3.41 µs |
| parse, number, the same message again | 1.7 µs | 1.7 µs to 1.72 µs |
| extractParams, number | 1.68 µs | 1.66 µs to 1.69 µs |
| parse, date, a message parsed for the first time | 3.39 µs | 3.35 µs to 3.48 µs |
| parse, date, the same message again | 1.89 µs | 1.88 µs to 1.9 µs |
| extractParams, date | 1.58 µs | 1.57 µs to 1.6 µs |
| extractParams over a catalogue of 10,000 messages | 18 ms | 17.9 ms to 18.1 ms |

## Heap

Bytes of the JavaScript heap a parser holds, the same on every run of one Node version, to a fraction of a byte.

| Row | Median | Spread |
| --- | ---: | --- |
| JS heap held per parser built and dropped, from 200 to 600 parsers | 0 B/parser | 0 B/parser |
| JS heap held per message parsed, from 2,502 to 4,998 messages | 945.9 B/message | 945.9 B/message to 946 B/message |
| JS heap held per message parsed, from 60,000 to 100,002 messages | 0 B/message | 0 B/message |
| JS heap held per parse of a message parsed before, over 40,000 parses | 0 B/parse | 0 B/parse |
