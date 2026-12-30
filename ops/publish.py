#!/usr/bin/python3
"""SSH forced command for Astra Flight. Run as an unprivileged deploy user."""
import fcntl
import hashlib
import os
from pathlib import Path, PurePosixPath
import re
import shutil
import sys
import tarfile
import tempfile

ROOT = Path('/srv/yifei/site')
LIMIT = 420 * 1024 * 1024
REQUIRED = ('index.html', 'Yifei-Zhang-ZH.pdf', 'Yifei-Zhang-EN.pdf',
            'media/ihr.mp4', 'flight/swift.yfg', 'revision.txt')


def receive(source, dest, checksum):
    digest = hashlib.sha256()
    total = 0
    with tempfile.TemporaryFile(dir=dest) as archive:
        while True:
            chunk = source.read(1024 * 1024)
            if not chunk:
                break
            total += len(chunk)
            if total > LIMIT:
                raise ValueError('Upload too large')
            digest.update(chunk)
            archive.write(chunk)
        if digest.hexdigest() != checksum:
            raise ValueError('Archive checksum mismatch')
        archive.seek(0)
        unpacked = 0
        with tarfile.open(fileobj=archive, mode='r:gz') as bundle:
            for i, entry in enumerate(bundle):
                path = PurePosixPath(entry.name)
                if (i > 5000 or path.is_absolute() or any(p.startswith('.') for p in path.parts)
                        or not (entry.isdir() or entry.isfile()) or entry.size < 0):
                    raise ValueError('Invalid archive entry')
                target = dest / path
                if entry.isdir():
                    target.mkdir(parents=True, exist_ok=True)
                    continue
                unpacked += entry.size
                if unpacked > LIMIT or not path.parts:
                    raise ValueError('Invalid release size')
                target.parent.mkdir(parents=True, exist_ok=True)
                with bundle.extractfile(entry) as src, target.open('xb') as dst:
                    shutil.copyfileobj(src, dst)


def deploy(root, command, source):
    match = re.fullmatch(r'publish ([0-9a-f]{40}) ([0-9a-f]{64})', command)
    if not match:
        raise SystemExit('Expected publish, revision and archive digest')
    revision, digest = match.groups()
    os.umask(0o022)
    releases = root / 'releases'
    releases.mkdir(exist_ok=True)
    with (root / '.lock').open('a') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        with tempfile.TemporaryDirectory(dir=root, prefix='.incoming-') as tmp:
            stage = Path(tmp) / 'site'
            stage.mkdir()
            receive(source, stage, digest)
            if not all((stage / f).is_file() and (stage / f).stat().st_size > 0 for f in REQUIRED):
                raise ValueError('Incomplete site')
            if (stage / 'revision.txt').read_text().strip() != revision:
                raise ValueError('Inconsistent revision')
            target = releases / (revision + '-' + Path(tmp).name[-8:])
            stage.rename(target)
            link = Path(tmp) / 'link'
            link.symlink_to(target.relative_to(root))
            os.replace(link, root / 'current')
        older = sorted((p for p in releases.iterdir() if p != target and p.is_dir()
                        and not p.is_symlink() and re.fullmatch('[0-9a-f]{40}-[a-z0-9_]{8}', p.name)),
                       key=lambda p: p.stat().st_mtime, reverse=True)
        for previous in older[2:]:
            shutil.rmtree(previous)
    print('Published', revision)


if __name__ == '__main__':
    deploy(ROOT, os.environ.get('SSH_ORIGINAL_COMMAND', ''), sys.stdin.buffer)
