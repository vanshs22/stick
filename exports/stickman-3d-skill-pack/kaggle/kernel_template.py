# Kaggle kernel script (generated copy lives in <out>/kernel/kernel.py). Runs a reel-studio project on Kaggle's free GPUs.
# UNVERIFIED on Kaggle itself: the first run is a probe. Read its output before trusting the GPU path.
import json, os, shutil, subprocess, sys, tarfile
from pathlib import Path

CFG = json.loads('''__CONFIG__''')
IN = Path('/kaggle/input') / CFG['dataset_slug']; WORK = Path('/kaggle/working'); RS = WORK / 'rs'

import time as _t
T0 = _t.time()
def sh(cmd, **kw):
    print(f'[{_t.time()-T0:6.0f}s] $', (cmd if isinstance(cmd, str) else ' '.join(cmd))[:200], flush=True)
    return subprocess.run(cmd, shell=isinstance(cmd, str), text=True, **kw)

# 1. unpack toolkit + project (node_modules is bundled when the dataset was built with --with-node-modules, so no internet is needed)
if not RS.exists():
    tars = list(Path('/kaggle/input').rglob('*.payload')) or list(Path('/kaggle/input').rglob('*.tar.gz'))   # Kaggle usually unpacks the archive itself: then the mounted dataset already holds the rs/ folder
    if tars:
        with tarfile.open(tars[0]) as t: t.extractall(WORK)
    else:
        src = next(p for p in Path('/kaggle/input').rglob('rs') if p.is_dir() and (p / 'tools').exists()); shutil.copytree(src, RS, symlinks=True)
os.chdir(RS)
env = dict(os.environ, NODE_USE_ENV_PROXY='1')

# 2. node
if shutil.which('node') is None:
    sh('curl -fsSL https://nodejs.org/dist/v22.12.0/node-v22.12.0-linux-x64.tar.xz | tar -xJ -C /opt && ln -sf /opt/node-v22.12.0-linux-x64/bin/* /usr/local/bin/')
if not (RS / 'remotion-template/node_modules').exists():
    sh('cd remotion-template && npm ci --no-audit --no-fund')

# 3. GPU WebGL (verified on a T4 kernel): Chrome reaches the T4 through ANGLE gl-egl once the NVIDIA EGL vendor file and helper libraries are on the path
import re
smi = sh('nvidia-smi --query-gpu=driver_version,name --format=csv,noheader', capture_output=True).stdout or ''
ver = (re.search(r'(\d{3}\.\d+(?:\.\d+)?)', smi) or [None, None])[1]; gpus = [l for l in smi.strip().splitlines() if l]
gl = 'swangle'; gpu_ok = False
NV = WORK / 'nv'; NVGL = Path('/usr/local/nvgl')
if ver:
    NV.mkdir(exist_ok=True)
    sh(f'cd {NV} && timeout 300 curl -fsSL -o d.run https://download.nvidia.com/XFree86/Linux-x86_64/{ver}/NVIDIA-Linux-x86_64-{ver}.run && sh d.run --extract-only --target ex >/dev/null 2>&1')
    NVGL.mkdir(exist_ok=True)
    for lib in ('libEGL_nvidia', 'libGLX_nvidia', 'libnvidia-glcore', 'libnvidia-eglcore', 'libnvidia-glsi', 'libnvidia-tls', 'libnvidia-rtcore', 'libnvidia-glvkspirv'):
        f = NV / 'ex' / f'{lib}.so.{ver}'
        if f.exists(): shutil.copy2(f, NVGL / f.name)
    (NVGL / '10_nvidia.json').write_text(json.dumps({'file_format_version': '1.0.0', 'ICD': {'library_path': f'/usr/local/nvgl/libEGL_nvidia.so.{ver}'}}))
    sh('cd /tmp && npm i playwright-core@1.49.1 --no-audit --no-fund >/dev/null 2>&1; timeout 420 npx playwright-core install chromium --with-deps 2>&1 | tail -1')   # Chrome and the system libraries it needs (the same build the T4 probe verified)
    env.update({'__EGL_VENDOR_LIBRARY_FILENAMES': '/usr/local/nvgl/10_nvidia.json', 'LD_LIBRARY_PATH': '/usr/local/nvidia/lib64:/usr/local/nvgl:' + env.get('LD_LIBRARY_PATH', '')})
    gl = 'angle-egl'; gpu_ok = True
probe = {'gpu': gpus, 'recommended_gl': gl, 'gpu_rendering': gpu_ok, 'driver': ver}
(Path.home() / '.reel-studio').mkdir(exist_ok=True); (Path.home() / '.reel-studio/gpu-probe.json').write_text(json.dumps(probe))
print('RECOMMENDED GL:', gl, '| GPU rendering:', gpu_ok, '|', gpus, flush=True)
if CFG['probe_only']: sys.exit(0)

# 4. render: one process per GPU, each its balanced share of the shots, then assemble
n = 1   # one process (Remotion runs several tabs); two shards on two T4s is a later tuning step
import time; shutil.rmtree(RS / 'project/renders', ignore_errors=True)   # nothing stale: every frame in the output is rendered here
BUDGET = int(CFG.get('budget', 1200)); LOG = WORK / 'build.log'; T_R = time.time(); procs = []
for i in range(n):
    e = dict(env, REMOTION_GL=gl, REMOTION_CONCURRENCY=str(CFG.get('concurrency', 3)), REEL_ACCUM=str(CFG.get('accum', 1)))
    procs.append(subprocess.Popen(['node', 'tools/build_video.mjs', 'project', '--tier', CFG['tier'], '--skip-readiness', *(['--shots', CFG['shots']] if CFG.get('shots') else []), *(['--scale', CFG['scale']] if CFG.get('scale') else []), '--shard', f'{i+1}/{n}', '--no-assemble'], env=e, stdout=open(LOG, 'w'), stderr=subprocess.STDOUT))
codes = []
for p_ in procs:
    try: codes.append(p_.wait(timeout=max(30, BUDGET - (time.time() - T_R))))
    except subprocess.TimeoutExpired: p_.kill(); codes.append(-9); print(f'RENDER BUDGET {BUDGET}s REACHED: stopped so the log is kept', flush=True)
print('---- build log (tail) ----', flush=True); print(LOG.read_text()[-4500:], flush=True)
if any(codes): sh('cd remotion-template && ls node_modules/.bin | grep -c remotion; cd .. && timeout 240 node tools/render_segments.mjs project --scale 0.5 --fps-div 2 --shots S02 2>&1 | tail -c 3500')   # the build wrapper keeps only the tail of an error: show the cause
print('shard exit codes', codes, '| render seconds', round(time.time() - T_R), flush=True)
if not any(codes): sh(['node', 'tools/assemble.mjs', 'project', CFG['name']])
# 5. results into /kaggle/working (kept as kernel output)
out = WORK / 'out'; out.mkdir(exist_ok=True)
for f in (RS / 'project/renders').glob('*.mp4'): shutil.copy(f, out / f.name)
for f in (RS / 'project/renders/segments').glob('*.mp4'): shutil.copy(f, out / ('seg-' + f.name))   # single shots (calibration runs have no full video)
shutil.copy(Path.home() / '.reel-studio/gpu-probe.json', out / 'gpu-probe.json')
print('DONE', [p.name for p in out.iterdir()])
# 6. free the working disk: only out/ (the mp4 and the probe) stays as the kernel output; the toolkit copy, node_modules and caches are removed so nothing heavy is kept or downloaded
for d in (RS, WORK / 'nv', WORK / 'pw', Path.home() / '.cache'): shutil.rmtree(d, ignore_errors=True)
