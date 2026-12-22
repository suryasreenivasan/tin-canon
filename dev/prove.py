"""Prove every level from the command line (needs Python and Chrome or Edge, no Node).
   python dev/prove.py          Exit code 0 means every check passed."""
import html, pathlib, re, subprocess, sys, tempfile
here = pathlib.Path(__file__).resolve().parent
page = sys.argv[1] if len(sys.argv) > 1 else 'prove.html'
browsers = [r'C:\Program Files\Google\Chrome\Application\chrome.exe',
            r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe',
            '/usr/bin/google-chrome', '/usr/bin/chromium',
            '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome']
exe = next((b for b in browsers if pathlib.Path(b).exists()), None)
if not exe:
    sys.exit('No Chrome or Edge found. Open dev/prove.html in any browser instead.')
with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as tmp:
    r = subprocess.run([exe, '--headless', '--disable-gpu', '--no-first-run', f'--user-data-dir={tmp}',
                        '--dump-dom', (here / page).as_uri()], capture_output=True, timeout=900)
dom = r.stdout.decode('utf-8', 'replace')
m = re.search(r'<pre id="out">(.*?)</pre>', dom, re.S)
text = html.unescape(m.group(1)) if m else 'No output from the browser:\n' + dom[:2000]
sys.stdout.reconfigure(encoding='utf-8')
print(text)
sys.exit(0 if 'ALL CHECKS PASSED' in text else 1)
