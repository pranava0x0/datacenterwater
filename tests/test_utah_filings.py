"""No network or personal information in fixtures."""
from datetime import date

import pytest

from dashboard import _filing_history_html, load_water_disclosure
from scripts.utah_filings import parse_register, snapshot


def table(title, headers, values):
    columns = "".join(f"<th>{h}</th>" for h in headers)
    data = "".join(f"<td>{v}</td>" for v in values)
    return f"<h2>{title}</h2><table><tr>{columns}</tr><tr>{data}</tr></table>".encode()


REGISTER = table("Land Use Authority Notifications",
                 ["Project Name", "County", "Notification Submitted"],
                 ["Example", "Example", "11/2/2026"]) + table(
    "Pre-Construction Reports",
    ["Project Name", "Data Center Location", "Report Submitted",
     "Anticipated Construction Start", "Estimated Annual Water Withdrawal Amount"],
    ["Example", "Test site", "11/2/2026", "3/1/2027", "1,055.5 acre-feet"])
ANNUAL = table("Annual Water Use Reports",
               ["Project Name", "Actual Annual Water Withdrawal Amount", "Reporting Year"],
               ["Example", "0 acre-feet", "2027"])
DAY = date(2028, 2, 1)


def test_estimate_notice_and_reported_zero_stay_distinct(tmp_path):
    (tmp_path / "ut-water-rights-2028-02-01.html").write_bytes(REGISTER + ANNUAL)
    data = snapshot(DAY, tmp_path)
    notice, estimate, actual = data["records"]
    assert "withdrawal_acre_feet" not in notice
    assert estimate["withdrawal_acre_feet"] == 1055.5
    assert estimate["planned_start"] == "2027-03-01"
    assert actual == {"project": "Example", "kind": "reported", "year": 2027,
                      "withdrawal_acre_feet": 0}
    assert "2027 · 0 acre-feet" in _filing_history_html({"filing_snapshots": [data]})


@pytest.mark.parametrize("raw", [
    b"", REGISTER + ANNUAL + ANNUAL,
    REGISTER.replace(b"acre-feet", b"gallons"),
    REGISTER + ANNUAL.replace(b"0 acre-feet", b""),
    REGISTER + ANNUAL.replace(b"2027", b"2028"),
])
def test_uncertain_inputs_need_review(raw):
    with pytest.raises(ValueError):
        parse_register(raw, DAY)


def test_january_snapshot_does_not_imply_meter_readings():
    ut = next(r for r in load_water_disclosure()["states"] if r["code"] == "UT")
    baseline = ut["filing_snapshots"][0]
    html = _filing_history_html({"filing_snapshots": [baseline]})
    assert "360 acre-feet/year" in html and "160 acre-feet/year" in html
    assert "Land notices (5)" in html and "unknown" in html
    assert baseline["source_url"] in ut["sources"]
