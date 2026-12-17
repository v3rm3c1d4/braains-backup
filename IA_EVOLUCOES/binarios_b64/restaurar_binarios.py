import json,base64,hashlib,os
m=json.load(open("MANIFESTO_BINARIOS.json"))
for a in m["arquivos"]:
 data=b"".join(base64.b64decode(open(p.split("binarios_b64/")[1],"rb").read()) for p in a["parts"])
 assert hashlib.sha256(data).hexdigest()==a["sha256"],a["original"]
 out=os.path.join("restaurado",a["original"]);os.makedirs(os.path.dirname(out),exist_ok=True);open(out,"wb").write(data);print("OK",a["original"],len(data))
