# Lägger flera bilder sida vid sida: python tools/ark-montage.py ut.png höjd fil1 fil2 ...
import sys
from PIL import Image
ut,h=sys.argv[1],int(sys.argv[2]); im=[Image.open(f).convert('RGB') for f in sys.argv[3:]]
im=[i.resize((round(i.width*h/i.height),h),Image.LANCZOS if h<i.height else Image.NEAREST) for i in im]
o=Image.new('RGB',(sum(i.width+8 for i in im),h),'#222'); x=0
for i in im: o.paste(i,(x,0)); x+=i.width+8
o.save(ut)
