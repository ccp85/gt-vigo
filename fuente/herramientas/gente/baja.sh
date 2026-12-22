B=https://raw.githubusercontent.com/microsoft/Microsoft-Rocketbox/master
git -C /home/claude/rocketbox ls-tree -r --name-only HEAD "Assets/Avatars/$1" | grep -vE "facial|wrinkle|\.mat|\.shader|\.meta|\.txt" | while read f; do o=src/$(basename $1)/$(basename "$f"); mkdir -p $(dirname $o); [ -s $o ] || curl -sfS --retry 3 -o "$o" "$B/$f" || echo falta $f; done
