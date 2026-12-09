# Despliega la web en el servidor Contabo (host "contabo" de ~/.ssh/config).
# Uso: npm run deploy   (compila con npm run check, sube una release nueva y cambia el enlace "current")
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
Set-Location $root

$dirty = git status --porcelain
if ($dirty) { throw 'Hay cambios sin commit: haz commit antes de desplegar para que la release corresponda a un commit.' }

npm run check
if ($LASTEXITCODE) { throw 'npm run check ha fallado: no se despliega.' }

$sha = (git rev-parse --short HEAD).Trim()
$release = "/var/www/recetas/releases/$(Get-Date -Format yyyyMMddHHmmss)-$sha"
$tar = Join-Path $env:TEMP "recetas-$sha.tar.gz"

tar -czf $tar -C dist .
scp -q $tar "contabo:/tmp/recetas-$sha.tar.gz"
if ($LASTEXITCODE) { throw 'scp ha fallado.' }

# Sube, activa de forma atómica y conserva las 5 últimas releases.
$remote = @"
set -e
mkdir -p $release
tar -xzf /tmp/recetas-$sha.tar.gz -C $release
rm /tmp/recetas-$sha.tar.gz
chmod -R a+rX $release
ln -sfn $release /var/www/recetas/current.tmp
mv -Tf /var/www/recetas/current.tmp /var/www/recetas/current
cd /var/www/recetas/releases && ls -1t | tail -n +6 | xargs -r rm -rf
echo "Activa: $release"
"@
ssh contabo ($remote -replace "`r", '')
if ($LASTEXITCODE) { throw 'La activación en el servidor ha fallado.' }
Remove-Item $tar
