"""The Overview landing tab: numbers, question cards, the 30-day feed."""

from __future__ import annotations

import re
from datetime import datetime

import pytest

import build_site
import dashboard

FROZEN = datetime(2026, 9, 26)


class TestOverviewFeed:
    @pytest.fixture(scope="class")
    def feed(self):
        return dashboard._overview_feed(FROZEN)

    def test_newest_first_and_within_the_window(self, feed):
        dates = [r["date"] for r in feed]
        assert dates == sorted(dates, reverse=True)
        assert all(d >= "2026-08" for d in dates)
        assert len(feed) <= dashboard.OVERVIEW_FEED_LIMIT

    def test_a_headline_absorbs_the_instruments_it_cites(self, feed):
        ca = next(r for r in feed if r["kind"] == "news" and "California" in r["links"][0][0])
        assert {label for label, _a, _u in ca["related"]} >= {"CA AB 2469", "CA AB 2619"}
        # ...so the same signing is not listed again as its own rows.
        standalone = {label for r in feed if r["kind"] == "instrument" for label, _a, _u in r["links"]}
        assert not standalone & {"CA AB 2469", "CA AB 2619", "CA AB 1577", "CA SB 887"}

    def test_instruments_attach_only_to_the_headline_that_cites_them(self, feed):
        """Regression: two governors signed orders on 2026-09-18; Virginia's
        order was first attached to Nevada's headline."""
        for r in feed:
            if r["kind"] == "news" and r["related"]:
                cited = set(r.get("targets", []))
                assert {label for label, _a, _u in r["related"]} <= cited, r["links"][0][0]

    def test_future_milestones_do_not_count_as_movement(self):
        feed = dashboard._overview_feed(FROZEN)
        assert all(r["date"] <= "2026-09-26" for r in feed)

    def test_a_different_today_moves_the_window(self):
        earlier = dashboard._overview_feed(datetime(2026, 7, 1))
        assert all(r["date"] < "2026-07-02" for r in earlier)


class TestOverviewLocalWave:
    def test_month_precision_window(self):
        wave = dashboard._overview_local_wave(FROZEN)
        assert wave, "the Aug-Sep 2026 moratorium wave should appear"
        assert all(a["date"] >= "2026-08" for a in wave)
        assert any(a["action_id"] == "direct-palm-beach-county-fl-2026-09" for a in wave)


class TestOverviewHtml:
    @pytest.fixture(scope="class")
    def fragment(self):
        return dashboard._build_overview_html(FROZEN)

    def test_every_class_is_styled_on_both_surfaces(self, fragment):
        from refdata.loaders import BASE_DIR

        shared = (BASE_DIR / "assets" / "components.css").read_text()
        used = {c for attr in re.findall(r'class="([^"]+)"', fragment) for c in attr.split()}
        undefined = sorted(c for c in used if f".{c}" not in shared)
        assert not undefined, undefined

    def test_every_link_lands_somewhere_on_the_site(self, fragment):
        files = build_site.build_site_files()
        ids = set()
        for name, content in files.items():
            if name.endswith(".html"):
                ids |= set(re.findall(r'\bid="([^"]+)"', content))
        for target in re.findall(r'href="#([^"]+)"', fragment):
            assert target in ids, target

    def test_one_card_per_question(self, fragment):
        assert fragment.count('class="ov-card"') == len(dashboard.OVERVIEW_QUESTIONS)

    def test_tiles_count_the_live_datasets(self, fragment):
        bills = dashboard.load_legislation()["bills"]
        assert f'<span class="ov-tile-n">{len(bills)}</span>' in fragment

    def test_overview_is_the_default_and_inline(self):
        assert build_site.DEFAULT_TAB == "overview"
        index = build_site.build_site_files()["index.html"]
        assert 'data-tab="overview" aria-selected="true"' in index
        assert 'id="panel-overview" role="tabpanel">' in index
        assert "tab-overview.html" not in build_site.build_site_files()


