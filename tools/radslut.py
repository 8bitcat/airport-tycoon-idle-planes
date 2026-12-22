# Återställer varje ändrad fils radslut (CRLF/LF) till det filen har i HEAD. Anrop: python tools/radslut.py
import subprocess
for f in subprocess.run(['git', 'diff', '--name-only'], capture_output=True, text=True).stdout.split():
    import os
    if not os.path.exists(f): continue
    try: head = subprocess.run(['git', 'show', 'HEAD:' + f], capture_output=True).stdout
    except Exception: continue
    if not head: continue
    crlf = b'\r\n' in head
    b = open(f, 'rb').read(); n = b.replace(b'\r\n', b'\n')
    if crlf: n = n.replace(b'\n', b'\r\n')
    if n != b: open(f, 'wb').write(n); print('radslut', 'CRLF' if crlf else 'LF', f)
