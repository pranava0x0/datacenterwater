"""Read one Utah register snapshot and emit a candidate for manual review.

Run python3 -m scripts.utah_filings --limit 1. Cache one source document
per UTC day. Never promote scraped content to the published site directly.
"""
from __future__ import annotations

import argparse
from datetime import date, datetime, timezone
from hashlib import sha256
import json
from pathlib import Path
import re
from urllib.request import Request, urlopen

from bs4 import BeautifulSoup

URL = "https://waterrights.utah.gov/data-centers/reports/"
CACHE = Path(__file__).resolve().parents[1] / "data" / "downloads"


def _date(value: str) -> str:
    return datetime.strptime(value, "%m/%d/%Y").date().isoformat()


def _amount(value: str) -> float:
    match = re.fullmatch(r"(\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)? acre[- ]feet", value, re.I)
    if not match:
        raise ValueError("Review withdrawal units or blank value")
    return float(value.split()[0].replace(",", ""))


def parse_register(raw: bytes, observed: date) -> dict:
    """Fail closed on layout changes or ambiguous units. Never join by name."""
    soup = BeautifulSoup(raw, "html.parser")
    rows = []
    required = {"Land Use Authority Notifications", "Pre-Construction Reports"}
    seen = set()
    for table in soup.select("table"):
        heading = table.find_previous(["h1", "h2", "h3", "h4"])
        title = heading.get_text(" ", strip=True) if heading else ""
        if title in seen or title not in required | {"Annual Water Use Reports", "Annual Reports"}:
            raise ValueError("Review new or duplicate register section")
        seen.add(title)
        body = table.find_all("tr")
        if len(body) < 2:
            raise ValueError("Empty filing section")
        headers = [cell.get_text(" ", strip=True) for cell in body[0].find_all("th")]
        if len(set(headers)) != len(headers):
            raise ValueError("Duplicate heading")
        for tr in body[1:]:
            cells = [" ".join(td.stripped_strings) for td in tr.find_all("td")]
            if len(cells) != len(headers):
                raise ValueError("Review shifted filing columns")
            fields = dict(zip(headers, cells))
            project = fields["Project Name"]
            if not project:
                raise ValueError("Unnamed project requires review")
            record = {"project": project}
            if title == "Land Use Authority Notifications":
                record.update(kind="notice", county=fields["County"],
                              submitted=_date(fields["Notification Submitted"]))
            elif title == "Pre-Construction Reports":
                record.update(kind="estimate", location=fields["Data Center Location"],
                              submitted=_date(fields["Report Submitted"]),
                              planned_start=_date(fields["Anticipated Construction Start"]),
                              withdrawal_acre_feet=_amount(fields["Estimated Annual Water Withdrawal Amount"]))
            else:
                # Provisional until the state posts its first annual table.
                year = fields["Reporting Year"]
                if not re.fullmatch(r"\d{4}", year) or not 2026 <= int(year) < observed.year:
                    raise ValueError("Expected a completed operating year")
                record.update(kind="reported", year=int(year),
                              withdrawal_acre_feet=_amount(fields["Actual Annual Water Withdrawal Amount"]))
            if record in rows:
                raise ValueError("Duplicate filing requires review")
            rows.append(record)
    if not required <= seen:
        raise ValueError("Expected Utah notification and pre-construction tables")
    return {"observed": observed.isoformat(), "source_url": URL,
            "source_sha256": sha256(raw).hexdigest(), "records": rows}


def snapshot(observed: date, directory: Path = CACHE) -> dict:
    path = directory / f"ut-water-rights-{observed.isoformat()}.html"
    if path.exists():
        return parse_register(path.read_bytes(), observed)
    request = Request(URL, headers={"User-Agent": "Water use tracker / public filings"})
    with urlopen(request, timeout=30) as response:
        raw = response.read()
    result = parse_register(raw, observed)
    directory.mkdir(parents=True, exist_ok=True)
    with path.open("xb") as output:
        output.write(raw)
    return result


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--limit", type=int, choices=[1], default=1, help="One register document")
    parser.parse_args()
    print(json.dumps(snapshot(datetime.now(timezone.utc).date()), ensure_ascii=False, indent=2))
