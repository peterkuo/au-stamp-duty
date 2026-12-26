# AU Stamp Duty & FHOG

Live web app (after GH publishing): https://peterkuo.github.io/au-stamp-duty/
More apps by TaiOne: https://peterkuo.github.io/webApps/

Compare Australian state-by-state transfer duty (stamp duty) brackets, First Home Buyer exemptions/concessions, and First Home Owner Grant (FHOG) amounts across all 8 states and territories (**NSW, VIC, QLD, WA, SA, TAS, ACT, NT**) for **FY2025–26** — running 100% locally offline in your browser.

## Features

- **All 8 Australian Jurisdictions (FY2025–26)**: Instant comparison of Transfer Duty, FHB exemptions/sliding-scale concessions, FHOG / territory grants, and net upfront cost (`Duty − Grant`).
- **Buyer & Property Profiles**: Switch between First Home Buyer, Owner-Occupier (PPR), and Investor, across Established Home, Brand New Home, and Vacant Land, plus an optional Foreign Purchaser Surcharge toggle inside Help (`?`).
- **One-Tap Comparison & Share**: Tap any row in the 8-state table to switch focus, or share/copy a concise breakdown.
- **Offline-Ready & Private**: Zero runtime CDNs, zero accounts, zero tracking of inputs. Includes a single-file portable `offline.html` (`Ctrl+S` / `⌘S`) and PWA Add to Home Screen support.

## Data Sources (FY2025–26)

- **NSW**: Revenue NSW (indexed FY2025–26 brackets, FHBAS $800k–$1M / land $350k–$450k, $10k FHOG ≤ $600k new homes)
- **VIC**: State Revenue Office Victoria (general & PPR ≤ $550k rates, FHB $600k–$750k sliding scale, $10k FHOG ≤ $750k new homes)
- **QLD**: Queensland Revenue Office (home concession, FHB new-home/land full exemption from May 2025, established ≤ $700k–$800k, $30k FHOG < $750k)
- **WA**: RevenueWA (general brackets, May 2026 unified $600k/$800k FHOR & $450k/$550k land, $10k FHOG ≤ $750k)
- **SA**: RevenueSA (general brackets, FHB full exemption on new homes/land uncapped, $15k FHOG uncapped)
- **TAS**: State Revenue Office Tasmania (general brackets, FHB established ≤ $750k exemption, $30k FY2025–26 FHOG)
- **ACT**: ACT Revenue Office (owner-occupier & non-owner rates, HBCS ≤ $1M, no FHOG)
- **NT**: Territory Revenue Office (polynomial/tiered conveyance duty, $50k HomeGrown Territory Grant for new homes)

> **Disclaimer**: Estimates are calculated locally for general reference only based on FY2025–26 public state revenue schedules. This tool does not provide legal, tax, or financial advice. Confirm exact figures with your conveyancer or state revenue office before signing contracts.

## Privacy & Analytics

All property values, buyer selections, and preferences stay strictly on your device in `localStorage`. No user inputs are ever sent over the network. On the live GitHub Pages site only, anonymous page-view counts are recorded via GoatCounter without cookies or query parameters.

## Local Development & Testing

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## License

MIT License — © 2026 TaiOne.
