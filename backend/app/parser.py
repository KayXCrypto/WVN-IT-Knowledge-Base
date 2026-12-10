from pathlib import Path
from pypdf import PdfReader
from docx import Document
from openpyxl import load_workbook
from pptx import Presentation
def extract(path):
    ext=Path(path).suffix.lower(); out=[]
    if ext==".pdf":
        out=[{"page":i,"title":None,"text":p.extract_text() or ""} for i,p in enumerate(PdfReader(path).pages,1)]
    elif ext==".docx":
        d=Document(path); t="\\n".join(p.text for p in d.paragraphs)
        for tb in d.tables: t+="\\n"+"\\n".join(" | ".join(c.text for c in r.cells) for r in tb.rows)
        out=[{"page":1,"title":None,"text":t}]
    elif ext==".xlsx":
        w=load_workbook(path,data_only=True,read_only=True)
        for s in w.worksheets:
            out.append({"page":None,"title":s.title,"text":"\\n".join(" | ".join(str(v or "") for v in r) for r in s.iter_rows(values_only=True))})
    elif ext==".pptx":
        p=Presentation(path)
        for i,s in enumerate(p.slides,1):
            out.append({"page":i,"title":f"Slide {i}","text":"\\n".join(x.text for x in s.shapes if hasattr(x,"text"))})
    elif ext==".txt": out=[{"page":1,"title":None,"text":Path(path).read_text(encoding="utf-8",errors="replace")}]
    else: raise ValueError("Unsupported file type")
    return [x for x in out if x["text"].strip()]
def chunks(text,size=1400,overlap=180):
    t=" ".join(text.split()); out=[]; start=0
    while start<len(t):
        end=min(len(t),start+size)
        if end<len(t):
            cut=t.rfind(" ",start,end)
            if cut>start+size//2: end=cut
        out.append(t[start:end])
        if end==len(t): break
        start=max(start+1,end-overlap)
    return out
