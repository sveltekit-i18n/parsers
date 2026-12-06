# Benchmark

What `npm run bench` measured on `@sveltekit-i18n/parser-curly` 3.3.0, written by the release that published it. A pull request compares its branch with its base in a comment; this file keeps the figures of each release beside its code.

Node v24.22.3, linux x64; times are medians of 11 processes, each the median of its rounds, and heap held is the median of as many processes again, each giving one reading per row. A spread leaves out a quarter of a row's samples, rounded down, at each end. Sizes include the parser's dependencies. Heap held is the JavaScript heap: what ICU allocates for an `Intl` object is outside it.
Dependencies: @curly-message/parser 4.0.0.

## Sizes

Bytes of a browser bundle, the dependencies included: the same on every machine.

| Row | Value |
| --- | ---: |
| browser bundle of parser(), minified | 21,946 B |
| browser bundle of parser(), minified and gzipped | 8,542 B |
| browser bundle of parser() and extractParamsFactory, minified | 23,157 B |
| browser bundle of parser() and extractParamsFactory, minified and gzipped | 9,057 B |

## Times

Microseconds and milliseconds, of one machine at one time: compare them only with figures measured beside them.

| Row | Median | Spread |
| --- | ---: | --- |
| parser(options) | 0.193 µs | 0.188 µs to 0.199 µs |
| parse, plain text, a message parsed for the first time | 0.147 µs | 0.143 µs to 0.151 µs |
| parse, plain text, the same message again | 0.228 µs | 0.216 µs to 0.242 µs |
| extractParams, plain text | 0.221 µs | 0.216 µs to 0.331 µs |
| parse, one placeholder, a message parsed for the first time | 1.64 µs | 1.54 µs to 1.71 µs |
| parse, one placeholder, the same message again | 0.265 µs | 0.253 µs to 0.268 µs |
| extractParams, one placeholder | 1.08 µs | 1.02 µs to 1.08 µs |
| parse, plural, a message parsed for the first time | 3.28 µs | 3.27 µs to 3.34 µs |
| parse, plural, the same message again | 0.738 µs | 0.727 µs to 0.745 µs |
| extractParams, plural | 2.07 µs | 2.06 µs to 2.08 µs |
| parse, select, a message parsed for the first time | 2.31 µs | 2.19 µs to 2.32 µs |
| parse, select, the same message again | 0.301 µs | 0.297 µs to 0.314 µs |
| extractParams, select | 1.91 µs | 1.91 µs to 1.92 µs |
| parse, number, a message parsed for the first time | 2.13 µs | 2.1 µs to 2.14 µs |
| parse, number, the same message again | 0.915 µs | 0.873 µs to 0.946 µs |
| extractParams, number | 1.06 µs | 1.05 µs to 1.07 µs |
| parse, date, a message parsed for the first time | 2.2 µs | 2.17 µs to 2.73 µs |
| parse, date, the same message again | 1.04 µs | 1.03 µs to 1.13 µs |
| extractParams, date | 0.878 µs | 0.874 µs to 0.882 µs |
| extractParams over a catalogue of 10,000 messages | 11 ms | 11 ms to 11.1 ms |

## Heap

Bytes of the JavaScript heap a parser holds, the same on every run of one Node version, to a fraction of a byte.

| Row | Median | Spread |
| --- | ---: | --- |
| JS heap held per parser built and dropped, from 200 to 600 parsers | 0 B/parser | 0 B/parser |
| JS heap held per message parsed, from 258 to 510 messages | 105.7 B/message | 105.7 B/message |
| JS heap held per message parsed, from 6,144 to 30,720 messages | 0 B/message | 0 B/message |
| JS heap held per parse of a message parsed before, over 4,096 parses | 0 B/parse | 0 B/parse |
