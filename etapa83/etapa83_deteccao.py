#!/usr/bin/env python3
# ET83 (complemento deteccao/barricada) zumbi BFS + replanejamento barricada
# dinamica + deteccao limitada. Mapa real Two Houses JSON2018 35x57 tile64.
# Humano140 zumbi143 dt1/60 intactos.
# Deteccao DECLARADA (nao onisciente): detecta se (LOS livre E dist<=768px=12
# tiles) OU dist<=384px=6 tiles (audicao). Fora: patrulha BFS aleatoria; se
# detectou e perdeu, vai a ultima posicao vista.
# Barricada = movel na celula da porta (impassavel), aparece t=1,0s.
# Barricada fechada DEVE impedir: C mede chegar a ENTRADA e NAO atravessar.
# Gates ANTES: A aberta >=90/100 alcanca humano; B 1 porta barricada (outra
# aberta) >=90/100 replaneja e alcanca; C total >=90/100 entrada, 0 cruza;
# D nao-detectado reportar. Falso sucesso = passo em parede/barricada = 0.
# Seeds novas pareadas 107840000+i (A/B mesmo spawn), n=100/cenario.
import json, random, collections, math, os, sys, time
from concurrent.futures import ProcessPoolExecutor
from PIL import Image, ImageDraw
ROOT = os.path.expanduser('~/workspace/projects/braains-io')
d = json.load(open(f'{ROOT}/recuperados/originais_usuario/iogamemaker-20180712-api-game-client-5a7fd59b.json'))['data']
W, H, T = 35, 57, 64
layers = {l['name']: l for l in d['map']['layers']}
blocked = set()
for name in ('walls', 'trees'):
    for i, g in enumerate(layers[name]['data']):
        if g: blocked.add((i % W, i // W))
debris = [{'x': o['x'], 'y': o['y'], 'w': o['width'], 'h': o['height']} for o in layers['debris']['objects']]
free = [(x, y) for y in range(H) for x in range(W) if (x, y) not in blocked]

def bfs(src, extra=frozenset()):
    dist = {src: 0}; prev = {}; q = collections.deque([src])
    while q:
        c = q.popleft()
        for dx, dy in ((1,0),(-1,0),(0,1),(0,-1)):
            n = (c[0]+dx, c[1]+dy)
            if n not in blocked and n not in extra and 0 <= n[0] < W and 0 <= n[1] < H and n not in dist:
                dist[n] = dist[c]+1; prev[n] = c; q.append(n)
    return dist, prev

def path(src, dst, extra=frozenset()):
    if dst in extra: return None
    dist, prev = bfs(src, extra)
    if dst not in dist: return None
    p = [dst]
    while p[-1] != src: p.append(prev[p[-1]])
    return p[::-1]

doors = [c for c in free if ((c[0]-1,c[1]) in blocked and (c[0]+1,c[1]) in blocked)
         or ((c[0],c[1]-1) in blocked and (c[0],c[1]+1) in blocked)]
door_set = set(doors); seen = set(); rooms = []
for c in free:
    if c in seen or c in door_set: continue
    comp = []; q = collections.deque([c]); seen.add(c)
    while q:
        cur = q.popleft(); comp.append(cur)
        for dx, dy in ((1,0),(-1,0),(0,1),(0,-1)):
            n = (cur[0]+dx, cur[1]+dy)
            if n not in blocked and n not in door_set and n not in seen and 0 <= n[0] < W and 0 <= n[1] < H:
                seen.add(n); q.append(n)
    if len(comp) >= 4: rooms.append(comp)
rooms.sort(key=len, reverse=True)
room_info = []
for comp in rooms[1:]:
    if len(comp) > 160: continue
    cs = set(comp)
    # porta real: adjacente ao quarto E com saida livre fora do quarto
    # (exclui nicho/janela (27,39) sem saida, que inflava quarto 1-porta)
    adj = [dr for dr in doors
           if any((dr[0]+dx, dr[1]+dy) in cs for dx, dy in ((1,0),(-1,0),(0,1),(0,-1)))
           and any((dr[0]+dx, dr[1]+dy) not in blocked and (dr[0]+dx, dr[1]+dy) not in cs
                   for dx, dy in ((1,0),(-1,0),(0,1),(0,-1)))]
    room_info.append({'cells': comp, 'set': cs, 'doors': adj})
multi = [r for r in room_info if len(r['doors']) >= 2]
single = [r for r in room_info if len(r['doors']) == 1]

def los(a, b):
    steps = max(2, int(math.hypot(b[0]-a[0], b[1]-a[1]) // 16))
    for i in range(1, steps):
        x = a[0] + (b[0]-a[0]) * i / steps; y = a[1] + (b[1]-a[1]) * i / steps
        if (int(x//T), int(y//T)) in blocked: return False
    return True

def detected(zp, hp):
    dist = math.hypot(hp[0]-zp[0], hp[1]-zp[1])
    return dist <= 384 or (dist <= 768 and los(zp, hp))

def move(pos, dx, dy, speed, extra):
    L = math.hypot(dx, dy)
    if L < 1e-9: return pos
    nx, ny = pos[0] + dx/L*speed/60, pos[1] + dy/L*speed/60
    cur_extra = (int(pos[0]//T), int(pos[1]//T)) in extra  # escapar se ja dentro
    if (int(nx//T), int(ny//T)) not in blocked and (cur_extra or (int(nx//T), int(ny//T)) not in extra): return [nx, ny]
    if (int(nx//T), int(pos[1]//T)) not in blocked and (cur_extra or (int(nx//T), int(pos[1]//T)) not in extra): return [nx, pos[1]]
    if (int(pos[0]//T), int(ny//T)) not in blocked and (cur_extra or (int(pos[0]//T), int(ny//T)) not in extra): return [pos[0], ny]
    return pos

def spawn(rng, pool, mode):
    for _ in range(300):
        room = rng.choice(pool); human = rng.choice(room['cells'])
        dist, _ = bfs(human)
        if mode == 'D':
            cand = [c for c, v in dist.items() if v >= 25 and math.hypot(c[0]-human[0], c[1]-human[1]) * T > 768
                    and c not in door_set]
        else:
            cand = [c for c, v in dist.items() if 10 <= v <= 16 and math.hypot(c[0]-human[0], c[1]-human[1]) * T <= 384
                    and c not in door_set and c not in room['set']]
        if cand:
            return room, human, rng.choice(cand)
    return None

def episode(args):
    scen, seed = args
    rng = random.Random(seed)
    pool = single if scen == 'C' else multi
    sp = spawn(rng, pool, scen)
    if sp is None:
        return {'scen': scen, 'seed': seed, 'spawn_fail': True}
    room, human, zombie = sp
    hp = [human[0]*T+32, human[1]*T+32]; zp = [zombie[0]*T+32, zombie[1]*T+32]
    extra = set(); barricade = None; entrance = None
    p0 = path(zombie, human) or []
    # porta de entrada do quarto-alvo no caminho (ultima porta do quarto no path)
    door_on_path = next((c for c in reversed(p0) if c in room['doors']), None)
    if scen == 'C': barricade_door = room['doors'][0]
    elif scen == 'B': barricade_door = door_on_path if door_on_path in room['doors'] else room['doors'][0]
    else: barricade_door = None
    max_t = 30 if scen == 'D' else 60
    waypoints = []; replan_at = 0; replans = 0; replan_no_path = 0
    last_seen = None; ever_detected = False; state = 'patrulha'
    violations = 0; trace = []; crossed = False; reached_entrance_t = None
    patrol_target = None
    for step in range(max_t * 60):
        t = step / 60
        # barricada so fecha com a celula livre (movel nao materializa no zumbi)
        if barricade_door and barricade is None and t >= 1.0 and \
                (int(zp[0]//T), int(zp[1]//T)) != barricade_door:
            barricade = barricade_door; extra = {barricade}; replan_at = step
            zc = (int(zp[0]//T), int(zp[1]//T)); dz, _ = bfs(zc, extra)
            cands = [(barricade[0]+dx, barricade[1]+dy) for dx, dy in ((1,0),(-1,0),(0,1),(0,-1))]
            cands = [c for c in cands if c not in room['set'] and c not in blocked and c != barricade and c in dz]
            entrance = min(cands, key=lambda c: dz[c]) if cands else None
        if step % 15 == 0 and detected(zp, hp):
            last_seen = human; ever_detected = True
        zcell = (int(zp[0]//T), int(zp[1]//T))
        if step >= replan_at:
            replans += 1; replan_at = step + 30
            if last_seen is not None:
                p = path(zcell, last_seen, extra)
                if p is None:
                    replan_no_path += 1
                    if entrance is not None:
                        p = path(zcell, entrance, extra); state = 'entrada/barricada'
                    else:
                        p = None
                else:
                    state = 'persegue'
                waypoints = [(c[0]*T+32, c[1]*T+32) for c in p[1:]] if p else []
            else:
                state = 'patrulha'
                if patrol_target is None or zcell == patrol_target or not waypoints:
                    dz, _ = bfs(zcell, extra)
                    cand = [c for c, v in dz.items() if 8 <= v <= 14]
                    patrol_target = rng.choice(cand) if cand else zcell
                p = path(zcell, patrol_target, extra)
                waypoints = [(c[0]*T+32, c[1]*T+32) for c in p[1:]] if p else []
        while waypoints and math.hypot(waypoints[0][0]-zp[0], waypoints[0][1]-zp[1]) < 8:
            waypoints.pop(0)
        if waypoints:
            zp = move(zp, waypoints[0][0]-zp[0], waypoints[0][1]-zp[1], 143, extra)
        zcell = (int(zp[0]//T), int(zp[1]//T))
        if zcell in blocked or zcell in extra: violations += 1
        if zcell in room['set'] and scen == 'C' and barricade is not None: crossed = True
        if entrance is not None and reached_entrance_t is None and \
                math.hypot(zp[0]-(entrance[0]*T+32), zp[1]-(entrance[1]*T+32)) < 48:
            reached_entrance_t = t
        if step % 6 == 0:
            trace.append((list(zp), list(hp), barricade, state))
        if math.hypot(hp[0]-zp[0], hp[1]-zp[1]) < 40:
            return {'scen': scen, 'seed': seed, 'alcancou_humano': True, 'tempo': round(t, 1),
                    'replans': replans, 'sem_caminho': replan_no_path, 'violations': violations,
                    'detectou': ever_detected, 'cruzou': crossed, 'entrada_t': reached_entrance_t,
                    'trace': trace, 'barricade': barricade, 'entrance': entrance}
        if scen == 'C' and reached_entrance_t is not None and t >= reached_entrance_t + 3:
            break
    return {'scen': scen, 'seed': seed, 'alcancou_humano': False, 'tempo': max_t,
            'replans': replans, 'sem_caminho': replan_no_path, 'violations': violations,
            'detectou': ever_detected, 'cruzou': crossed, 'entrada_t': reached_entrance_t,
            'trace': trace, 'barricade': barricade, 'entrance': entrance}

if __name__ == '__main__':
    n = int(sys.argv[1]) if len(sys.argv) > 1 else 100
    base = 107840000
    print(f'quartos multi-porta={len(multi)} 1-porta={len(single)} portas={len(doors)}', flush=True)
    bench_jobs = [('B', base + 5000 + i) for i in range(24)]
    bench = {}
    for wk in (1, 2, 4):
        t0 = time.time()
        with ProcessPoolExecutor(max_workers=wk) as ex: list(ex.map(episode, bench_jobs))
        bench[wk] = round(24 / (time.time() - t0) * 60, 1)
        print(f'bench mundos={wk}: {bench[wk]} eps/min', flush=True)
    workers = max(bench, key=bench.get)
    jobs = [(s, base + i) for s in 'ABCD' for i in range(n)]
    t0 = time.time()
    with ProcessPoolExecutor(max_workers=workers) as ex: out = list(ex.map(episode, jobs))
    wall = time.time() - t0
    res = {}; traces = {}
    for s in 'ABCD':
        rows = [o for o in out if o['scen'] == s]
        ok_rows = [o for o in rows if not o.get('spawn_fail')]
        alc = sum(o['alcancou_humano'] for o in ok_rows)
        times = sorted(o['tempo'] for o in ok_rows if o['alcancou_humano'])
        ent = sum(1 for o in ok_rows if o.get('entrada_t') is not None)
        res[s] = {'n': len(ok_rows), 'spawn_fail': len(rows) - len(ok_rows),
                  'alcancou_humano': alc, 'chegou_entrada': ent,
                  'detectou': sum(o['detectou'] for o in ok_rows),
                  'cruzou_barricada': sum(o['cruzou'] for o in ok_rows),
                  'violacoes_parede_barricada': sum(o['violations'] for o in ok_rows),
                  'replans_med': round(sorted(o['replans'] for o in ok_rows)[len(ok_rows)//2], 1) if ok_rows else None,
                  'tempo_med_alcance': round(times[len(times)//2], 1) if times else None}
        print(s, res[s], flush=True)
        good = [o for o in ok_rows if o['alcancou_humano'] and o.get('barricade')] or ok_rows
        traces[s] = max(good, key=lambda o: len(o['trace'])) if good else None
    sim_s = sum(o['tempo'] for o in out if not o.get('spawn_fail'))
    meta = {'gate': 'A>=90/100 alcanca; B>=90/100 replaneja e alcanca; C>=90/100 entrada e 0 cruza; D reportar nao-onisciente',
            'deteccao': 'LOS+dist<=768px OU dist<=384px audicao; senao patrulha/ultima posicao',
            'barricada': 'movel na celula da porta t=1s, impassavel; fechada DEVE impedir (C)',
            'fisica': 'humano140 zumbi143 dt1/60 tile64 mapa JSON2018 35x57',
            'seeds': f'{base}+i pareadas A/B', 'mundos': workers, 'bench_eps_min': bench,
            'eps_min': round(len(jobs) / wall * 60, 1), 'velocidade_x': round(sim_s / wall, 1),
            'falso_sucesso': sum(res[s]['violacoes_parede_barricada'] for s in res), 'result': res}
    json.dump(meta, open(f'{ROOT}/neural/etapa83_zumbi_replan/resultado_etapa83_deteccao.json', 'w'), indent=1)
    print(json.dumps(meta, indent=1))
    frames = f'{ROOT}/neural/etapa83_zumbi_replan/frames_deteccao'; os.makedirs(frames, exist_ok=True)
    for f in os.listdir(frames): os.remove(f'{frames}/{f}')
    ep = traces['B']; fi = 0
    for zp, hp, bar, state in ep['trace'][::2]:
        VW, VH = 640, 640
        img = Image.new('RGB', (VW, VH+36), (245,245,240)); dr = ImageDraw.Draw(img)
        cx, cy = (zp[0]+hp[0])/2, (zp[1]+hp[1])/2
        def XY(p): return (p[0]-cx+VW/2, p[1]-cy+VH/2)
        for (x, y) in blocked:
            a = XY((x*T, y*T))
            if -T < a[0] < VW and -T < a[1] < VH: dr.rectangle([a[0], a[1], a[0]+T, a[1]+T], fill=(90,90,100))
        for b in debris:
            a = XY((b['x'], b['y']))
            if -200 < a[0] < VW and -200 < a[1] < VH: dr.rectangle([a[0], a[1], a[0]+b['w'], a[1]+b['h']], fill=(160,110,60))
        if bar:
            a = XY((bar[0]*T, bar[1]*T))
            dr.rectangle([a[0]+4, a[1]+4, a[0]+T-4, a[1]+T-4], fill=(200,60,40), outline=(0,0,0), width=3)
            dr.text((a[0]+8, a[1]+24), 'BARRICADA', fill=(255,255,255))
        a = XY(hp); dr.ellipse([a[0]-20, a[1]-20, a[0]+20, a[1]+20], fill=(80,160,255), outline=(0,0,0))
        dr.line([a[0], a[1], a[0]+33, a[1]], fill=(255,255,255), width=12)
        a = XY(zp); dr.ellipse([a[0]-20, a[1]-20, a[0]+20, a[1]+20], fill=(60,180,60), outline=(0,0,0))
        dr.rectangle([0, VH, VW, VH+36], fill=(255,255,255))
        dr.text((10, VH+10), f"ET83 B porta barricada->replaneja outra porta ({state}) azul=humano verde=zumbi", fill=(0,0,0))
        img.save(f'{frames}/f{fi:04d}.png'); fi += 1
    print('frames', fi)
    scale = 14
    img = Image.new('RGB', (W*scale, H*scale+90), (245,245,240)); dr = ImageDraw.Draw(img)
    for (x, y) in blocked: dr.rectangle([x*scale, y*scale, (x+1)*scale-1, (y+1)*scale-1], fill=(90,90,100))
    for dr_ in doors: dr.rectangle([dr_[0]*scale, dr_[1]*scale, (dr_[0]+1)*scale-1, (dr_[1]+1)*scale-1], fill=(255,180,0))
    for b in debris:
        x, y = b['x']/T*scale, b['y']/T*scale
        dr.rectangle([x, y, x+b['w']/T*scale, y+b['h']/T*scale], fill=(160,110,60))
    for zp, hp, bar, state in ep['trace']:
        dr.ellipse([zp[0]/T*scale-3, zp[1]/T*scale-3, zp[0]/T*scale+3, zp[1]/T*scale+3], fill=(60,180,60))
    hp = ep['trace'][-1][1]
    dr.ellipse([hp[0]/T*scale-7, hp[1]/T*scale-7, hp[0]/T*scale+7, hp[1]/T*scale+7], fill=(80,160,255), outline=(0,0,0))
    txt = (f"ET83 zumbi replan+deteccao limitada | A aberta {res['A']['alcancou_humano']}/{n} "
           f"B barricada1porta {res['B']['alcancou_humano']}/{n}\n"
           f"C barricada total entrada {res['C']['chegou_entrada']}/{n} alcancou humano {res['C']['alcancou_humano']} cruzou {res['C']['cruzou_barricada']}\n"
           f"D nao-detectado detectou {res['D']['detectou']}/{n} alcancou {res['D']['alcancou_humano']} | falso {meta['falso_sucesso']} mundos {workers} {meta['eps_min']}eps/min")
    dr.text((8, H*scale+8), txt, fill=(0,0,0))
    img.save(f'{ROOT}/relatorios/print_etapa83_zumbi.png')
    print('print ok')
