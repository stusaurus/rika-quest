"""Deterministic painted bronze wheel; source asset is not a game texture copy."""
import numpy as np
from PIL import Image
from pathlib import Path
from scipy import ndimage
S=730;y,x=np.mgrid[:S,:S]/(S-1)*40-20
r=np.hypot(x,y);a=np.arctan2(y,x);k=np.pi/3
d=((a+np.pi/6+k/2)%k)-k/2
u=r*np.cos(d);v=r*np.sin(d)
ring=(r>12.56)&(r<18.9)
rod=(u>4)&(u<13.9)&(np.abs(v)<(1.14+1.05*np.exp(-((u-12.65)/1.45)**2)+.63*np.exp(-((u-5.4)/1.3)**2)))
b=((a+k/2)%k)-k/2;hexr=r*np.cos(b)
hub=hexr<5.78
boss=(r>4.83)&(r<6.30)
infl=np.clip(np.cos(a+2.22)*.46+.6,.18,.99)
ridges=np.exp(-((r-17.03)/.46)**2)*.28+np.exp(-((r-13.57)/.54)**2)*.27
ring_h=.15+.75*np.sqrt(np.maximum(0,1-((r-15.75)/3.27)**2))+ridges
ripple=(.031*np.sin(a*81+r*2.6)+.04*np.sin(x*3.6+y*8.21))
rod_h=.13+.56*np.clip(1-(v/(1.20+1.05*np.exp(-((u-12.65)/1.45)**2)))**2,0,1)+.12*np.exp(-((u-11.5)/2)**2)
hub_h=.77+.34*np.clip((5.62-hexr)/.65,0,1)-.14*np.exp(-((r-2.82)/.18)**2)
h=np.maximum(np.maximum(np.where(ring,ring_h,0),np.where(rod,rod_h,0)),np.where(hub|boss,hub_h,0))
inside=ring|rod|hub|boss
h=ndimage.gaussian_filter(h,.90); dy,dx=np.gradient(h,40/(S-1));n=np.sqrt(1+1.4*dx**2+1.4*dy**2)
diffuse=(.76+.49*dx+.39*dy)/n
grain=.23*np.sin(x*21.7+y*37.31)+.2*np.sin(x*7.88-y*26.3)+.16*np.sin(r*41.2+a*184)
cast=(.46*np.sin(x*1.12+y*.71)+.46*np.sin(y*2.83-x*.52)+.34*np.cos(4.7*x+y*8.9))/1.26
old=np.clip((cast+.17*np.sin(a*19)+.35*ripple-.085)*.72,0,.7)*(np.exp(-((r-14.29)/1.6)**2)*.83+.22)
base=np.asarray([123.,85.,49.]);verd=np.asarray([56.,108.,92.]);col=base[None,None,:]*(1-old[...,None])+verd[None,None,:]*old[...,None]
ref=np.clip(diffuse,.19,1.13)
spec=np.maximum(0,(.86+.23*dx+.28*dy)/n)**20 * (0.55+0.38*infl+.13*grain)
edge=np.exp(-((r-17.0)/.135)**2)*infl*np.clip(.3+.7*np.sin(a*7.2+.45)**4,0,1)
line=(np.exp(-((v+.29)/.16)**2)*np.exp(-((u-9.8)/3.5)**6))*.16
scene=col*(.68+.53*ref+.10*cast+.08*grain)[...,None]+(spec*.54+edge*.215+np.where(rod,line,0))[...,None]*[131,105,75]
# Broad polished shoulder survives mobile downsampling; the offset rim profile leaves a dark seam.
polish=(.63+.37*np.cos(a+2.13))**5
rimglint=np.exp(-((r-17.35)/.63)**2)*polish+0.51*np.exp(-((r-13.33)/.47)**2)*(0.58+.42*np.cos(a+1.14))**5
seam=-.33*np.exp(-((r-15.58)/.39)**2)*(0.87+.13*np.cos(a*13))
side=(0.063+0.15*np.cos(a+2.09))*np.exp(-((r-16)/3.2)**6)
scene+=np.where(ring,rimglint*.66+seam+side,0)[...,None]*[113,91,65]
scene+=np.where(rod,np.exp(-((v+.41)/.39)**2)*0.12*(.5+.5*np.cos(a+2.27)),0)[...,None]*[89,80,63]
scene+=np.where(hub,np.exp(-((hexr-4.94)/.30)**2)*(.04+.23*polish),0)[...,None]*[125,110,75]
scene=np.clip(scene,0,255)
# The three slotted bolt heads and six recessed chased marks keep the silhouette readable.
for ang in (0,2.0943951,4.1887902):
 X=x-3.7*np.cos(ang);Y=y-3.7*np.sin(ang);d0=np.hypot(X,Y);m=d0<.79
 g=np.clip((.7+.18*(-X-Y)/.81)*np.sqrt(np.maximum(0,1-(d0/.99)**2)),.21,.9)
 lead=np.array([104,70,40.])+g[...,None]*[110,93,48]
 slit=(np.abs(.94*X+.342*Y)<.112)&(d0<.64)
 lead[slit]*=.53;scene[m]=lead[m]
for ang in (np.arange(6)*k+np.pi/6):
 X=r-15.5;Y=np.sin(a-ang)*r;m=(np.abs(Y)<.12)&(np.abs(X)<.46)&(np.cos(a-ang)>.98)
 scene[m]*=.72
rgba=np.dstack([np.clip(scene,0,255).astype(np.uint8),np.where(inside,255,0).astype(np.uint8)])
im=Image.fromarray(rgba,'RGBA').resize((292,292),Image.Resampling.LANCZOS)
im.save('candidate/assets/archive-bell-handwheel-bronze-original-v384.webp','WEBP',quality=94,method=6)
