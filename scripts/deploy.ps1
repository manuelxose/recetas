# Despliegue manual en el servidor Contabo (host "contabo" de ~/.ssh/config).
# Lo normal es el workflow .github/workflows/deploy.yml, que despliega cada push a main; esto queda como alternativa.
# Uso: npm run deploy   (compila con npm run check, sube una release nueva y la activa con /usr/local/bin/recetas-deploy)
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
Set-Location $root

$dirty = git status --porcelain
if ($dirty) { throw 'Hay cambios sin commit: haz commit antes de desplegar para que la release corresponda a un commit.' }

npm run check
if ($LASTEXITCODE) { throw 'npm run check ha fallado: no se despliega.' }

$sha = (git rev-parse --short HEAD).Trim()
$tar = Join-Path $env:TEMP "recetas-$sha.tar.gz"
tar -czf $tar -C dist .
scp -q $tar "contabo:/tmp/recetas-$sha.tar.gz"
if ($LASTEXITCODE) { throw 'scp ha fallado.' }

ssh contabo "/usr/local/bin/recetas-deploy $sha < /tmp/recetas-$sha.tar.gz; s=`$?; rm -f /tmp/recetas-$sha.tar.gz; exit `$s"
if ($LASTEXITCODE) { throw 'La activación en el servidor ha fallado.' }
Remove-Item $tar
