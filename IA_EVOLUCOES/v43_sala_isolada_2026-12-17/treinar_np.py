import numpy as np, json, sys, os, hashlib, time
os.chdir(os.path.dirname(os.path.abspath(__file__)))
tr=np.loadtxt('dataset_treino.csv',delimiter=',').astype(np.float32); ho=np.loadtxt('dataset_holdout.csv',delimiter=',').astype(np.float32)
# balancear grupos: teto 3500 linhas/grupo (grande dominava)
_rng=np.random.default_rng(99); _keep=[]
for g in range(5):
 idx=np.where(tr[:,-1]==g)[0]; _rng.shuffle(idx); _keep.append(idx[:3500])
tr=tr[np.concatenate(_keep)]
Xtr,Ytr,Wtr=tr[:,:27],tr[:,27:31],tr[:,31]; Xho,Yho,Who=ho[:,:27],ho[:,27:31],ho[:,31]
def train(cfg):
    rng=np.random.default_rng(cfg['seed']); H=cfg['H']; noise=cfg.get('noise',0)
    X,Y,W=Xtr,Ytr,Wtr
    if 'group' in cfg:
        sel=tr[:,-1]==cfg['group']; X,Y,W=X[sel],Y[sel],W[sel]
    if noise>0:
        Xn=X.copy(); Xn[:,:20]+=rng.normal(0,noise,(len(X),20))
        X=np.vstack([X,Xn]); Y=np.vstack([Y,Y]); W=np.concatenate([W,W*0.7])
    def init(n,k): return rng.normal(0,np.sqrt(2/k),(n,k))
    W1,b1,W2,b2,W3,b3=init(H,27),np.zeros(H),init(H,H),np.zeros(H),init(4,H),np.zeros(4)
    params=[W1,b1,W2,b2,W3,b3]; m=[np.zeros_like(p) for p in params]; v=[np.zeros_like(p) for p in params]
    epochs=cfg['epochs']; lr0=cfg['lr']; wd=cfg.get('wd',1e-5); B=4096; step=0; hist=[]
    for ep in range(epochs):
        idx=rng.permutation(len(X)); lr=lr0*(0.5*(1+np.cos(np.pi*ep/epochs)))+lr0*0.01
        tot=0;nw=0
        for bs in range(0,len(X),B):
            b=idx[bs:bs+B]; x,y,w=X[b],Y[b],W[b]; step+=1
            h1=np.tanh(x@W1.T+b1); h2=np.tanh(h1@W2.T+b2); o=np.tanh(h2@W3.T+b3)
            d=o-y; tot+=np.sum(w[:,None]*d*d)/4; nw+=np.sum(w)/4
            dO=(w[:,None]*2*d*(1-o*o)/4)/len(b)
            gW3=dO.T@h2+wd*W3; gb3=dO.sum(0)
            dH2=(dO@W3)*(1-h2*h2); gW2=dH2.T@h1+wd*W2; gb2=dH2.sum(0)
            dH1=(dH2@W2)*(1-h1*h1); gW1=dH1.T@x+wd*W1; gb1=dH1.sum(0)
            grads=[gW1,gb1,gW2,gb2,gW3,gb3]
            for i in range(6):
                m[i]=0.9*m[i]+0.1*grads[i]; v[i]=0.999*v[i]+0.001*grads[i]**2
                params[i]-=lr*(m[i]/(1-0.9**step))/(np.sqrt(v[i]/(1-0.999**step))+1e-8)
            W1,b1,W2,b2,W3,b3=params
        if ep%200==0 or ep==epochs-1: hist.append({'epoca':ep+1,'loss':round(float(tot/max(1,nw)),5)})
    def loss(X,Y,W):
        o=np.tanh(np.tanh(np.tanh(X@W1.T+b1)@W2.T+b2)@W3.T+b3)
        return float(np.sum(W[:,None]*(o-Y)**2)/4/(np.sum(W)/4))
    weights={'arch':[27,H,H,4],'W1':W1.flatten().tolist(),'b1':b1.tolist(),'W2':W2.flatten().tolist(),
             'b2':b2.tolist(),'W3':W3.flatten().tolist(),'b3':b3.tolist()}
    path=f"checkpoints/{cfg['nome']}.json"; json.dump(weights,open(path,'w'))
    return {'cfg':cfg,'amostras':int(len(X)),'apresentacoes':int(len(X)*epochs),
            'trainLoss':round(loss(X,Y,W),5),'holdLoss':round(loss(Xho[ho[:,-1]==cfg['group']],Yho[ho[:,-1]==cfg['group']],Who[ho[:,-1]==cfg['group']]),5) if 'group' in cfg else round(loss(Xho,Yho,Who),5),
            'hist':hist,'checkpoint':path,
            'pesosSha':hashlib.sha256(json.dumps(weights).encode()).hexdigest()}
if __name__=='__main__':
    cands=json.loads(sys.argv[1])
    for cfg in cands:
        t0=time.time(); r=train(cfg); r['segundosTreino']=round(time.time()-t0,1)
        print('TREINADO',json.dumps(r),flush=True)
        open('treinos.jsonl','a').write(json.dumps(r)+'\n')
