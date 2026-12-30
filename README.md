# NutriData Lab

A nutrition programme data-management portfolio prototype.

**[Live demo](https://nutridata-lab.centeredmug64.chatgpt.site)**

## What it demonstrates

- Import, edit and validate aggregate site-month records.
- Report-ready dashboard, missing-period and exception review, CSV exports and follow-up tracker.
- 36 synthetic sample records, with 30 report-ready records and an intentional site-month gap.

## Run locally

This is a static HTML, CSS and JavaScript application. From the repository root, run:

```sh
python3 -m http.server 8000
```

Open http://localhost:8000 in your browser. No backend or credentials are required.

## Checks and data

Run `node test.cjs` from this repository to check core validation and CSV behaviour.

The demonstration uses fictional, synthetic records only. It is a portfolio prototype, not an operational system commissioned by or affiliated with any NGO. Local data changes are for demonstration purposes.
