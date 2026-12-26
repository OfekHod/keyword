# The sound's time against the tale's, shared by every audio.py. (The owner) the talking flows: every sentence is said whole, as the
# voice says it, like the game's own sentence cards. Nothing is stretched, held or stopped inside a sentence: a new word's moment is its
# picture's (bigger, and longer: player.js BEAT.stay). `beat` in voice.json says which moment of the tale each moment of the sound is.
import numpy as np
class Beat:
  def __init__(s,t):s.K=[(0.,0.),(t,t)]
  def line(s,t,ta,d,pause):   # the tale's line at t, the sound's at ta, both d long; gives back when the next one starts in the sound
    for x in (0,d,d+pause):
      if t+x>s.K[-1][0]+.004:s.K.append((t+x,ta+x))
    return ta+d+pause
  def A(s,t):
    K=s.K
    return float(np.interp(t,[k[0] for k in K],[k[1] for k in K])) if t<K[-1][0] else t-K[-1][0]+K[-1][1]
  def out(s):   # only the corners
    K=s.K;o=[K[0]]
    for i in range(1,len(K)-1):
      a,b,c=o[-1],K[i],K[i+1]
      if abs(a[1]+(c[1]-a[1])*(b[0]-a[0])/(c[0]-a[0])-b[1])>.001:o.append(b)
    return [[round(a,3),round(b,3)] for a,b in o+[K[-1]]]
def big(pics,by,hold):   # the pictures of those words (they come bigger)
  return [p[0] for p in pics if any(q[0]==p[2] and by[p[2]]['w'][q[1]][0]-.002<=p[0]<=by[p[2]]['w'][q[2]][0]+.002 for q in hold)]
