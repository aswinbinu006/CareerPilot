# Backend environment setup on Windows

Task 0.2A uses 64-bit CPython 3.14.6 and the existing 89 pins in
`backend/requirements-lock.txt`. Run PowerShell from the repository root.
The WindowsApps shortcut failed in this shell, so the setup uses explicit paths.
The existing environment is ready to inspect without activation.

## Use the existing environment

```powershell
$python = '.\backend\.venv\Scripts\python.exe'
& $python -I -c "import sys; print(sys.executable, sys.version, sys.prefix != sys.base_prefix)"
& $python -I -m pip check
```

The last printed Python value should be True. The environment excludes
system site packages. The existing backend Git ignore rule excludes `.venv/`.
Select the same interpreter in your editor. Keep the environment local.

## Recreate in a fresh checkout

Only use these commands when the destination does not exist. Installation
needs package downloads unless the required artifacts are cached.

```powershell
$base = "$env:LOCALAPPDATA\Python\pythoncore-3.14-64\python.exe"
if (Test-Path backend/.venv) { throw 'Use a fresh checkout' }
& $base -I -m venv backend/.venv
if ($LASTEXITCODE) { throw 'Environment creation failed' }
$python = '.\backend\.venv\Scripts\python.exe'
$wheel = & $python -I -m pip cache list tavily --format=abspath |
    Where-Object { $_ -like '*tavily-1.1.0-py3-none-any.whl' } |
    Select-Object -First 1
if (!$wheel) { throw 'Obtain a trusted Tavily 1.1.0 wheel before continuing' }
$wheelDir = Split-Path -Parent $wheel
& $python -I -m pip --isolated --disable-pip-version-check --require-virtualenv install --only-binary=:all: --find-links="$wheelDir" --no-deps -r backend/requirements-lock.txt
if ($LASTEXITCODE) { throw 'Locked install failed' }
& $python -I -m pip --isolated --disable-pip-version-check --require-virtualenv install --no-deps --only-binary=:all: --force-reinstall tavily-python==0.8.4
if ($LASTEXITCODE) { throw 'Client selection failed' }
& $python -I -B -c "from tavily import TavilyClient; print(TavilyClient.__module__)"
& $python -I -m pip check
```

The package index offered no compatible binary for `tavily==1.1.0` during
setup. This machine had that exact wheel in pip's cache. A clean machine
may need a separately verified wheel. The lock contains versions without
artifact hashes. The install limits package selection to explicit entries.
`pip check` checks dependency metadata, so also compare each installed version
to the lock. The Windows-specific pywin32 pin limits portability.

## Scope

A virtual environment isolates packages only. It does not block database
access, dotenv loading or network calls. Do not collect or execute the legacy
tests against application resources. Test resource isolation is Task 0.2B.
Pytest and its plugins are outside this lock. No application startup or
test execution is part of this setup.

## Observed result and remaining conflict

Task 0.2A verified all 89 exact versions and found only pip outside the lock.
The interpreter was isolated and pip check reported no broken requirements.

Both tavily 1.1.0 and tavily-python 0.8.4 claim `tavily/__init__.py`.
The first installation exposed `tavily.client`. Reinstalling the same pinned
tavily-python last selected `tavily.tavily`, verified by import. This gives
precedence to the direct dependency in backend/requirements.txt. The shared
file cannot satisfy both original wheel contents simultaneously. A later
install or uninstall can change the active client even when pip check passes.
Review removal of the redundant distribution in a separately approved lockfile
change. No live search was performed.
