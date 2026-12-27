from look import *
from concurrent.futures import ProcessPoolExecutor
SZ=dict(hanaStride=(.115,.815),kaiStride=(.115,.80),leoStride=(.115,.80),mayaStride=(.115,.795),soraStride=(.115,.80),zuriStride=(.115,.85),mentor=(.128,.853),Holly=(.165,.82),Nick=(.125,.82),Otto=(.13,.82),Noelle=(.125,.82),Nia=(.125,.80),Seller=(.125,.83),Apprentice=(.125,.79),Astronomer=(.12,.81),Attendant=(.125,.84))
def one(a):n,y,S=a;hw,cy=SZ[n];return draw(*final(n),y,(-hw,hw,cy-hw,cy+hw),S)
if __name__=='__main__':
    ns=sys.argv[2].split(',');ys=[float(v) for v in sys.argv[3].split(',')];S=int(sys.argv[4]);col=int(sys.argv[5])
    with ProcessPoolExecutor(2) as ex:im=list(ex.map(one,[(n,y,S) for n in ns for y in ys]))
    im+= [np.full_like(im[0],232)]*(-len(im)%col);cv2.imwrite(sys.argv[1],np.vstack([np.hstack(im[i:i+col]) for i in range(0,len(im),col)])[...,::-1],[1,93])