class TestWaterGuide:
    def test_readable_without_the_calculator(self):
        guide = dashboard._build_water_guide_html()
        assert "<input" not in guide
        assert "usgs.gov/" in guide and "epa.gov/npdes/npdes-permit-basics" in guide
        assert "statutes/cite/103G.005" in guide
        assert "data-centers/reports/" in guide
        assert "373.262(2)–(4)" in guide
        assert "PSC-2026-0406-FOF-EI p. 7" in guide
        assert "9VAC25-200-40 B 1, 3" in guide
        for anchor in ("water-figure", "water-cooling", "water-rules", "water-options"):
            assert f'id="{anchor}"' in guide

    def test_primary_law_boundaries_agree_across_surfaces(self):
        bills = {bill["bill_id"]: bill for bill in dashboard.load_legislation()["bills"]}
        fl = bills["FL SB 484"]
        assert "Avila" in fl["sponsor"]
        assert "§ 373.262(3)" in fl["summary"] and "(4)(a)" in fl["summary"]
        assert "100,000" not in next(p["note"] for p in fl["general_principles"] if p["tag"] == "Conservation")
        news = next(n for n in dashboard.load_water_news()["items"] if n["id"] == "florida-sb484-effective-2026-07")
        assert "application materials" in news["summary"]
        mn = bills["MN HF 16"]["summary"]
        assert "≥100 MW" in mn and "over 100 million gallons/year of consumptive use" in mn
        assert "existing permittees" in mn
        ut = bills["UT HB 76"]
        assert {"2026-11-09", "2026-12-21"} <= {ev["date"] for ev in ut["timeline"]}
        filing = next(n for n in ut["recent_news"] if n["date"] == "2026-12-21")
        assert "estimates annual withdrawals of 360 acre-feet" in filing["takeaway"]
        assert "120%" in filing["takeaway"] and "water consumed" in filing["takeaway"]

    def test_guide_reaches_all_four_records_even_without_scripts(self):
        files = build_site.build_site_files()
        for key in ("FL SB 484", "MN HF 16", "UT HB 76", "VA HB 496 / SB 553"):
            anchor = dashboard._bill_anchor(key)
            assert f'href="tab-legislation.html#{anchor}"' in files["index.html"]
            assert f'id="{anchor}"' in files["tab-legislation.html"]
            assert f'href="index.html#water-{key[:2].lower()}"' in files["tab-legislation.html"]
        assert 'id="water-balance" hidden' in files["index.html"]
        assert "initWaterGuide()" in files["index.html"]
        assert "#water-rules" in files["llms.txt"]


def test_resilience_works_as_a_reading_without_js():
    guide = dashboard._build_resilience_html(interactive=False)
    assert 'id="water-resilience"' in guide
    assert "300,000-gallon gap" in guide and "50,000 spare" in guide
    assert "Model conditions" in guide and "Enacted examples" in guide
    assert "/2026/373.246" in guide and "sectionNum=10632." in guide
    assert "<input" not in guide and "<button" not in guide
    assert "#water-resilience" in build_site.build_llms_txt()


def test_resilience_scenarios_and_annual_accounting():
    """Execute the same pure functions that ship on Overview, including zero and missing data."""
    import shutil
    import subprocess

    if not shutil.which("node"):
        pytest.skip("node not installed")
    script = (build_site.BASE_DIR / "assets" / "resilience.js").read_text(encoding="utf-8")
    assert script in build_site.build_site_files()["index.html"]
    subprocess.run(["node"], input="const document = {getElementById: () => null};\n" + script + """
const assert = require('node:assert/strict');
const dry = (plan, reuse) => peakBalance(4500000, 4200000, 600000, 250000, reuse, plan);
assert.equal(dry('base', null).margin, -300000);
assert.equal(dry('cool', null).margin, 50000);
assert.equal(dry('reuse', null), null);
assert.equal(dry('reuse', 300000).margin, 0);
assert.equal(dry('reuse', 350000).margin, 50000);
assert.equal(dry('reuse', 0).margin, -300000);
assert.equal(dry('reuse', 700000).fresh, 0);
assert.equal(peakBalance(null, 1, 2, 3, 4, 'base'), null);
assert.equal(peakBalance(0, 0, 0, null, null, 'base').margin, 0);
assert.equal(peakBalance(0, 100, 200, null, null, 'base').before, -100);
assert.equal(peakBalance(100, 80, null, 15, null, 'cool').margin, 5);
assert.equal(annualBalance(366, 0, true, 366).mean, 1);
assert.equal(annualBalance(365, 365, true, 365).consumed, 0);
assert.equal(annualBalance(100, 0, true, 365).consumed, 100);
assert.equal(annualBalance(100, 30, true, 365).consumed, 70);
assert.equal(annualBalance(100, 30, false, 365).consumed, null);
assert.equal(annualBalance(100, null, true, 365).consumed, null);
assert.equal(annualBalance(null, 0, true, 365).consumed, null);
assert.equal(annualBalance(100, 110, true, 365).inconsistent, true);
assert.equal(annualBalance(100, 110, true, 365).consumed, null);
""", text=True, check=True)
