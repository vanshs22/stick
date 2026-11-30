# Kaggle kernel: render a Remotion kit video (animated-shorts-kit engine) on a T4 through ANGLE gl-egl. Verified GPU path from kernel_template.py.
import glob, json, os, re, shutil, subprocess, sys, tarfile, time
from pathlib import Path
CFG = json.loads('''__CFG__''')
WORK = Path('/kaggle/working'); KIT = WORK / 'kit'; T0 = time.time()
def sh(cmd, **kw):
    print(f'[{time.time()-T0:6.0f}s] $', (cmd if isinstance(cmd, str) else ' '.join(cmd))[:220], flush=True)
    return subprocess.run(cmd, shell=isinstance(cmd, str), text=True, **kw)
src = next(iter(list(Path('/kaggle/input').rglob('*.payload')) or list(Path('/kaggle/input').rglob('*.tar.gz'))), None)
KIT.mkdir(exist_ok=True)
with tarfile.open(src) as t: t.extractall(KIT)
os.chdir(KIT)
sh('npm ci --no-audit --no-fund 2>&1 | tail -2')
# GPU WebGL: the container mounts the NVIDIA EGL libraries; the helper libraries come from NVIDIA's package of the same driver version
smi = sh('nvidia-smi --query-gpu=driver_version,name --format=csv,noheader', capture_output=True).stdout or ''
ver = (re.search(r'(\d{3}\.\d+(?:\.\d+)?)', smi) or [None, None])[1]; env = dict(os.environ); gl = 'swangle'
if ver:
    NV = WORK / 'nv'; NVGL = Path('/usr/local/nvgl'); NV.mkdir(exist_ok=True); NVGL.mkdir(exist_ok=True)
    sh(f'cd {NV} && timeout 300 curl -fsSL -o d.run https://download.nvidia.com/XFree86/Linux-x86_64/{ver}/NVIDIA-Linux-x86_64-{ver}.run && sh d.run --extract-only --target ex >/dev/null 2>&1')
    for lib in ('libEGL_nvidia', 'libGLX_nvidia', 'libnvidia-glcore', 'libnvidia-eglcore', 'libnvidia-glsi', 'libnvidia-tls', 'libnvidia-rtcore', 'libnvidia-glvkspirv'):
        f = NV / 'ex' / f'{lib}.so.{ver}'
        if f.exists(): shutil.copy2(f, NVGL / f.name)
    (NVGL / '10_nvidia.json').write_text(json.dumps({'file_format_version': '1.0.0', 'ICD': {'library_path': f'/usr/local/nvgl/libEGL_nvidia.so.{ver}'}}))
    env.update({'__EGL_VENDOR_LIBRARY_FILENAMES': '/usr/local/nvgl/10_nvidia.json', 'LD_LIBRARY_PATH': '/usr/local/nvidia/lib64:/usr/local/nvgl:' + env.get('LD_LIBRARY_PATH', '')}); gl = 'angle-egl'
sh('cd /tmp && npm i playwright-core@1.49.1 --no-audit --no-fund >/dev/null 2>&1; timeout 420 npx playwright-core install chromium --with-deps 2>&1 | tail -1')
exe = (glob.glob('/root/.cache/ms-playwright/chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell') or [''])[0]
print('GL:', gl, '| gpu:', smi.strip().replace('\n', ' ; '), '| chrome:', exe, flush=True)
out = WORK / 'out'; out.mkdir(exist_ok=True)
env.update({'VIDEO': CFG['video'], 'REMOTION_LOOK': CFG['look']})
cmd = ['npx', 'remotion', 'render', 'src/index.ts', CFG.get('comp', 'Video'), str(out / 'video.mp4'), f'--gl={gl}', f'--browser-executable={exe}', f"--concurrency={CFG['concurrency']}", '--codec=h264', '--crf=16', f"--scale={CFG['scale']}", '--timeout=240000']
if CFG.get('frames'): cmd.append(f"--frames={CFG['frames']}")
t1 = time.time(); r = subprocess.run(cmd, env=env, text=True, stdout=open(WORK / 'render.log', 'w'), stderr=subprocess.STDOUT)
print('render exit', r.returncode, '| render seconds', round(time.time() - t1), flush=True)
print('---- render log (tail) ----'); print((WORK / 'render.log').read_text()[-3500:], flush=True)
for d in (KIT, WORK / 'nv', Path.home() / '.cache'): shutil.rmtree(d, ignore_errors=True)
print('DONE', [p.name for p in out.iterdir()])
