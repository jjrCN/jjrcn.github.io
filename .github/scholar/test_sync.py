"""Simulated SerpApi reports. No requests, no edits to the published snapshot."""
from datetime import date
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest import TestCase, mock
from urllib.error import HTTPError

import sync


def fixture(old):
    return {
        'search_metadata': {'status':'Success'},
        'search_parameters': {'author_id':sync.PROFILE},
        'cited_by': {
            'table': [{k:{'all':old[v]}} for k,v in
                      [('citations','total'), ('h_index','h'), ('i10_index','i10')]],
            'graph': [{'year':y,'citations':str(n)} for y,n in old['years']]
        },
        'articles': [{'citation_id':sync.PROFILE+':'+key,
                      'cited_by':({'value':n} if n else {})}
                     for key,n in reversed(list(old['papers'].items()))]
    }


class SyncTests(TestCase):
    def setUp(self):
        self.old = sync.read_snapshot(sync.SNAPSHOT)
        self.day = date.fromisoformat(self.old['asOf'])

    def test_reordered_and_empty(self):
        self.assertEqual(sync.parse(fixture(self.old), self.old, self.day), self.old)

    def test_update(self):
        with TemporaryDirectory() as root:
            path = Path(root)/'snapshot.js'
            path.write_bytes(sync.SNAPSHOT.read_bytes())
            key = next(iter(self.old['papers']))
            self.old['papers'][key] += 1
            self.old['total'] += 1
            self.old['years'][-1][1] += 1
            sync.refresh(path, lambda: fixture(self.old))
            new = sync.read_snapshot(path)
            self.assertEqual(new['papers'], self.old['papers'])
            self.assertEqual(new['years'], self.old['years'])
            self.assertEqual(new['total'], self.old['total'])

    def test_failure_preserves_every_byte(self):
        with TemporaryDirectory() as root:
            path = Path(root)/'snapshot.js'
            original = sync.SNAPSHOT.read_bytes()
            path.write_bytes(original)
            for change in (
                lambda d: d.update(error='quota'),
                lambda d: d['articles'].pop(),
                lambda d: d['articles'].extend(d['articles']),
                lambda d: d['search_parameters'].clear(),
                lambda d: d['cited_by']['graph'].pop(),
                lambda d: d['cited_by']['graph'].pop(0),
                lambda d: d['cited_by']['table'].pop(),
                lambda d: d['cited_by']['table'][0]['citations'].update(all=0),
            ):
                report = fixture(self.old)
                change(report)
                with self.assertRaises((ValueError, KeyError)):
                    sync.refresh(path, lambda: report)
                self.assertEqual(path.read_bytes(), original)

    def test_zero_and_new_year(self):
        key = next(k for k,v in self.old['papers'].items() if v)
        bad = sync.read_snapshot(sync.SNAPSHOT)
        bad['papers'][key] = 0
        with self.assertRaises(ValueError):
            sync.parse(fixture(bad), self.old, self.day)
        bad['papers'][key] = self.old['papers'][key]
        year = bad['years'][-1][0] + 1
        bad['years'] = bad['years'][1:]+[[year,1]]
        got = sync.parse(fixture(bad), self.old, date(year,1,1))
        self.assertEqual(got['years'], self.old['years']+[[year,1]])

    def test_no_key_in_errors(self):
        with mock.patch.dict('os.environ',SERPAPI_API_KEY='test-value'):
            for code in (401,403,429,500):
                with mock.patch('sync.urlopen',side_effect=HTTPError('test-value',code,'test-value',{},None)):
                    with self.assertRaisesRegex(ValueError,str(code)) as error:
                        sync.fetch()
                    self.assertNotIn('test-value',str(error.exception))
