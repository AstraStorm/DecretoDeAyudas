"""Juega la campaña de Decreto de mañana (5 días) y N días del modo infinito pulsando la interfaz.
Uso: python decreto_play2.py <url> <buena|mala> [dias_infinitos]
- buena: sigue la solución del motor en todo (pregunta, artículos, veredicto) y devuelve los sobres.
- mala: se equivoca a propósito en uno de cada tres expedientes y se queda los sobres."""
import os, sys
from playwright.sync_api import sync_playwright

URL = sys.argv[1]
MODE = sys.argv[2] if len(sys.argv) > 2 else 'buena'
ENDLESS = int(sys.argv[3]) if len(sys.argv) > 3 else 2
OUT = os.path.dirname(os.path.abspath(__file__))
fails = []
def check(c, msg):
    print(('OK   ' if c else 'FAIL ') + msg, flush=True)
    if not c: fails.append(msg)

with sync_playwright() as p:
    b = p.chromium.launch(channel='msedge', headless=True)
    page = b.new_page(viewport={'width': 1440, 'height': 900})
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.add_init_script("window.speechSynthesis && (window.speechSynthesis.speak = () => {})")
    page.goto(URL)
    page.evaluate('localStorage.clear()'); page.reload()
    page.click('[data-act=new]')
    st = lambda: page.evaluate('decreto.state')
    shots = set()
    def shot(name, **kw):
        if name not in shots:
            shots.add(name); page.screenshot(path=f'{OUT}/v2_{name}.png', **kw)

    n_case = 0
    def play_case(day):
        global n_case
        n_case += 1
        page.wait_for_selector('.tray__wait', state='detached', timeout=30000)
        page.wait_for_timeout(1150)  # que aterrice el último papel
        s = st(); appt = s['current']['appointment']
        folded = page.locator('.surface .doc--folded').count()
        unread = page.locator('.surface .doc.unread').count()
        check(folded == unread and folded >= 1, f'{appt}: {folded} papeles llegan doblados y marcados «ABRIR»')
        # abrir todo (el de arriba con clic directo; el resto desde la bandeja)
        page.locator('.surface .doc--folded').last.click()
        for did in page.evaluate("[...document.querySelectorAll('.surface .doc--folded')].map(e => e.dataset.doc)"):
            page.click(f'.tray__doc[data-id="{did}"]')
        if day == 1 and n_case == 1: shot('d1_docs')
        plan = page.evaluate('decreto.plan()')
        wrong = MODE == 'mala' and n_case % 3 == 0
        # sobre
        if page.locator('.resolve .bribe-btn').count():
            shot('bribe')
            page.click('.resolve [data-act=bribe][data-id=kept]' if MODE == 'mala' else '.resolve [data-act=bribe][data-id=returned]')
            check(page.locator('.bribe-btn').count() == 0, f'{appt}: decidido qué hacer con el sobre')
        if plan['question'] and not wrong:
            page.click(f'[data-act=ask][data-id="{plan["question"]}"]')
        verdict = plan['verdict']
        arts = plan['articles']
        if wrong:
            # veredicto contrario con un artículo cualquiera del decreto
            verdict = 'NO' if verdict != 'NO' else 'SI'
            dec = plan['decree']
            first = page.evaluate(f"decreto.state && Object.keys({{}}).length") or 0
            arts = [{'id': None, 'decree': dec, 'page': 2}]
        for a in arts:
            page.click(f'.book__tab[data-id="{a["decree"]}"]')
            page.click(f'.book__dot[data-id="{a["page"]}"]')
            page.wait_for_timeout(60)
            btn = page.locator('.art__btn')
            if btn.count() and 'Adjuntado' not in btn.inner_text():
                btn.click()
        page.click(f'[data-act=verdict][data-id={verdict}]')
        if verdict == 'PROV' and plan.get('missingDoc'):
            page.select_option('select[data-act=missing]', plan['missingDoc'])
        try: page.wait_for_selector('.stamp-stand.ready', timeout=8000)
        except Exception: pass
        probs = page.locator('.problems').inner_text() if page.locator('.problems').count() else ''
        check(page.locator('.stamp-stand.ready').count() == 1, f'{appt}: sello desbloqueado ({probs!r})')
        if not page.locator('.stamp-stand.ready').count():
            return
        page.click('.stamp-stand.ready')
        box = page.locator('.file').bounding_box()
        page.mouse.move(box['x'] + box['width'] * 0.45, box['y'] + box['height'] * 0.18)
        page.locator('.file').click(position={'x': box['width'] * 0.45, 'y': box['height'] * 0.18})
        check(page.locator('.stamp-mark .stamp-svg').count() == 1, f'{appt}: sello estampado')
        rec = st()['records'][-1]
        res = rec['grade']['result']
        print(f'      d{day} {appt} → {rec["verdict"]} [{res}] {rec["grade"]["message"][:90]}')
        if MODE == 'buena':
            check(res == 'ok', f'{appt}: resolución del motor correcta')
        if res == 'error':
            page.wait_for_timeout(1600)
            check(page.locator('.doc .paper.fine').count() == 1, f'{appt}: la impresora suelta el burofax')
            shot('multa')
        if rec['verdict'] == 'SI' and page.locator('.gift--new').count():
            page.wait_for_timeout(1900); shot('regalo')

    def play_day(day):
        page.wait_for_selector('[data-act=open-window]', timeout=15000)
        page.wait_for_timeout(1400)
        shot(f'manana{day}', full_page=True)
        page.click('[data-act=open-window]')
        page.wait_for_timeout(300)
        if page.locator('[data-tut=skip]').count(): page.click('[data-tut=skip]')
        while True:
            page.click('.next-btn')
            page.wait_for_function("() => document.querySelector('.audit-table') || (decreto.state && decreto.state.current && !decreto.state.current.stamped)", timeout=8000)
            if page.locator('.audit-table').count():
                return
            play_case(day)

    total_days = 5 + ENDLESS
    for d in range(1, total_days + 1):
        play_day(d)
        page.wait_for_timeout(3000)
        shot(f'audit{d}')
        s = st()
        recs = [r for r in s['records'] if r['day'] == d]
        print(f'  Día {d}: {len(recs)} expedientes · ' + ', '.join(f'{r["appointment"]}={r["grade"]["result"]}' for r in recs))
        page.click('[data-act=after-audit]')
        page.wait_for_selector('[data-act=sleep]')
        page.wait_for_timeout(2500)
        if d in (1, 5): shot(f'casa{d}', full_page=True)
        led = page.locator('.ledger').inner_text()
        print('      casa:', ' | '.join(l.strip() for l in led.splitlines() if l.strip())[:300])
        page.click('[data-act=sleep]')
        if d == 5:
            page.wait_for_selector('.kpis')
            page.wait_for_timeout(3000)
            shot('final', full_page=True)
            print(page.locator('.cons').inner_text())
            page.click('[data-act=endless]')

    s = st()
    res = [r['grade']['result'] for r in s['records']]
    print('expedientes', len(res), 'ok', res.count('ok'), 'error', res.count('error'), 'missed', res.count('missed'), 'pared', len(s['wall']))
    if MODE == 'buena':
        check(all(r == 'ok' for r in res), 'partida buena: todo correcto')
        check(len(s['wall']) >= 3, f'se cuelgan regalos en la pared ({len(s["wall"])})')
    else:
        check(res.count('error') >= 5, f'partida mala: errores ({res.count("error")})')
    check(s['day'] == total_days + 1, f'llega al día {total_days + 1} (modo infinito)')
    check(not errors, f'sin errores JS {errors[:3]}')
    b.close()
print('RESULTADO:', 'TODO OK' if not fails else f'{len(fails)} fallos')
