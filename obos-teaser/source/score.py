"""Original stereo underscore, 18 seconds, 48 kHz."""
import numpy as np,wave
from scipy.signal import butter,sosfilt
rate=48000
rng=np.random.default_rng(417)
t=np.arange(18*rate)/rate
audio=np.zeros((len(t),2))
def put(start,duration,fn,pan=.5):
 j=int(start*rate);n=min(len(t)-j,int(duration*rate));u=t[:n]
 audio[j:j+n]+=fn(u)[:,None]*np.sqrt([1-pan,pan])
def tone(hz,u):return np.sin(2*np.pi*hz*u)
def air(u,hz):
 return sosfilt(butter(2,hz,fs=rate,output='sos'),rng.normal(size=len(u)))
for i,chord in enumerate([[55,82.41,110,164.81,246.94],[43.65,65.41,110,130.81,196],[65.41,98,164.81,220,329.63]]):
 for k,f in enumerate(chord):
  for detune,pan in [(-.002,.14),(.002,.86)]:
   put(6*i,7.2,lambda u:.095*(1-.14*k)*np.minimum(1,u*2)*np.minimum(1,(7.2-u)*.7)*tone(f*(1+detune),u+.00032*np.sin(3*u)),pan)
 put(i*6,3,lambda u:.48*np.sin(2*np.pi*(39*u-3*np.exp(-u*20)))*np.exp(-2.5*u))
 for j in range(8):
  f=chord[(j%3)+2]*(2 if j%2==0 else 1)
  put(i*6+.26+j*.69,1.5,lambda u:.088*(tone(f,u)+.21*tone(f*2.005,u))*np.exp(-4.4*u)*(1-np.exp(-100*u)),.2+.6*(j%2))
for start in [4.65,10.65,16.4]:
 for p in [.03,.97]:
  put(start,1.6,lambda u:air(u,880)*.55*np.exp(-((u-1.32)/.33)**2),p)
for pan in [0,1]:
 put(6,6,lambda u:.037*air(u,9400)*np.sin(np.pi*u/6)**.65,pan)
 for j in range(90):
  f=rng.uniform(480,2200)
  put(rng.uniform(6,11.8),.14,lambda u:.012*tone(f,u+.04*u*u)*np.exp(-u*48),pan)
audio*=np.clip(np.minimum(t*10,(18-t)*.9),0,1)[:,None]
audio*=.78/np.max(abs(audio))
with wave.open('unreal/OBOS-score.wav','wb') as file:
 file.setparams((2,2,rate,0,'NONE','NONE'));file.writeframes((audio*32767).astype('<i2').tobytes())
