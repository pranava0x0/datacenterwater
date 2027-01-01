# Data Center Water Use Tracker · Disclosure & Data Rights

## Scope of the January 1, 2027 review

The [state profiles](../data/reference/water_disclosure.json) cover all 50 states. Each describes a selected path to evidence. The public download is the same JSON. The linked sources are the record of this review. They do not establish an exhaustive inventory of state, basin, municipal or utility requirements. This review did not send requests, authenticate to filing portals or certify facility compliance.

Use the operator, utility or water right holder as appropriate. Confirm which entity controls the meter. Keep permit capacity, withdrawal, delivered water, consumption, discharge and replenishment separate. Check commissioning and partial years. A publicly posted blank form is evidence of the fields someone can report. An agency receipt establishes submission. Neither establishes the amount.

The four routes distinguish a data center requirement, a general withdrawal program, a supplier record and a permit-specific check. The nine permit checks cover Alaska, Colorado, Idaho, Louisiana, Montana, Nevada, New Mexico, Washington and Wyoming. Examples involving particular aquifers, control areas, water rights or districts do not apply statewide. Other requirements can coexist with the route shown.

The six access filters describe the most useful evidence identified. A publication duty can precede the first posting. A request is a research lead with no guarantee of release. A restricted step can coexist with other public evidence. An index may require further research. A volume series may be aggregated at a utility. Recheck the original source, version, coverage, exemptions and data year before citing a figure.

## Findings that changed the instrument register

