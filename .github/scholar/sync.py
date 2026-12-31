"""Refresh the public Scholar snapshot. Never write a partial response."""
import datetime as dt
import json
import os
from pathlib import Path
import re
import tempfile
from urllib.parse import parse_qs, urlsplit

from bs4 import BeautifulSoup

PROFILE = 'fLcVZKkAAAAJ'
URL = f'https://scholar.google.com/citations?user={PROFILE}&hl=zh-CN'
PREFIX = 'const scholarSnapshot = '
SNAPSHOT = Path(__file__).resolve().parents[2] / 'citations.js'


def require(condition, reason):
    if not condition:
        raise ValueError(reason)


def number(node):
    value = node.get_text(strip=True) if node else ''
    require(re.fullmatch(r'[0-9]+|[0-9]{1,3}(?:,[0-9]{3})+', value), 'Missing or malformed citation number')
    return int(value.replace(',', ''))


def read_snapshot(path):
    source = path.read_text().strip()
    require(source.startswith(PREFIX) and source.endswith(';'), 'Unexpected snapshot format')
    return json.loads(source[len(PREFIX):-1])


def parse(html, old, today):
    soup = BeautifulSoup(html, 'html.parser')
    rows = soup.select('#gsc_rsb_st tbody tr')
    require(len(rows) == 3, 'No complete Scholar metrics table (blocked request or changed markup)')
    total, h, i10 = [number(row.select_one('td.gsc_rsb_std')) for row in rows]
    require(0 < h*h <= total and 0 < 10*i10 <= total, 'Inconsistent profile metrics')
    require(total >= old['total'] * .8, 'Large decrease in total citations requires review')

    labels = [number(el) for el in soup.select('.gsc_g_t')]
    counts = [number(el) for el in soup.select('.gsc_g_al')]
    require(labels and len(labels) == len(counts), 'Unmatched year labels and values')
    require(labels == list(range(labels[0], labels[-1]+1)), 'Unexpected year labels')
    # Scholar can show a rolling window. Keep earlier years only for a new window.
    prev = dict(old['years'])
    require(max(prev) <= labels[-1] <= today.year, 'Stale or future chart')
    require(labels[0] <= min(prev)+labels[-1]-max(prev), 'Missing early years')
    require(all(c <= total for c in counts) and any(counts), 'Invalid chart counts')
    require(all(c or not prev.get(y) for y,c in zip(labels,counts)), 'Unexpected zero in chart')
    prev.update(zip(labels, counts))
    # Scholar's annual counts need not sum to the profile total.
    papers = {}
    for row in soup.select('tr.gsc_a_tr'):
        link = row.select_one('a.gsc_a_at[href]')
        if not link:
            continue
        query = parse_qs(urlsplit(link['href']).query)
        author, _, key = query.get('citation_for_view', [''])[0].partition(':')
        if key not in old['papers']:
            continue
        require(author == PROFILE and key not in papers, 'Wrong author or duplicate publication ID')
        cell = row.select_one('.gsc_a_ac')
        require(cell is not None, f'No citation cell for {key}')
        # Blank is customary for a never-cited work, not for an already cited one.
        count = number(cell) if cell.get_text(strip=True) else 0
        require(count <= total and (count > 0 or old['papers'][key] == 0), f'Invalid or lost count for {key}')
        papers[key] = count
    missing = set(old['papers']) - papers.keys()
    require(not missing, f'Missing publication IDs: {sorted(missing)}')
    require(today.isoformat() >= old['asOf'], 'Date precedes previous snapshot')
    return dict(asOf=today.isoformat(), total=total, h=h, i10=i10,
                years=[list(x) for x in sorted(prev.items())],
                papers={key: papers[key] for key in old['papers']})


def fetch():
    # Use the public profile exactly as presented to a signed-out browser.
    from playwright.sync_api import sync_playwright
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel='chrome')
        try:
            page = browser.new_page()
            response = page.goto(URL, wait_until='domcontentloaded', timeout=35000)
            require(response and response.ok, f'Scholar HTTP {response.status if response else "unavailable"}')
            require(urlsplit(page.url).hostname == 'scholar.google.com' and
                    page.locator('#gsc_rsb_st').count() == 1, 'No public Scholar profile')
            # Expand only if a tracked paper is below the initial page.
            ids = set(read_snapshot(SNAPSHOT)['papers'])
            for _ in range(5):
                links = page.locator('a.gsc_a_at')
                visible_ids = {parse_qs(urlsplit(link.get_attribute('href')).query)
                               .get('citation_for_view', [''])[0].partition(':')[2]
                               for link in links.all()}
                if ids <= visible_ids:
                    break
                more = page.locator('#gsc_bpf_more')
                if not more.is_visible() or not more.is_enabled():
                    break
                next_item = links.nth(links.count())
                more.click(timeout=6000)
                next_item.wait_for(state='attached', timeout=12000)
            return page.content()
        finally:
            browser.close()


def refresh(path=SNAPSHOT, download=fetch):
    old = read_snapshot(path)
    today = dt.datetime.now(dt.timezone(dt.timedelta(hours=8))).date()
    data = parse(download(), old, today)
    if data == old:
        print('Verified current snapshot. No changes.')
        return
    with tempfile.NamedTemporaryFile('w', dir=path.parent, delete=False) as tmp:
        tmp.write(PREFIX + json.dumps(data, indent=2) + ';\n')
    staging = Path(tmp.name)
    try:
        require(read_snapshot(staging) == data, 'Snapshot verification failed')
        staging.chmod(0o644)
        os.replace(staging, path)
    finally:
        staging.unlink(missing_ok=True)
    print(f"Updated {len(data['papers'])} papers and {len(data['years'])} years on {today}.")


if __name__ == '__main__':
    try:
        refresh()
    except Exception as error:
        raise SystemExit(f'Scholar sync failed. Retaining the previous snapshot. {error}')
