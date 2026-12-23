#!/bin/bash
# Builds the open web edition into nett/ (a plain static folder). Usage: bygg.sh <folder with three.min.js, peerjs.min.js and qrcode.js>
set -e
cd "$(dirname "$0")"; mkdir -p nett/lib
cp "$1"/{three.min.js,peerjs.min.js,qrcode.js} nett/lib/
cp game.js nett.js mobil.html nett/
sed -e 's#<script src="https://cdn[^"]*three.min.js"></script>#<script src="lib/three.min.js"></script><script src="lib/peerjs.min.js"></script><script src="lib/qrcode.js"></script><script src="nett.js"></script>#' -e '/name="claude:search"/d' index.html > nett/index.html
# a version tag, so browsers never mix old and new files
V=$(cat nett/game.js nett/nett.js | md5sum | cut -c1-8); sed -i -e "s#src=\"game.js\"#src=\"game.js?v=$V\"#" -e "s#src=\"nett.js\"#src=\"nett.js?v=$V\"#" nett/index.html nett/mobil.html
grep -q 'src="nett.js?v=' nett/index.html

# Nissebråk: the party around the games, in its own folder. Brøytekrigen is included as one of the games (broyt.html)
mkdir -p nett/nissebrak; cp nissebrak/{core.js,spill.js,spill2.js,spill4.js,spill5.js,spill6.js,spill7.js,spill8.js,nb.js,index.html,mobil.html} nett.js nett/nissebrak/; cp -r nissebrak/bilder nett/nissebrak/; cp game.js nett/nissebrak/broyt.js
sed -e 's#src="lib/#src="../lib/#g' -e "s#src=\"game.js?v=$V\"#src=\"broyt.js\"#" -e 's#<script src="nett.js[^>]*></script>##' nett/index.html > nett/nissebrak/broyt.html
W=$(cat nett/nissebrak/*.js | md5sum | cut -c1-8); sed -i -E "s#src=\"(nett|core|spill[245678]?|nb|broyt)\.js\"#src=\"\1.js?v=$W\"#g" nett/nissebrak/*.html; sed -i "s#frame.src='broyt.html'#frame.src='broyt.html?v=$W'#" nett/nissebrak/nb.js
grep -q 'broyt.js?v=' nett/nissebrak/broyt.html
