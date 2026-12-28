import importlib.util
import json
import shutil
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location('portal', ROOT / 'tools/build_portal.py')
portal = importlib.util.module_from_spec(spec)
spec.loader.exec_module(portal)


class PortalTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name)
        for folder in ('data', 'public'):
            shutil.copytree(ROOT / folder, self.root / folder)

    def write(self, name, value):
        (self.root / 'data' / name).write_text(json.dumps(value))

    def test_no_fake_demo_or_task_list(self):
        self.write('releases.json', [])
        tasks = json.loads((self.root / 'data/tasks.json').read_text())
        tasks[0]['title'] = 'Tarefa reservada à fila do repositório'
        self.write('tasks.json', tasks)
        page = portal.build(self.root)
        self.assertIn('Demo aguardando importação', page)
        self.assertNotIn('href="demos/', page)
        self.assertNotIn(tasks[0]['title'], page)
        self.assertNotIn('{{', page)

    def test_only_latest_demo_and_matching_zip_are_linked(self):
        releases = json.loads((self.root / 'data/releases.json').read_text())
        entry = 'demos/v900/index.html'
        target = self.root / 'public' / entry
        target.parent.mkdir(parents=True)
        target.write_text('<title>Fixture</title>')
        zip_url = portal.ARCHIVE_BASE + 'v900.zip'
        releases.append(dict(version='v900', entry=entry, commit='test-origin', checks='fixture', summary='Teste', archive_url=zip_url))
        self.write('releases.json', releases)
        page = portal.build(self.root)
        self.assertEqual(page.count('<a '), 2)
        self.assertIn(f'href="{entry}?v=test-origin"', page)
        self.assertIn(f'href="{zip_url}"', page)
        self.assertNotIn(releases[-2]['entry'], page)
        asset_url = portal.RELEASE_BASE + 'v900/fortune-fell-v900.zip'
        releases[-1]['archive_url'] = asset_url
        self.write('releases.json', releases)
        self.assertIn(f'href="{asset_url}"', portal.build(self.root))
        releases[-1]['archive_url'] = portal.RELEASE_BASE + 'v900/fortune-fell-v899.zip'
        self.write('releases.json', releases)
        with self.assertRaises(AssertionError):
            portal.validate(self.root)
        releases[-1]['archive_url'] = portal.ARCHIVE_BASE + 'v899.zip'
        self.write('releases.json', releases)
        with self.assertRaises(AssertionError):
            portal.validate(self.root)

    def test_root_opens_testers_game_and_dev_opens_author_game(self):
        portal.build(self.root)
        entry = json.loads((self.root / 'data/releases.json').read_text())[-1]['entry']
        root_page = (self.root / 'site/index.html').read_text()
        self.assertIn("location.replace('jogar/')", root_page)
        testers = (self.root / 'site/jogar/index.html').read_text()
        self.assertIn('window.FF_JOGAR=true', testers)
        self.assertNotIn(portal.SAVE, testers)
        self.assertTrue((self.root / 'site/jogar/comentarios.js').is_file())
        self.assertIn('../' + entry, (self.root / 'site/dev/index.html').read_text())
        self.assertIn(portal.SAVE, (self.root / 'site' / entry).read_text())
        self.assertIn('.zip', (self.root / 'site/dev/index.html').read_text())
        self.assertNotIn('.zip', root_page.split('<div hidden>')[0])
        self.assertFalse((self.root / 'site/portal').exists())

    def test_task_reservation_and_done_evidence(self):
        tasks = json.loads((self.root / 'data/tasks.json').read_text())
        for t in tasks[:2]:
            t.update(status='doing', owner='codex-a', branch=f'codex-a/{t["id"].lower()}-teste')
        self.write('tasks.json', tasks)
        with self.assertRaises(AssertionError):
            portal.validate(self.root)
        tasks[1]['status'] = 'done'
        self.write('tasks.json', tasks)
        with self.assertRaises(AssertionError):
            portal.validate(self.root)

    def test_release_requires_file_and_safe_relative_path(self):
        release = dict(version='v46', entry='demos/v46/index.html', commit='test-origin', checks='fixture only', summary='Teste')
        self.write('releases.json', [release])
        with self.assertRaises(AssertionError):
            portal.validate(self.root)
        target = self.root / 'public/demos/v46/index.html'
        target.parent.mkdir(parents=True)
        target.write_text('<title>Fixture</title>')
        self.assertIn('Jogar v46', portal.build(self.root))
        release['entry'] = '../outside.html'
        self.write('releases.json', [release])
        with self.assertRaises(AssertionError):
            portal.validate(self.root)

    def test_archived_demo_keeps_download_at_its_original_address(self):
        for number in (900, 901):
            folder = self.root / 'public/demos' / f'v{number}'
            folder.mkdir(parents=True)
            (folder / 'index.html').write_text('Playable')
            (folder / 'sample.js').write_text('const example = true;')
        old = {'version': 'v900', 'entry': 'demos/v900/index.html', 'commit': 'old', 'checks': 'fixture',
               'archive_url': portal.ARCHIVE_BASE + 'v900.zip'}
        recent = {'version': 'v901', 'entry': 'demos/v901/index.html', 'commit': 'recent', 'checks': 'fixture'}
        self.write('releases.json', [old, recent])
        portal.build(self.root)
        old['archive_only'] = True
        self.write('releases.json', [old, recent])
        self.assertIn('Jogar v901', portal.build(self.root))
        previous = self.root / 'site/demos/v900'
        self.assertIn(old['archive_url'], (previous / 'index.html').read_text())
        self.assertFalse((previous / 'sample.js').exists())
        self.assertTrue((self.root / 'public/demos/v900/sample.js').is_file())

    def test_duplicate_ids_rejected(self):
        tasks = json.loads((self.root / 'data/tasks.json').read_text())
        tasks.append(tasks[0])
        self.write('tasks.json', tasks)
        with self.assertRaises(AssertionError):
            portal.validate(self.root)


if __name__ == '__main__':
    unittest.main()
