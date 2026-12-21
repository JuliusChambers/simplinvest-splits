# simplinvest-splits

`splits-calendar.json` lists stock split execution dates and ratios from the public Nasdaq split calendar:
`[{"symbol": "ABC", "date": "2026-01-02", "factor": 10}]`, where `factor` is old shares per new share
(above 1 is a reverse split, below 1 a forward split).

A scheduled GitHub Action refreshes it every three hours. It contains only dates and ratios.
