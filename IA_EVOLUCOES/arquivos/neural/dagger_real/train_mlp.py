import sys, numpy as np
# args: data.bin n arch(csv) epochs lr init.bin out.bin seed
data_file,n,arch_s,epochs,lr,init_file,out_file,seed=sys.argv[1],int(sys.argv[2]),sys.argv[3],int(sys.argv[4]),float(sys.argv[5]),sys.argv[6],sys.argv[7],int(sys.argv[8])
arch=[int(a) for a in arch_s.split(',')]
raw=np.fromfile(data_file,dtype=np.float32)
X=raw[:n*arch[0]].reshape(n,arch[0]); Y=raw[n*arch[0]:n*arch[0]+n*arch[-1]].reshape(n,arch[-1])
rng=np.random.default_rng(seed)
# unpack flat genome layout: per layer W(out,in) row-major, b(out)
def unpack(g):
    Ws,bs,o=[],[],0
    for i in range(len(arch)-1):
        Ws.append(g[o:o+arch[i+1]*arch[i]].reshape(arch[i+1],arch[i]).astype(np.float64));o+=arch[i+1]*arch[i]
        bs.append(g[o:o+arch[i+1]].astype(np.float64));o+=arch[i+1]
    return Ws,bs
def pack(Ws,bs):
    return np.concatenate([np.concatenate([W.ravel(),b]) for W,b in zip(Ws,bs)]).astype(np.float32)
if init_file!='none':
    Ws,bs=unpack(np.fromfile(init_file,dtype=np.float32))
else:
    Ws,bs=[],[]
    for i in range(len(arch)-1):
        s=np.sqrt(2.0/(arch[i]+arch[i+1]))
        Ws.append(rng.normal(0,s,(arch[i+1],arch[i])));bs.append(np.zeros(arch[i+1]))
mW=[np.zeros_like(w) for w in Ws];vW=[np.zeros_like(w) for w in Ws]
mb=[np.zeros_like(b) for b in bs];vb=[np.zeros_like(b) for b in bs]
B=2048;t=0
for ep in range(epochs):
    idx=rng.permutation(n);loss=0.0
    lr_now=lr*(0.3+0.7*0.5*(1+np.cos(np.pi*ep/max(epochs,1))))
    for b0 in range(0,n,B):
        s=idx[b0:b0+B];x=X[s].astype(np.float64);y=Y[s].astype(np.float64);bn=len(s)
        acts=[x]
        for W,b in zip(Ws,bs):acts.append(np.tanh(acts[-1]@W.T+b))
        d=acts[-1]-y;loss+=float((d*d).sum())
        delta=2*d/bn*(1-acts[-1]**2)
        gW=[None]*len(Ws);gb=[None]*len(bs)
        for li in range(len(Ws)-1,-1,-1):
            gW[li]=delta.T@acts[li];gb[li]=delta.sum(0)
            if li>0:delta=(delta@Ws[li])*(1-acts[li]**2)
        t+=1
        for li in range(len(Ws)):
            for P,G,M,V in [(Ws,gW,mW,vW),(bs,gb,mb,vb)]:
                g=np.clip(G[li],-1,1)+1e-5*P[li]
                M[li]=0.9*M[li]+0.1*g;V[li]=0.999*V[li]+0.001*g*g
                mh=M[li]/(1-0.9**t);vh=V[li]/(1-0.999**t)
                P[li]-=lr_now*mh/(np.sqrt(vh)+1e-8)
    print(f"  epoch {ep+1}/{epochs} mse={loss/(n*arch[-1]):.5f}",flush=True)
pack(Ws,bs).tofile(out_file)
