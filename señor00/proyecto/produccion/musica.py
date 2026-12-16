import numpy as np
from scipy.signal import butter,sosfilt
from scipy.io.wavfile import write
sr=48000
T=np.arange(10*sr)/sr
mix=np.zeros((len(T),2))
rng=np.random.default_rng(128)
def add(t,d,fn,pan=0):
 i=round(t*sr)
 n=min(len(T)-i,round(d*sr))
 s=fn(T[:n])
 mix[i:i+n]+=s[:,None]*np.sqrt([1-pan,1+pan])
def noise(t,f):
 return sosfilt(butter(2,f,fs=sr,btype='bandpass',output='sos'),rng.normal(size=len(t)))
def pad(f,t,a):
 return np.sin(2*np.pi*f*t+.22*np.sin(4*t+a))*a*(1-np.exp(-2*t))
for j,f in enumerate([55,82.407,110,164.81,220,329.63]):
 for k in (-1,1):
  add(0,10,lambda t:pad(f+f*.001*k,t,.102/(1+.53*j))*(.8+.2*np.sin(t*1.25+j)),.55*k)
for t0,d,notes in [(0,3.8,[246.94,392]),(2.5,3.85,[261.63,329.63]),(4.96,3.7,[293.66,369.99]),(7.5,2.5,[329.63,493.88])]:
 for f in notes:
  add(t0,d,lambda t:.07*np.sin(2*np.pi*f*t)*np.sin(np.pi*t/d)**2)
for i,n in enumerate([0,7,14,19,15,12,7,3,2,9,14,17,19,14,12]):
 f=220*2**(n/12)
 for delay,vol in [(0,.077),(.312,.027),(.624,.011)]:
  add(.23+i*.625+delay,3,lambda t:vol*(1-np.exp(-150*t))*np.exp(-2.45*t)*(np.sin(2*np.pi*f*t)+.21*np.sin(4*np.pi*f*t)*np.exp(-4*t)+.11*np.sin(6.014*np.pi*f*t)),.44*(-1)**i)
for t0 in [2.75,5.25,7.75]:
 for side in (-1,1):
  add(t0-.88,1.74,lambda t:.139*noise(t,[360,2400])*np.exp(-((t-.856)/.3)**2),side)
 add(t0,.92,lambda t:.225*np.sin(2*np.pi*(49*t+2*(1-np.exp(-37*t))))*(1-np.exp(-127*t))*np.exp(-4.6*t))
for t0 in np.arange(2.784,5.18,.117):
 add(t0,.067,lambda t:.068*(noise(t,[1100,7100])+.45*np.sin(2*np.pi*rng.uniform(490,730)*t))*np.exp(-105*t),rng.uniform(-.6,.6))
for t0 in np.arange(5.43,7.751,1/1.8):
 add(t0,.46,lambda t:(.34*noise(t,[270,1350])+.139*np.sin(2*np.pi*(71*t+.74*(1-np.exp(-56*t)))))*np.exp(-16*t))
mix*=np.clip(T*2,0,1)[:,None]*np.clip((10-T)*1.12,0,1)[:,None]
write('score.wav',sr,(mix*28000/np.max(np.abs(mix))).astype('int16'))
