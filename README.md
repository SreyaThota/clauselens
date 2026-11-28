# ClauseLens

[![CI](https://github.com/SreyaThota/clauselens/actions/workflows/ci.yml/badge.svg)](https://github.com/SreyaThota/clauselens/actions/workflows/ci.yml)

Extracts 8 commercial terms from supplier contracts and checks each one against the page it came from.

![ClauseLens Trust Demo](docs/img/demo.gif)

## What it does

- **Extract**: Parses 8 commercial terms (payment terms, liability cap, governing law, term, renewal, notice, price, volume).
- **Verify**: Checks extracted values against the source page using RapidFuzz verbatim quote matching (ratio ≥ 0.90).
- **Human review**: Automatically flags ungrounded, contradictory, or suspicious extractions for reviewer approval.

## Evaluation Stats

| Accuracy | Grounding | Flagged for Review | Dataset |
| :---: | :---: | :---: | :---: |
| **86.8%** | **100.0%** | **16.7%** | 18 synthetic contracts (144 fields) |

Precision = TP / (TP + FP) is 100.0% on not-found predictions; recall is 44.4%.

## Screens

<table>
  <tr>
    <td width="50%">
      <img src="docs/img/01-home.png" alt="Home Screen" />
      <p align="center"><b>Home</b>: Select from 18 pre-evaluated supplier contracts.</p>
    </td>
    <td width="50%">
      <img src="docs/img/02-trust-demo.png" alt="Trust Demo Screen" />
      <p align="center"><b>Trust Demo</b>: Verbatim quote citation and one-click reviewer approval.</p>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="docs/img/03-eval.png" alt="Evaluation Dashboard" />
      <p align="center"><b>Evaluation</b>: Benchmark metrics and transparent failure cases.</p>
    </td>
    <td width="50%">
      <img src="docs/img/04-mobile.png" alt="Mobile View" />
      <p align="center"><b>Mobile View</b>: Responsive 390px layout for review on any device.</p>
    </td>
  </tr>
</table>

## Where it fails

| Contract | Field | Expected | Extracted | Root Cause |
| :--- | :--- | :--- | :--- | :--- |
| `synthetic_13` | `liability_cap` | uncapped for gross negligence | 500,000 EUR | Override clause ignored |
| `synthetic_14` | `payment_terms` | 60 | none found | Annex terms unread by body extractor |
| `synthetic_15` | `governing_law` | Germany | England and Wales | Jurisdiction clause differed from law |
| `synthetic_16` | `volume_commitment` | between 4,000 and 6,000 | none found | Words and numeric range not handled |
| `synthetic_17` | `auto_renewal` | conditional opt-in | none found | Conditional renewal carve-out unhandled |

## Limits

- **Synthetic contracts**: 18 synthetic documents test pipeline edge cases, not production variety.
- **Rule-based baseline**: Baseline regex and AST parsers cannot resolve complex semantic carve-outs.
- **LLM evaluation**: LLM comparison pipeline marked not run pending configured API keys.

## Testing

ClauseLens includes automated unit, integration, end-to-end, and visual regression tests:

- **Backend Unit Tests (`pytest`)**: 19 tests covering PyMuPDF text extraction, RapidFuzz verbatim quote grounding ratios, field normalisation rules, and Pydantic schema validation.
- **E2E User Journey (`Playwright`)**: Tests the primary user flow on Desktop (1440x900) and Mobile (390x844 Pixel 5) — contract picker selection, verification of all 8 commercial terms, source quote highlighting on cited pages, viewer pagination, reviewer approve actions, and evaluation benchmark tables.
- **Keyboard-Only Navigation**: Validates full keyboard operability (`Tab`, `Enter`, arrow keys) across contract selection, field card activation, citation highlighting, document viewer scrolling, and evaluation page navigation without a mouse.
- **Visual Regression**: Captures 2x device scale screenshots across desktop and mobile viewports (`frontend/screenshots/`) preserved as GitHub Actions artifacts.

Run tests locally:
```bash
# Backend pytest suite
pytest -v backend/tests

# Frontend Playwright suite (E2E, A11y, Keyboard, Visual)
cd frontend
npm run build
npx playwright test
```

## Accessibility

ClauseLens adheres to WCAG 2.1 AA accessibility standards:

- **Automated Axe Audits**: Automated `@axe-core/playwright` audits across `/`, `/results/[id]`, and `/eval` run in CI and enforce zero serious or critical accessibility violations.
- **Screen Reader Support**: Source quotes and highlights use semantic `<mark role="mark" aria-label="Highlighted source citation">` with `.sr-only` start and end boundaries (`[Start of highlighted citation: ...]`). Verification badges include hidden `.sr-only` state announcements.
- **Non-Color Reliance**: Status indicators and negotiation levers do not rely on color alone; they pair text labels with distinct geometric markers (`CheckCircle2`, `AlertTriangle`, `MinusCircle`, and shape glyphs `▲`, `■`, `●`).
- **Color Contrast**: All typography and interactive states satisfy WCAG AA contrast ratios (≥ 4.5:1 for standard text) using dark navy `#0F172A`, accessible teal `#0F766E`, and slate `#334155`.
- **Keyboard Focus Management**: Visible focus rings (`focus-visible:ring-2 focus-visible:ring-[#0F766E]`), logical tab order, and accessible scrollable regions (`role="region"` with `tabIndex={0}`).

## Run it

```bash
git clone https://github.com/SreyaThota/clauselens.git && cd clauselens
pip install -r backend/requirements.txt && pytest
cd frontend && npm install && npm run dev
```
