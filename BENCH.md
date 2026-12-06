# Benchmark

What `node bench/run.mjs --all` measured on the parsers of this repository, beside each other in one run on one machine; `bench-all.yml` writes it again after every release of one. It measures the tree as the run starts, not a release, so a package may hold changes its version has not released; each package's own `BENCH.md` keeps the figures of its last release.

Each parser is measured on a message of the same kind written in its own format, so a figure is the cost of a format and of its implementation together, the dependency included, never of the adapter in this repository alone. Times compare only within this file: every parser ran on the same machine, its processes taking turns with the others'.

Node v24.22.3, linux x64; times are medians of 11 processes per parser, each the median of its rounds, and heap held is the median of as many processes again, each giving one reading per row. A spread leaves out a quarter of a row's samples, rounded down, at each end. Sizes include the parser's dependencies. Heap held is the JavaScript heap: what ICU allocates for an `Intl` object is outside it.
CPU: AMD EPYC 7763 64-Core Processor, 4 logical.

| Parser | Version in the tree | Dependencies | Compiled messages kept |
| --- | --- | --- | ---: |
| `@sveltekit-i18n/parser-curly` | 3.3.0 | @curly-message/parser 4.0.0 | 1,024 |
| `@sveltekit-i18n/parser-fluent` | 3.0.0 | @fluent/bundle 0.19.1 | 10,000 |
| `@sveltekit-i18n/parser-i18next` | 3.0.5 | i18next 26.4.2 | none |
| `@sveltekit-i18n/parser-icu` | 3.1.1 | intl-messageformat 12.1.3 | 10,000 |
| `@sveltekit-i18n/parser-mf2` | 3.1.1 | messageformat 4.0.0 | 10,000 |

## Sizes

Bytes of a browser bundle, the dependencies included: the same on every machine.

| Row | parser-curly | parser-fluent | parser-i18next | parser-icu | parser-mf2 |
| --- | ---: | ---: | ---: | ---: | ---: |
| browser bundle of parser(), minified | 21,946 B | 14,314 B | 45,335 B | 36,000 B | 24,310 B |
| browser bundle of parser(), minified and gzipped | 8,542 B | 5,349 B | 14,661 B | 10,930 B | 8,140 B |
| browser bundle of parser() and extractParamsFactory, minified | 23,157 B | 16,071 B | 46,495 B | 37,464 B | 26,216 B |
| browser bundle of parser() and extractParamsFactory, minified and gzipped | 9,057 B | 6,079 B | 15,171 B | 11,501 B | 8,864 B |

## Times

Microseconds and milliseconds, of one machine at one time: compare them only with figures measured beside them. A cell is the median and, in brackets, the spread; one without brackets has none to show, as the samples its spread keeps all read that figure. A message parsed for the first time also evicts one from a parser that keeps compiled messages, and the catalogue takes a parser's own labels in turn, so one with fewer labels reads fewer kinds of message.

