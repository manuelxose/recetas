#!/bin/sh
# /usr/local/bin/recetas-deploy  (servidor Contabo)
# Recibe dist en tar.gz por stdin, lo deja en una release nueva y la activa de forma atómica.
# Es el forced command de la clave de despliegue de GitHub Actions: el nombre llega en SSH_ORIGINAL_COMMAND.
# A mano: recetas-deploy <nombre> < dist.tar.gz
set -eu
name=$(printf '%s' "${1:-${SSH_ORIGINAL_COMMAND:-}}" | tr -cd 'A-Za-z0-9-' | cut -c1-60)
[ -n "$name" ] || { echo "Falta el nombre de la release" >&2; exit 2; }

base=/var/www/recetas
rel="$base/releases/$(date +%Y%m%d%H%M%S)-$name"
mkdir -p "$rel"
if ! tar -xzf - -C "$rel" || [ ! -f "$rel/index.html" ]; then
  rm -rf "$rel"
  echo "Release incompleta: no se activa" >&2
  exit 1
fi
chmod -R a+rX "$rel"
ln -sfn "$rel" "$base/current.tmp"
mv -Tf "$base/current.tmp" "$base/current"
# Conserva las 5 últimas releases.
cd "$base/releases" && ls -1t | tail -n +6 | xargs -r rm -rf
echo "Activa: $rel"
