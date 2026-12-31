"""Fetch one complete Google Scholar author report via SerpApi. Standard library only."""
import datetime as dt
import json
import os
from pathlib import Path
import re
import tempfile
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode
from urllib.request import urlopen

PROFILE = 'fLcVZKkAAAAJ'
PREFIX = 'const scholarSnapshot = '
SNAPSHOT = Path(__file__).resolve().parents[2] / 'citations.js'


def require(condition, reason):
    if not condition:
        raise ValueError(reason)


def number(value):
    value = str(value).strip()
    require(re.fullmatch(r'[0-9]+|[0-9]{1,3}(?:,[0-9]{3})+', value), 'Invalid Scholar counter')
    return int(value.replace(',', ''))


def read_snapshot(path):
    source = path.read_text().strip()
    require(source.startswith(PREFIX) and source.endswith(';'), 'Unexpected snapshot format')
    return json.loads(source[len(PREFIX):-1])


def parse(report, old, today):
    require(not report.get('error') and report['search_metadata']['status'] == 'Success',
            'SerpApi did not return a successful report')
    require(report['search_parameters']['author_id'] == PROFILE, 'Wrong Scholar profile')
    stats = report['cited_by']
    metrics = {re.sub('[^a-z0-9]', '', k.lower()): number(v['all'])
               for row in stats['table'] for k, v in row.items()}
    total, h, i10 = (metrics[k] for k in ('citations', 'hindex', 'i10index'))
    require(0 < h*h <= total and 0 < 10*i10 <= total, 'Inconsistent profile metrics')
    require(total >= old['total'] * .8, 'Large decrease in total citations requires review')

    bars = sorted((number(x['year']), number(x['citations'])) for x in stats['graph'])
    labels = [y for y,_ in bars]
    require(labels and labels[-1] <= today.year and labels[0] >= 1900, 'Invalid years')
    require(labels == list(range(labels[0], labels[-1]+1)), 'Missing or duplicate year')
    prev = dict(old['years'])
    require(max(prev) <= labels[-1], 'Stale chart')
    require(labels[0] <= min(prev)+labels[-1]-max(prev), 'Missing early years')
    require(all(n <= total and (n or not prev.get(y)) for y,n in bars), 'Invalid annual count')
    # Scholar can roll older years out of view. Its annual sum can differ from total.
    prev.update(bars)

    papers = {}
    for row in report['articles']:
        author, _, key = row.get('citation_id','').partition(':')
        if key not in old['papers']:
            continue
        require(author == PROFILE and key not in papers, 'Wrong author or duplicate paper')
        value = (row.get('cited_by') or {}).get('value')
        count = 0 if value in (None,'') else number(value)
        require(count <= total and (count > 0 or old['papers'][key] == 0), f'Invalid or lost count for {key}')
        papers[key] = count
    missing = set(old['papers']) - papers.keys()
    require(not missing, f'Missing publication IDs: {sorted(missing)}')
    require(today.isoformat() >= old['asOf'], 'Date precedes previous snapshot')
    return dict(asOf=today.isoformat(), total=total, h=h, i10=i10,
                years=[list(x) for x in sorted(prev.items())],
                papers={key: papers[key] for key in old['papers']})


def fetch():
    key = os.getenv('SERPAPI_API_KEY', '').strip()
    require(key, 'Set the SERPAPI_API_KEY repository secret')
    params = urlencode(dict(engine='google_scholar_author', author_id=PROFILE,
                            hl='en', num=100, api_key=key))
    try:
        with urlopen('https://serpapi.com/search.json?' + params, timeout=90) as response:
            return json.load(response)
    except HTTPError as error:
        raise ValueError(f'SerpApi HTTP {error.code}. Check credentials and quota.') from None
    except (URLError, TimeoutError, OSError, ValueError):
        raise ValueError('SerpApi unavailable or invalid response') from None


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
        # Never print request URLs or raw provider responses.
        info = str(error) if type(error) is ValueError else type(error).__name__
        raise SystemExit(f'Scholar sync failed. Retaining the previous snapshot. {info}')
