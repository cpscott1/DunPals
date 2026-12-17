"""Render the selected DUNPALS_STRIDE model with Maya's preview renderer."""
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'maya/stride'))
from inspect_pose import *
frames=[(0,0,0,0),(1.57,0,1,0),(-1.57,1,1,1.57),(0,1,1,3.14)]
save(np.hstack([render(skin(*pose(t,r,m)),a) for t,r,m,a in frames]))
Path('/tmp/mposes.png').replace('/tmp/'+trainer+'-poses.png')