* [New Jersey chapter 75](https://pub.njleg.state.nj.us/Bills/2026/AL26/75_.PDF) and [the signing announcement](https://nj.gov/governor/news/2026/approved/20260827a.shtml) establish August 27, 2026. Distinguish subsections b, c, d and f. A posting deadline gives no assurance that the board has posted a particular report.
* [Pennsylvania Act 21](https://www.legis.state.pa.us/WU01/LI/LI/US/HTM/2026/0/0021..HTM), §§ 1812–1816-B, sets the 10 MW test for annual reporting. The separate executive order and Chapter 110 have different tests.
* [Nebraska § 70-1506](https://www.nebraskalegislature.gov/laws/statutes.php?statute=70-1506) and the [agency hub](https://dwee.nebraska.gov/data-center-resources-hub) distinguish the contents of the annual filing from a publicly summarized range.
* [Maryland’s order](https://regs.maryland.gov/us/md/exec/comar/01.01.2026.16) and [signing notice](https://governor.maryland.gov/news/press-releases/governor-moore-signs-executive-order-codifying-responsible-data-center-development-framework) describe the state engagement framework. Review definitions, intake, signed commitments, disclosure conditions and exceptions before assuming an operator must report.
* California’s legislative site refused automated access. Reviewed the [signing notice](https://www.gov.ca.gov/2026/09/21/governor-newsom-signs-most-comprehensive-data-center-laws-in-the-nation-providing-communities-more-control-on-water-electricity-and-land-use/) and archived chaptered texts of [AB 1577](https://research.californiacompute.org/raw/legislative/2026-12-04-ab-1577-bill-page-2026-data-center-energy-reporting/) and [AB 2619](https://research.californiacompute.org/raw/legislative/2026-12-14-ab-2619-chaptered-bill-text-2026/). In the former, Public Resources Code § 25302.10(b)(2) lists energy and cooling fields. Use the latter for local water disclosures. The earlier water and efficiency characterization was corrected in both the instrument and news records.

## Verification practice

For each figure, preserve the source URL, filing date, version, reported unit, time interval, aggregation boundary, method, uncertainty and the person or institution authorized to correct it. Never publish private account details. Keep previous versions. Separate model estimates, design budgets, bills, meter logs and external assurance. Investigate a balance difference against meter accuracy, rounding, storage and transfers before drawing conclusions. The worked operator example reproduces the arithmetic of a single disclosure and does not independently verify the meters.

The static page runs comparisons, filtering, draft editing and arithmetic locally. Without scripts it shows every profile and a selectable draft. The Streamlit tab uses the same profile builder with native selectors. Regenerate the static files and run the dashboard, static site and browser tests when changing the data or controls.

## Utah evidence register

The January 1 review of [Water Rights filings](https://waterrights.utah.gov/data-centers/reports/) found five notices and two estimates. Each entry retains its own stage. A notice does not establish use, a preconstruction estimate measures expected annual withdrawals, and a reported withdrawal does not establish independent assurance. An absent yearly value stays unknown. The register snapshot includes its observation date, agency link and original response digest.

When an annual table appears, verify the headers against the agency page before accepting new fields. Annual parsing has been exercised with a synthetic example only. Confirm the facility, source boundary, period and operational start before measuring the difference between an estimate and a full operating year. Do not join on company name alone or include replenishment in the withdrawal comparison.

## Nine permit and meter examples

The optional `permit_evidence` object adds a named record, document status, monitoring terms, a utility example, a public access path, a separate request with its intended custodian and labeled source links. The water supply request remains available independently. State filters describe the original reporting route. A local aggregate or an industrial discharge record can be easier to obtain than the corresponding campus intake.

* Alaska and Louisiana illustrate continuous measurement and estimation under separate general permits. Match the facility authorization and assigned outfall before applying a table.
* Colorado and Idaho distinguish logs held on site from readings collected by the regulator. Check well completion, transfer decisions and amendments.
* Montana and New Mexico show how reporting periods, calibration and separate monitoring points affect discharge totals. The resort and laboratory illustrate methods in other industries.
* Nevada and Washington distinguish a proposal, an active file and a proposed city monitoring arrangement at different facilities. Check each document’s status separately.
* Wyoming pairs a Cheyenne customer group total with utility checks, well permit records and a separate federal discharge example.

For updates, verify the underlying document, dates, meter boundary and public access route. Distinguish a utility’s published practice from a suggested cross-check. The review used public material only. No customer account, calibration certificate for an individual campus or response to a new records request was obtained.

## Utility directory

The `utilities` collection in the disclosure download separates published practice, a suggested verification step and public access. Each entry identifies a service area, customer class or project, searchable topics and supporting links. Check the applicable customer agreement and dates before testing a limit. A residential chart can illustrate a measurement problem without establishing commercial service terms. Counts reflect reviewed examples and are unsuitable for national prevalence estimates.

## Policy design lab

The `policies` collection pairs each precedent and its scope with a practical challenge and original proposed language. The clause selector assembles examples locally and retains the proposal label and source links when copied. Bracketed terms need local decisions. Review jurisdiction, customer classes, measurement boundaries, confidentiality and enforcement authority before use.

## Public records investigations

Each entry in `investigations` describes a distinct request. Use the case ID and record type to distinguish proceedings involving the same place. The latest documented event is the timeline endpoint. An order can precede production and a settlement can leave separate requests unresolved. A null production fee means the cost was unverified. Keep court costs, awards and settlement payments separate. Include appeal events when supported by an order, released record or direct account.

These examples come from existing public requests. No requests were submitted through this site. The case selection favors documented disputes and cannot estimate response rates. When updating, confirm the record boundary, applicable date, actual release, redactions, further review and whether a charge was assessed or merely sought. Do not store private requester details.

## Mobile navigation and release checks

Overview links go straight to the state rules, directory, policy lab and request tracker. The static site shows one tool at a time and keeps search and draft state in the page while switching. Without JavaScript the links go to anchors on the standalone disclosure page, where every section remains readable. A unique result expands automatically. Select clauses using their checkboxes or open a title to examine the precedent first.

The mobile disclosure check in `scripts/uat_site.py` uses touch coordinates at 320 × 568. It rejects obscured or offscreen targets before tapping and checks navigation, filtering, draft assembly and Back. Reuse `mobile_disclosure_flow` against the deployed base URL with Chromium and WebKit. Verify direct links to a utility, policy and request, including a target excluded by an earlier search. Test both clipboard success and selection fallback. Browser emulation does not reproduce a physical phone’s keyboard or assistive technology.
