# Benchmark

What `node bench/run.mjs --all` measured on the parsers of this repository, beside each other in one run on one machine; `bench-all.yml` writes it again after every release of one. It measures the tree as the run starts, not a release, so a package may hold changes its version has not released; each package's own `BENCH.md` keeps the figures of its last release.

Each parser is measured on a message of the same kind written in its own format, so a figure is the cost of a format and of its implementation together, the dependency included, never of the adapter in this repository alone. Times compare only within this file: every parser ran on the same machine, its processes taking turns with the others'.

Node v24.22.3, linux x64; times are medians of 11 processes per parser, each the median of its rounds, and heap held is the median of as many processes again, each giving one reading per row. A spread leaves out a quarter of a row's samples, rounded down, at each end. Sizes include the parser's dependencies. Heap held is the JavaScript heap: what ICU allocates for an `Intl` object is outside it.
CPU: AMD EPYC 9V45 96-Core Processor, 4 logical.

| Parser | Version in the tree | Dependencies | Compiled messages kept |
| --- | --- | --- | ---: |
| `@sveltekit-i18n/parser-curly` | 3.3.2 | @curly-message/parser 4.1.0 | 10,000 |
| `@sveltekit-i18n/parser-fluent` | 3.0.0 | @fluent/bundle 0.19.1 | 10,000 |
| `@sveltekit-i18n/parser-i18next` | 3.0.5 | i18next 26.4.2 | none |
| `@sveltekit-i18n/parser-icu` | 3.1.1 | intl-messageformat 12.1.3 | 10,000 |
| `@sveltekit-i18n/parser-mf2` | 3.1.1 | messageformat 4.0.0 | 10,000 |

## Sizes

Bytes of a browser bundle, the dependencies included: the same on every machine.

| Row | parser-curly | parser-fluent | parser-i18next | parser-icu | parser-mf2 |
| --- | ---: | ---: | ---: | ---: | ---: |
| browser bundle of parser(), minified | 23,485 B | 14,314 B | 45,335 B | 36,000 B | 24,310 B |
| browser bundle of parser(), minified and gzipped | 9,300 B | 5,349 B | 14,661 B | 10,930 B | 8,140 B |
| browser bundle of parser() and extractParamsFactory, minified | 24,694 B | 16,071 B | 46,495 B | 37,464 B | 26,216 B |
| browser bundle of parser() and extractParamsFactory, minified and gzipped | 9,798 B | 6,079 B | 15,171 B | 11,501 B | 8,864 B |

## Times

Microseconds and milliseconds, of one machine at one time: compare them only with figures measured beside them. A cell is the median and, in brackets, the spread; one without brackets has none to show, as the samples its spread keeps all read that figure. The lowest median of a row is in bold italics, beside any that reads the same, and the last row counts each parser's. A message parsed for the first time also evicts one from a parser that keeps compiled messages, and the catalogue takes a parser's own labels in turn, so one with fewer labels reads fewer kinds of message.

