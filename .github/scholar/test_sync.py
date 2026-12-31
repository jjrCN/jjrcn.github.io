"""Offline fixtures only. Never write the published file."""
from datetime import date
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest import TestCase

import sync


def fixture(old):
    return dict(profile=sync.PROFILE, metrics=[str(old[k]) for k in ('total','h','i10')],
                years=[str(y) for y,n in old['years']],
                counts=[str(n) for y,n in old['years']],
                papers=[[sync.PROFILE+':'+key, str(n) if n else '']
                        for key,n in reversed(list(old['papers'].items()))])


class SyncTests(TestCase):
    def setUp(self):
        self.old = sync.read_snapshot(sync.SNAPSHOT)
        self.day = date.fromisoformat(self.old['asOf'])

    def test_reordered_and_extra(self):
        report = fixture(self.old)
        report['papers'].append([sync.PROFILE+':extra','1'])
        self.assertEqual(sync.parse(report, self.old, self.day), self.old)

    def test_update(self):
        with TemporaryDirectory() as root:
            path = Path(root)/'snapshot.js'
            path.write_bytes(sync.SNAPSHOT.read_bytes())
            key = next(iter(self.old['papers']))
            self.old['papers'][key] += 1
            self.old['total'] += 1
            self.old['years'][-1][1] += 1
            sync.refresh(fixture(self.old), path, self.day)
            self.assertEqual(sync.read_snapshot(path), self.old)

    def test_failure_preserves_every_byte(self):
        with TemporaryDirectory() as root:
            path = Path(root)/'snapshot.js'
            original = sync.SNAPSHOT.read_bytes()
            path.write_bytes(original)
            for change in (
                lambda d: d.update(error='blocked'),
                lambda d: d.update(profile='wrong'),
                lambda d: d['papers'].pop(),
                lambda d: d['papers'].extend(d['papers']),
                lambda d: d['papers'][0].__setitem__(1,None),
                lambda d: d['counts'].pop(),
                lambda d: (d['years'].pop(), d['counts'].pop()),
                lambda d: d['years'].__setitem__(1,d['years'][0]),
                lambda d: d['metrics'].pop(),
                lambda d: d['metrics'].__setitem__(0,'0'),
                lambda d: d.clear(),
            ):
                report = fixture(self.old)
                change(report)
                with self.assertRaises((ValueError, KeyError)):
                    sync.refresh(report, path, self.day)
                self.assertEqual(path.read_bytes(), original)

    def test_zero_and_new_year(self):
        key = next(k for k,v in self.old['papers'].items() if v)
        bad = sync.read_snapshot(sync.SNAPSHOT)
        bad['papers'][key] = 0
        with self.assertRaises(ValueError):
            sync.parse(fixture(bad), self.old, self.day)
        bad['papers'][key] = self.old['papers'][key]
        year = bad['years'][-1][0] + 1
        bad['years'] = bad['years'][-7:]+[[year,1]]
        got = sync.parse(fixture(bad), self.old, date(year,1,1))
        self.assertEqual(got['years'], self.old['years']+[[year,1]])
        again = sync.parse(fixture(bad), got, date(year,1,2))
        self.assertEqual(again['years'], got['years'])
