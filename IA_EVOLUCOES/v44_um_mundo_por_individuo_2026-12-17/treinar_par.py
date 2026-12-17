import os
os.environ.setdefault('OMP_NUM_THREADS','1');os.environ.setdefault('OPENBLAS_NUM_THREADS','1')
import numpy as np, json, sys, hashlib, time
from multiprocessing import Pool
BASE=os.path.dirname(os.path.abspath(__file__)); os.chdir(BASE)
_tr=None;_ho=None
def _init():
    global _tr,_ho
    tr=np.loadtxt('dataset_treino.csv',delimiter=',').astype(np.float32)
    ho=np.loadtxt('dataset_holdout.csv',delimiter=',').astype(np.float32)
    rng=np.random.default_rng(99); keep=[]
    for g in range(5):
        idx=np.where(tr[:,-1]==g)[0]; rng.shuffle(idx); keep.append(idx[:3500])
    _tr=tr[np.concatenate(keep)]; _ho=ho
def train(cfg):
    # individuo novo, init nova da seed, SO dados das 50 humanas Teach 2-51
    path=f"checkpoints/{cfg['nome']}.json"
    if os.path.exists(path):  # retomada sem reset/sobrescrever
        return {'cfg':cfg,'checkpoint':path,'retomado':True,
                'pesosSha':hashlib.sha256(open(path,'rb').read()).hexdigest()}
    t0=time.time(); rng=np.random.default_rng(cfg['seed']); H=cfg['H']; noise=cfg.get('noise',0)
    sel=_tr[:,-1]==cfg['group']; X,Y,W=_tr[sel,:27],_tr[sel,27:31],_tr[sel,31]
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
    tmp=path+'.tmp'+str(os.getpid()); json.dump(weights,open(tmp,'w')); os.rename(tmp,path)
    ho=_ho[_ho[:,-1]==cfg['group']]
    return {'cfg':cfg,'amostras':int(len(X)),'apresentacoes':int(len(X)*epochs),
            'trainLoss':round(loss(X,Y,W),5),'holdLoss':round(loss(ho[:,:27],ho[:,27:31],ho[:,31]),5),
            'hist':hist,'checkpoint':path,'segundosTreino':round(time.time()-t0,1),
            'pesosSha':hashlib.sha256(json.dumps(weights).encode()).hexdigest()}
if __name__=='__main__':
    cands=json.loads(sys.argv[1]); nproc=int(sys.argv[2]) if len(sys.argv)>2 else 2
    with Pool(nproc,initializer=_init) as pool:
        for r in pool.imap_unordered(train,cands):
            print('TREINADO',json.dumps({k:r.get(k) for k in('cfg','trainLoss','holdLoss','segundosTreino','retomado')}),flush=True)
            if not r.get('retomado'):
                open('treinos_v44.jsonl','a').write(json.dumps(r)+'\n')