| Row | parser-curly | parser-fluent | parser-i18next | parser-icu | parser-mf2 |
| --- | ---: | ---: | ---: | ---: | ---: |
| parser(options) | 0.288 µs (0.275 to 0.291) | 0.281 µs (0.27 to 0.356) | 35.3 µs (34.7 to 36.3) | 0.343 µs (0.305 to 0.414) | 2.06 µs (2.01 to 2.11) |
| parse, plain text, a message parsed for the first time | 0.242 µs (0.22 to 0.29) | 4.08 µs (3.88 to 4.27) | 0.888 µs (0.828 to 1.02) | 7.87 µs (7.76 to 7.94) | 9.28 µs (9.13 to 9.47) |
| parse, plain text, the same message again | 0.214 µs (0.202 to 0.334) | 0.0742 µs (0.0676 to 0.128) | 1.01 µs (1.01 to 1.03) | 0.179 µs (0.165 to 0.193) | 0.186 µs (0.179 to 0.19) |
| extractParams, plain text | 0.315 µs (0.312 to 0.318) | 2.36 µs (2.33 to 2.38) | 1.17 µs (1.16 to 1.18) | 1.13 µs (0.918 to 1.22) | 0.572 µs (0.512 to 0.772) |
| parse, one placeholder, a message parsed for the first time | 3.2 µs (2.43 to 3.45) | 4.03 µs (4.01 to 4.09) | 1.54 µs (1.52 to 1.54) | 9.26 µs (8.91 to 9.69) | 8.26 µs (8.2 to 8.38) |
| parse, one placeholder, the same message again | 0.398 µs (0.394 to 0.407) | 0.31 µs (0.301 to 0.317) | 1.39 µs (1.38 to 1.41) | 0.585 µs (0.578 to 0.588) | 0.876 µs (0.861 to 0.88) |
| extractParams, one placeholder | 1.55 µs (1.26 to 1.74) | 3.12 µs (3.09 to 3.14) | 1.02 µs (1.01 to 1.17) | 2.25 µs (2.25 to 2.31) | 1.53 µs (1.31 to 1.56) |
| parse, plural, a message parsed for the first time | 5.42 µs (5.2 to 5.55) | 10.3 µs (10.3 to 10.5) | n/a | 16 µs (16 to 16.2) | 90.5 µs (89.9 to 90.9) |
| parse, plural, the same message again | 1.41 µs (1.4 to 1.43) | 2.61 µs (2.57 to 2.72) | n/a | 2.47 µs (2.46 to 2.5) | 60.9 µs (60.8 to 61.7) |
| extractParams, plural | 3.3 µs (3.27 to 3.32) | 8.77 µs (8.45 to 9.49) | n/a | 6.31 µs (6.24 to 6.4) | 8.84 µs (8.21 to 9.15) |
| parse, select, a message parsed for the first time | 3.36 µs (3.32 to 3.38) | 7.43 µs (7.33 to 7.55) | n/a | 12.3 µs (12.1 to 12.4) | 14.3 µs (14 to 15.2) |
| parse, select, the same message again | 0.504 µs (0.499 to 0.514) | 0.306 µs (0.296 to 0.546) | n/a | 0.421 µs (0.411 to 0.429) | 1.19 µs (1.19 to 1.2) |
| extractParams, select | 2.97 µs (2.94 to 2.98) | 7.09 µs (7.05 to 7.14) | n/a | 6.8 µs (6.65 to 8.22) | 6.23 µs (6.12 to 6.48) |
| parse, number, a message parsed for the first time | 3.56 µs (3.51 to 3.59) | 6.64 µs (6.56 to 6.73) | 4.45 µs (4.39 to 4.5) | 10.6 µs (10.5 to 10.8) | 55 µs (54.5 to 55.5) |
| parse, number, the same message again | 1.67 µs (1.65 to 1.68) | 1.79 µs (1.78 to 1.81) | 4.12 µs (4.12 to 4.15) | 1.39 µs (1.38 to 1.4) | 37.3 µs (37.2 to 37.6) |
| extractParams, number | 1.71 µs (1.69 to 1.73) | 3.71 µs (3.66 to 3.8) | 1.3 µs (1.29 to 1.32) | 2.55 µs (2.54 to 2.56) | 1.68 µs (1.67 to 1.73) |
| parse, date, a message parsed for the first time | 3.61 µs (3.52 to 4.25) | 9.35 µs (9.2 to 9.76) | 4.82 µs (4.72 to 4.91) | 10.8 µs (10.7 to 11.1) | 112 µs (110 to 114) |
| parse, date, the same message again | 1.81 µs (1.8 to 1.82) | 3.17 µs (2.66 to 3.2) | 4.65 µs (4.62 to 4.74) | 1.61 µs (1.6 to 1.62) | 90.4 µs (86.5 to 90.7) |
| extractParams, date | 1.59 µs (1.58 to 1.6) | 4.29 µs (4.25 to 4.34) | 1.27 µs (1.26 to 1.28) | 2.43 µs (2.43 to 2.46) | 1.78 µs (1.63 to 2.07) |
| extractParams over a catalogue of 10,000 messages | 18.1 ms (18.1 to 18.2) | 53.9 ms (52.8 to 54.4) | 10.6 ms (10.5 to 10.7) | 32.7 ms (32.7 to 33.2) | 29.7 ms (28.9 to 32.8) |

n/a under `parser-i18next`: i18next selects a plural and a context by key suffix (`key_one`, `key_male`), outside the message, so it has no plural and no select label.

## Heap

Bytes of the JavaScript heap a parser holds, the same on every run of one Node version, to a fraction of a byte. A cell is the median and, in brackets, the spread; one without brackets has none to show, as the samples its spread keeps all read that figure. The limit of a row is the count of compiled messages a parser keeps, in the table above, and 10,000 for one that keeps none.

| Row | parser-curly | parser-fluent | parser-i18next | parser-icu | parser-mf2 |
| --- | ---: | ---: | ---: | ---: | ---: |
| JS heap held per parser built and dropped, from 200 to 600 parsers | 0 B/parser | 0.1 B/parser (0 to 0.6) | 0.2 B/parser | 0 B/parser | 0 B/parser |
| JS heap held per message parsed, short of the limit | 105.7 B/message | 910 B/message | 0 B/message | 2,832.6 B/message | 1,827.3 B/message |
| JS heap held per message parsed, far past the limit | 0 B/message | 0 B/message | 0 B/message | 0 B/message | 0 B/message |
| JS heap held per parse of a message parsed before | 0 B/parse | 0 B/parse | 0 B/parse | 0 B/parse | 0 B/parse |
