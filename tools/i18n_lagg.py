# Lägger in nya texter i alla spel/js/i18n/<kod>.js. Anrop: python tools/i18n_lagg.py nya.json
# nya.json = {"English text": {"da": "...", "de": "...", ...}, ...}. Befintliga nycklar skrivs över.
import json, sys, os, re
nya = json.load(open(sys.argv[1], encoding='utf-8'))
mapp = os.path.join(os.path.dirname(__file__), '..', 'spel', 'js', 'i18n')
for f in sorted(os.listdir(mapp)):
    kod = f[:-3]; p = os.path.join(mapp, f)
    b = open(p, 'rb').read().decode('utf-8'); crlf = '\r\n' in b; b = b.replace('\r\n', '\n')
    for en, ov in nya.items():
        if kod not in ov: print('SAKNAS', kod, en); continue
        rad = '  ' + json.dumps(en, ensure_ascii=False) + ': ' + json.dumps(ov[kod], ensure_ascii=False) + ','
        nyck = re.compile(r'^  ' + re.escape(json.dumps(en, ensure_ascii=False)) + r': .*$', re.M)
        if nyck.search(b): b = nyck.sub(lambda m: rad, b)
        else: b = b.replace('export default {\n', 'export default {\n' + rad + '\n', 1)
    if crlf: b = b.replace('\n', '\r\n')
    open(p, 'wb').write(b.encode('utf-8'))
print('ok', len(nya), 'texter')
