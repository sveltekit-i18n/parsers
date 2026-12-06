# Benchmark

What `node bench/run.mjs --all` measured on the parsers of this repository, beside each other in one run on one machine; `bench-all.yml` writes it again after every release of one. It measures the tree as the run starts, not a release, so a package may hold changes its version has not released; each package's own `BENCH.md` keeps the figures of its last release.

Each parser is measured on a message of the same kind written in its own format, so a figure is the cost of a format and of its implementation together, the dependency included, never of the adapter in this repository alone. Times compare only within this file: every parser ran on the same machine, its processes taking turns with the others'.

Node v22.23.5, linux x64; times are medians of 11 processes per parser, each the median of its rounds, and heap held is the median of as many processes again, each giving one reading per row. A spread leaves out a quarter of a row's samples, rounded down, at each end. Sizes include the parser's dependencies. Heap held is the JavaScript heap: what ICU allocates for an `Intl` object is outside it.
CPU: Intel(R) Xeon(R) Processor @ 2.30GHz, 4 logical.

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
| parser(options) | 0.719 µs (0.458 to 0.805) | 1.2 µs (0.955 to 1.3) | 18.4 µs (18.1 to 25) | 0.831 µs (0.749 to 1.14) | 1.34 µs (1.25 to 1.7) |
| parse, plain text, a message parsed for the first time | 0.557 µs (0.486 to 0.63) | 4.03 µs (3.01 to 4.2) | 0.663 µs (0.591 to 0.886) | 6.41 µs (4.89 to 6.59) | 5.99 µs (5.59 to 6.84) |
| parse, plain text, the same message again | 0.211 µs (0.168 to 0.231) | 0.168 µs (0.124 to 0.193) | 0.334 µs (0.32 to 0.523) | 0.165 µs (0.142 to 0.214) | 0.168 µs (0.157 to 0.231) |
| extractParams, plain text | 0.457 µs (0.355 to 0.581) | 2.17 µs (1.81 to 2.68) | 0.46 µs (0.433 to 0.614) | 0.462 µs (0.394 to 0.56) | 0.847 µs (0.825 to 1.08) |
| parse, one placeholder, a message parsed for the first time | 2.24 µs (1.62 to 2.51) | 3.17 µs (2.99 to 3.79) | 1.16 µs (1.07 to 1.34) | 6.6 µs (5.65 to 8.1) | 5.54 µs (5.44 to 8.1) |
| parse, one placeholder, the same message again | 0.397 µs (0.351 to 0.445) | 0.205 µs (0.194 to 0.283) | 0.742 µs (0.651 to 1.25) | 0.219 µs (0.206 to 0.359) | 0.338 µs (0.315 to 0.485) |
| extractParams, one placeholder | 1.13 µs (0.829 to 1.29) | 2.62 µs (2.38 to 2.86) | 0.953 µs (0.859 to 1.39) | 2.93 µs (2.67 to 3.4) | 1.5 µs (1.49 to 2.07) |
| parse, plural, a message parsed for the first time | 4.31 µs (4.2 to 6.36) | 7.66 µs (7.21 to 7.85) | n/a | 14.6 µs (10.3 to 16.3) | 58.9 µs (43.5 to 62.9) |
| parse, plural, the same message again | 0.819 µs (0.736 to 1.47) | 1.44 µs (1.35 to 2.36) | n/a | 1.35 µs (1.26 to 1.61) | 36.1 µs (34.6 to 36.9) |
| extractParams, plural | 3.29 µs (2.85 to 3.7) | 7.27 µs (6.87 to 8.28) | n/a | 7.2 µs (6.26 to 8.24) | 7.61 µs (6.64 to 8.75) |
| parse, select, a message parsed for the first time | 3.32 µs (3.14 to 4.77) | 6.47 µs (5.56 to 8.27) | n/a | 14.2 µs (13.4 to 16) | 12.4 µs (11.1 to 14.8) |
| parse, select, the same message again | 0.293 µs (0.269 to 0.445) | 0.244 µs (0.234 to 0.293) | n/a | 0.39 µs (0.278 to 0.416) | 0.759 µs (0.687 to 1.39) |
| extractParams, select | 2.42 µs (2.31 to 3.63) | 6 µs (5.57 to 7.71) | n/a | 7.99 µs (6.94 to 10) | 6.78 µs (6.25 to 8.17) |
| parse, number, a message parsed for the first time | 2.72 µs (2.52 to 3.64) | 5.45 µs (4.48 to 7.3) | 3.2 µs (2.5 to 4) | 8.2 µs (6.67 to 11.1) | 24.9 µs (23.5 to 32.7) |
| parse, number, the same message again | 0.857 µs (0.832 to 1.51) | 1.84 µs (0.9 to 2.02) | 2.79 µs (2.37 to 3.83) | 1.04 µs (0.712 to 1.27) | 20.3 µs (18.9 to 21.8) |
| extractParams, number | 1.4 µs (1.26 to 1.96) | 3.6 µs (3.41 to 4.51) | 1.16 µs (1.05 to 1.39) | 3.22 µs (2.84 to 3.99) | 2 µs (1.75 to 2.09) |
| parse, date, a message parsed for the first time | 3.05 µs (2.56 to 4.4) | 8.25 µs (5.79 to 8.81) | 3.7 µs (3.09 to 4.59) | 7.62 µs (7.14 to 10.4) | 66.1 µs (60.1 to 75.5) |
| parse, date, the same message again | 1.6 µs (1.03 to 1.89) | 2.32 µs (1.68 to 2.63) | 4.12 µs (2.74 to 4.49) | 1.1 µs (1.02 to 1.65) | 56.4 µs (52.9 to 64.2) |
| extractParams, date | 1.6 µs (1.31 to 1.85) | 4.71 µs (4.17 to 5.06) | 1.27 µs (1.06 to 1.54) | 3.24 µs (2.77 to 3.82) | 2.09 µs (1.81 to 2.71) |
| extractParams over a catalogue of 10,000 messages | 18.8 ms (16.1 to 23.8) | 40.6 ms (38.1 to 51.7) | 8.59 ms (7.62 to 11) | 25.7 ms (24.1 to 29.1) | 42.3 ms (35.8 to 43.7) |

n/a under `parser-i18next`: i18next selects a plural and a context by key suffix (`key_one`, `key_male`), outside the message, so it has no plural and no select label.

## Heap

Bytes of the JavaScript heap a parser holds, the same on every run of one Node version, to a fraction of a byte. A cell is the median and, in brackets, the spread; one without brackets has none to show, as the samples its spread keeps all read that figure. The limit of a row is the count of compiled messages a parser keeps, in the table above, and 10,000 for one that keeps none.

| Row | parser-curly | parser-fluent | parser-i18next | parser-icu | parser-mf2 |
| --- | ---: | ---: | ---: | ---: | ---: |
| JS heap held per parser built and dropped, from 200 to 600 parsers | 0 B/parser | 0.2 B/parser (0 to 0.5) | 0.2 B/parser | 0 B/parser | 0 B/parser |
| JS heap held per message parsed, short of the limit | 105.7 B/message | 910 B/message | 0 B/message | 2,832.6 B/message | 1,827.3 B/message |
| JS heap held per message parsed, far past the limit | 0 B/message | 0 B/message | 0 B/message | 0 B/message | 0 B/message |
| JS heap held per parse of a message parsed before | 0 B/parse | 0 B/parse | 0 B/parse | 0 B/parse | 0 B/parse |