| Row | parser-curly | parser-fluent | parser-i18next | parser-icu | parser-mf2 |
| --- | ---: | ---: | ---: | ---: | ---: |
| parser(options) | ***0.122 µs (0.117 to 0.133)*** | 0.175 µs (0.15 to 0.205) | 21.9 µs (21.4 to 22.2) | 0.263 µs (0.223 to 0.298) | 1.15 µs (1 to 1.23) |
| parse, plain text, a message parsed for the first time | ***0.0877 µs (0.0856 to 0.116)*** | 2.38 µs (2.22 to 2.46) | 0.296 µs (0.283 to 0.312) | 4.43 µs (4.36 to 4.45) | 5.58 µs (5.5 to 5.65) |
| parse, plain text, the same message again | 0.0875 µs (0.0851 to 0.0904) | ***0.0396 µs (0.0377 to 0.064)*** | 0.64 µs (0.625 to 0.658) | 0.11 µs (0.0944 to 0.124) | 0.0894 µs (0.088 to 0.0931) |
| extractParams, plain text | ***0.148 µs (0.146 to 0.237)*** | 1.3 µs (1.28 to 1.32) | 0.712 µs (0.692 to 0.718) | 0.573 µs (0.438 to 0.642) | 0.406 µs (0.371 to 0.464) |
| parse, one placeholder, a message parsed for the first time | 2.6 µs (2.51 to 3.08) | 2.28 µs (2.24 to 2.36) | ***0.865 µs (0.828 to 0.89)*** | 4.93 µs (4.8 to 5.42) | 4.51 µs (4.45 to 4.83) |
| parse, one placeholder, the same message again | 0.229 µs (0.216 to 0.263) | ***0.133 µs (0.131 to 0.139)*** | 0.786 µs (0.765 to 0.818) | 0.354 µs (0.35 to 0.367) | 0.579 µs (0.557 to 0.747) |
| extractParams, one placeholder | 1.09 µs (1.02 to 1.13) | 1.77 µs (1.72 to 1.79) | ***0.655 µs (0.641 to 0.668)*** | 1.3 µs (1.29 to 1.32) | 0.884 µs (0.842 to 0.927) |
| parse, plural, a message parsed for the first time | ***2.61 µs (2.51 to 2.67)*** | 5.48 µs (5.37 to 5.59) | n/a | 7.79 µs (7.62 to 7.99) | 29.2 µs (28.7 to 29.6) |
| parse, plural, the same message again | ***0.788 µs (0.774 to 0.804)*** | 1.69 µs (1.52 to 1.85) | n/a | 1.32 µs (1.31 to 1.35) | 21.9 µs (21.7 to 22) |
| extractParams, plural | ***1.9 µs (1.87 to 1.93)*** | 4.6 µs (4.41 to 4.67) | n/a | 3.59 µs (3.48 to 3.66) | 5.45 µs (5.21 to 5.92) |
| parse, select, a message parsed for the first time | ***1.89 µs (1.87 to 1.91)*** | 4.2 µs (4.13 to 4.26) | n/a | 6.61 µs (6.47 to 6.7) | 7.32 µs (7.21 to 7.53) |
| parse, select, the same message again | 0.223 µs (0.215 to 0.23) | ***0.133 µs (0.123 to 0.234)*** | n/a | 0.205 µs (0.194 to 0.22) | 0.737 µs (0.709 to 0.742) |
| extractParams, select | ***1.69 µs (1.64 to 1.7)*** | 3.89 µs (3.85 to 3.94) | n/a | 3.59 µs (3.34 to 4.11) | 3.67 µs (3.64 to 3.76) |
| parse, number, a message parsed for the first time | ***1.9 µs (1.79 to 1.92)*** | 3.38 µs (3.31 to 3.47) | 2.27 µs (2.19 to 2.34) | 5.47 µs (5.32 to 5.58) | 19.1 µs (18.6 to 19.2) |
| parse, number, the same message again | 0.89 µs (0.886 to 0.919) | 0.974 µs (0.942 to 0.993) | 2.11 µs (2.04 to 2.16) | ***0.747 µs (0.736 to 0.771)*** | 14.2 µs (14 to 14.4) |
| extractParams, number | 1.05 µs (1.02 to 1.07) | 2 µs (1.98 to 2.03) | ***0.764 µs (0.73 to 0.823)*** | 1.46 µs (1.43 to 1.47) | 1.1 µs (1.07 to 1.14) |
| parse, date, a message parsed for the first time | ***1.94 µs (1.89 to 1.96)*** | 4.84 µs (4.74 to 4.98) | 2.51 µs (2.43 to 2.57) | 5.4 µs (5.28 to 5.54) | 39.8 µs (39.3 to 40.3) |
| parse, date, the same message again | 1 µs (0.985 to 1.04) | 1.64 µs (1.47 to 1.71) | 2.41 µs (2.35 to 2.46) | ***0.919 µs (0.906 to 0.931)*** | 33.7 µs (33 to 34.1) |
| extractParams, date | 0.955 µs (0.944 to 0.963) | 2.34 µs (2.31 to 2.37) | ***0.739 µs (0.724 to 0.754)*** | 1.41 µs (1.38 to 1.44) | 1.22 µs (1.01 to 1.28) |
| extractParams over a catalogue of 10,000 messages | 10.4 ms (10.4 to 10.7) | 29.8 ms (29.3 to 30.2) | ***5.9 ms (5.77 to 6.03)*** | 20 ms (18.7 to 26.2) | 17.3 ms (16.5 to 19.7) |
| fastest, of the rows measured | 10 of 20 | 3 of 20 | 5 of 14 | 2 of 20 | 0 of 20 |

n/a under `parser-i18next`: i18next selects a plural and a context by key suffix (`key_one`, `key_male`), outside the message, so it has no plural and no select label.

## Heap

Bytes of the JavaScript heap a parser holds, the same on every run of one Node version, to a fraction of a byte. A cell is the median and, in brackets, the spread; one without brackets has none to show, as the samples its spread keeps all read that figure. The limit of a row is the count of compiled messages a parser keeps, in the table above, and 10,000 for one that keeps none.

| Row | parser-curly | parser-fluent | parser-i18next | parser-icu | parser-mf2 |
| --- | ---: | ---: | ---: | ---: | ---: |
| JS heap held per parser built and dropped, from 200 to 600 parsers | 0 B/parser | 0 B/parser (0 to 0.5) | 0.2 B/parser | 0 B/parser | 0 B/parser |
| JS heap held per message parsed, short of the limit | 945.9 B/message | 910 B/message | 0 B/message | 2,832.6 B/message | 1,827.3 B/message |
| JS heap held per message parsed, far past the limit | 0 B/message | 0 B/message | 0 B/message | 0 B/message | 0 B/message |
| JS heap held per parse of a message parsed before | 0 B/parse | 0 B/parse | 0 B/parse | 0 B/parse | 0 B/parse |
