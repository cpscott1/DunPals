"""Finish the back of the Sunspire Market: real tiles over the smeared roof, and boards over the gaps at each side."""
from kit import *
m,P,N,U,F,T=read('merchant');k=Kit((1024,256),seed=3,unit=.9);k.woods=2
for v,c in enumerate([(112,64,42),(104,58,38)]):k.add(f'wood{v}',timber(c,v))
for v,c in enumerate([(24,112,112),(19,100,103),(29,122,119),(17,94,99)]):k.add(f'tile{v}',slate(c,v))
TILE=[f'tile{v}' for v in range(4)]
for x,y,z,w,c in ((.318,.323,.066,.636,[(0,0),(.170,.026)]),(.379,.274,-.100,.758,[(0,0),(.222,.054)])):
    k.slope((x,y,z),(-1,0,0),w,c,.053,.044,TILE)
k.beam((-.374,.284,-.110),(.374,.284,-.110),.022,.014,(0,.94,-.34));k.beam((-.392,.214,-.324),(.392,.214,-.324),.024,.016,(0,.3,-.95))
# The raised part ends in a board on each side.
for g in (-1,1):k.beam((g*.322,.318,.068),(g*.322,.291,-.108),.020,.012,(0,1,.15),v=0);k.beam((g*.316,.290,.068),(g*.316,.268,-.108),.055,.012,(g,0,0),v=1)
for g in (-1,1):
    k.beam((g*.385,.170,-.075),(g*.385,.170,.075),.10,.012,(g,0,0),v=0)
join('merchant',m,P,N,U,F,T,k)
