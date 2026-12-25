import sys
from PIL import Image
f=sys.argv[2:]; im=[Image.open(x).convert('RGB') for x in f]; w=max(i.width for i in im)+8; h=max(i.height for i in im)+8; n=min(5,len(im)); r=-(-len(im)//n)
W=Image.new('RGB',(w*n,h*r))
for i,x in enumerate(im): W.paste(x,((i%n)*w,(i//n)*h))
W.save(sys.argv[1])
