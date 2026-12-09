from pathlib import Path
import sys
root=Path(sys.argv[1]);target=root/'shaft.html'
old=b'assets/shaft-press-grip-painted-v1.webp';new=b'assets/shaft-press-grip-walnut-original-v378.webp'
s=target.read_bytes();assert s.count(old)==1 and new not in s and (root/new.decode()).is_file()
tmp=target.with_suffix('.v378-pending');assert not tmp.exists();tmp.write_bytes(s.replace(old,new));tmp.replace(target)
