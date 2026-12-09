from pathlib import Path
import sys
P=Path(sys.argv[1]); f=P/'reservoir.html'; s=f.read_bytes()
old=b'<image id="sluiceChannelPaint5" href="assets/reservoir-outflow-sluice-channel-painted-v1.webp"'
new=b'<image id="sluiceChannelPaint5" href="assets/reservoir-sluice-worn-bronze-original-v375.webp"'
assert s.count(old)==1 and new not in s
tmp=f.with_suffix('.tmp');tmp.write_bytes(s.replace(old,new));tmp.replace(f)
