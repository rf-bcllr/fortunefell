"""Build the public portal from versioned records, using only Python's stdlib."""
import html
import json
import posixpath
import re
import shutil
import subprocess
from pathlib import Path, PurePosixPath

ROOT = Path(__file__).resolve().parents[1]
STATES = {'blocked', 'todo', 'doing', 'review', 'done'}
ARCHIVE_BASE = 'https://github.com/rf-bcllr/fortunefell/archive/refs/tags/'
RELEASE_BASE = 'https://github.com/rf-bcllr/fortunefell/releases/download/'


def esc(value):
    return html.escape(str(value), quote=True)


def validate(root):
    tasks = json.loads((root / 'data/tasks.json').read_text())
    releases = json.loads((root / 'data/releases.json').read_text())
    ids = set()
    active = set()
    for task in tasks:
        ident = task['id']
        assert re.fullmatch(r'FF-\d{3,}', ident) and ident not in ids, 'ID de tarefa inválido/duplicado'
        ids.add(ident)
        assert task['status'] in STATES and task['priority'] in ('P0', 'P1', 'P2', 'P3')
        assert task['owner'] in (None, 'codex-a', 'codex-b')
        assert isinstance(task['title'], str) and task['title'].strip()
        if task['status'] in ('doing', 'review'):
            assert task['owner'] and task['branch'], 'Trabalho ativo exige responsável e branch'
            assert task['branch'].startswith(f"{task['owner']}/{ident.lower()}-"), 'Branch deve identificar conta e tarefa'
            assert task['owner'] not in active, 'Uma tarefa ativa por conta'
            active.add(task['owner'])
        if task['status'] == 'done':
            assert task['evidence'], 'Conclusão exige evidência'
    versions = set()
    for release in releases:
        assert re.fullmatch(r'v[\w.-]+', release['version']) and release['version'] not in versions
        versions.add(release['version'])
        entry = PurePosixPath(release['entry'])
        assert not entry.is_absolute() and '..' not in entry.parts and '\\' not in str(entry)
        assert entry.parts[:2] == ('demos', release['version']) and entry.suffix == '.html'
        target = root / 'public' / str(entry)
        assert target.is_file() and not target.is_symlink(), 'HTML da demo ausente'
        if 'archive' in release:
            archive = release['archive']
            assert re.fullmatch(r'[a-zA-Z0-9][a-zA-Z0-9._-]*\.zip', archive), 'Nome do ZIP inválido'
            pack = target.with_name(archive)
            assert pack.is_file() and not pack.is_symlink(), 'ZIP da demo ausente'
        if 'archive_url' in release:
            version = release['version']
            matching_archives = (
                f'{ARCHIVE_BASE}{version}.zip',
                f'{RELEASE_BASE}{version}/fortune-fell-{version}.zip',
            )
            assert release['archive_url'] in matching_archives, 'O ZIP deve pertencer à versão da demo'
        if release.get('archive_only'):
            assert release is not releases[-1] and 'archive_url' in release, 'Só versões antigas com ZIP podem ser arquivadas'
        assert release['commit'] and release['checks'], 'Versão exige commit de origem e verificações'
    for path in (root / 'public').rglob('*'):
        assert not path.is_symlink(), 'Links simbólicos não são permitidos no conteúdo público'
        assert not path.name.startswith('.'), 'Arquivo oculto na área pública'
    return tasks, releases


def demo_actions(releases):
    if not releases:
        return '<p>Demo aguardando importação</p>'
    latest = releases[-1]
    version = esc(latest['version'])
    revision = esc(latest['commit'])
    play = f'<a class="button button-primary" href="{esc(latest["entry"])}?v={revision}">Jogar {version}</a>'
    download = latest.get('archive_url')
    if not download and (archive := latest.get('archive')):
        url = PurePosixPath(latest['entry']).with_name(archive)
        download = f'{url}?v={latest["commit"]}'
    if download:
        play += f' <a class="button" href="{esc(download)}">Baixar ZIP da {version}</a>'
    return play


def build(root=ROOT, output=None, commit='local'):
    output = output or root / 'site'
    _, releases = validate(root)
    template = (root / 'public/index.html').read_text()
    page = template.replace('{{COMMIT}}', esc(commit)).replace('{{DEMO}}', demo_actions(releases))
    output.mkdir(parents=True, exist_ok=True)
    archived = {release['version']: release for release in releases if release.get('archive_only')}

    def skip_archived(path, names):
        return archived.keys() & set(names) if Path(path) == root / 'public' / 'demos' else ()

    shutil.copytree(root / 'public', output, dirs_exist_ok=True, ignore=skip_archived)
    for version, release in archived.items():
        folder = output / 'demos' / version
        if folder.is_dir():
            shutil.rmtree(folder)
        entry = output / release['entry']
        entry.parent.mkdir(parents=True)
        portal = posixpath.relpath('index.html', posixpath.dirname(release['entry']))
        entry.write_text(f'''<!doctype html>
<html lang="pt-BR">
<meta charset="utf-8">
<title>Fortune Fell {esc(version)}</title>
<h1>Fortune Fell {esc(version)}</h1>
<p><a href="{esc(release['archive_url'])}">Baixar o ZIP da {esc(version)}</a></p>
<p><a href="{esc(portal)}">Abrir a página da demo atual</a></p>
</html>
''')
    (output / 'index.html').write_text(page)
    (output / 'build.json').write_text(json.dumps({'portal_commit': commit, 'demo_versions': [r['version'] for r in releases]}, indent=2))
    return page


if __name__ == '__main__':
    result = subprocess.run(['git', 'rev-parse', 'HEAD'], cwd=ROOT, text=True, capture_output=True)
    page = build(commit=result.stdout.strip() if result.returncode == 0 else 'local-sem-commit')
    print('Portal validado e gerado em site/.')
