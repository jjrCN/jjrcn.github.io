"""Offline parser tests. Only temporary copies of the snapshot are ever modified."""
from datetime import date
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest import TestCase
from urllib.error import HTTPError

import sync


def fixture(old):
    metrics = ''.join(f'<tr><td></td><td class="gsc_rsb_std">{old[k]}</td><td>0</td></tr>'
                      for k in ('total', 'h', 'i10'))
    years = ''.join(f'<span class="gsc_g_t">{y}</span><span class="gsc_g_al">{v}</span>'
                    for y,v in old['years'])
    rows = ''.join(f'<tr class="gsc_a_tr"><td><a class="gsc_a_at" href="/citations?hl=en&amp;citation_for_view={sync.PROFILE}%3A{key}">Paper</a></td>'
                   f'<td><a class="gsc_a_ac">{n or ""}</a></td></tr>'
                   for key,n in reversed(list(old['papers'].items())))
    return f'<table id="gsc_rsb_st"><tbody>{metrics}</tbody></table>{years}<table>{rows}</table>'


class SyncTests(TestCase):
    def setUp(self):
        self.old = sync.read_snapshot(sync.SNAPSHOT)
        self.html = fixture(self.old)
        self.day = date.fromisoformat(self.old['asOf'])

    def test_reordered_and_empty(self):
        self.assertEqual(sync.parse(self.html, self.old, self.day), self.old)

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
        def blocked():
            raise HTTPError(sync.URL, 403, 'Blocked', {}, None)
        with TemporaryDirectory() as root:
            path = Path(root)/'snapshot.js'
            original = sync.SNAPSHOT.read_bytes()
            path.write_bytes(original)
            with self.assertRaises(HTTPError):
                sync.refresh(path, blocked)
            self.assertEqual(path.read_bytes(), original)
            for invalid in ['<title>Sorry...</title>',self.html.replace('gsc_g_al','bad',1),
                            self.html.replace('gsc_a_tr','bad',1), self.html.replace('gsc_a_ac','bad',1),
                            self.html.replace(sync.PROFILE,'wrong'),self.html+self.html,
                            self.html.replace('gsc_rsb_std','bad'),self.html.replace('gsc_g_t','bad')]:
                with self.subTest(sample=invalid[:25]), self.assertRaises(ValueError):
                    sync.refresh(path, lambda: invalid)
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
