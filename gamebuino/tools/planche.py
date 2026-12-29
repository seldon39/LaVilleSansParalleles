import numpy as np,cv2,sys
b=open(sys.argv[1],'rb').read();k=15+61440;I=[np.frombuffer(b,np.uint8,61440,i*k+15).reshape(128,160,3)[...,::-1] for i in range(len(b)//k)]
n=int(sys.argv[3]);z=float(sys.argv[4]);I=[cv2.resize(i,None,fx=z,fy=z,interpolation=0) for i in I]
while len(I)%n:I.append(I[0]*0)
cv2.imwrite(sys.argv[2],np.vstack([np.hstack(I[i:i+n]) for i in range(0,len(I),n)]))
