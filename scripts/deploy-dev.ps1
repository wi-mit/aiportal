# Pack AP (Next.js) and deploy to k8s-dev as namespace/app `ap`.
#   .\scripts\deploy-dev.ps1
[CmdletBinding()]
param(
  [ValidateSet('main', 'development')]
  [string]$Track   = 'development',
  [string]$SshKey  = "$env:USERPROFILE\.ssh\server2_wiadmin",
  [string]$SshHost = '69.10.55.226',
  [int]$SshPort    = 2223,
  [string]$SshUser = 'wiadmin'
)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot

$sshArgs = @(
  '-i', $SshKey,
  '-o', 'IdentitiesOnly=yes',
  '-o', 'StrictHostKeyChecking=accept-new',
  '-o', 'BatchMode=yes',
  '-o', 'ConnectTimeout=15'
)
$target = "$SshUser@$SshHost"

function Invoke-Remote {
  param([Parameter(Mandatory)][string]$Command)
  & ssh @sshArgs '-p' $SshPort $target $Command
  if ($LASTEXITCODE -ne 0) { throw "Remote command failed ($LASTEXITCODE): $Command" }
}

Write-Host '==> Checking SSH' -ForegroundColor Cyan
Invoke-Remote 'echo "Connected to $(hostname)"'

$stage = Join-Path $env:TEMP "ap-deploy-$(Get-Date -Format yyyyMMddHHmmss)"
New-Item -ItemType Directory -Path $stage -Force | Out-Null
$tgz = Join-Path $stage 'ap.tgz'

try {
  Write-Host '==> Packing source' -ForegroundColor Cyan
  & tar -czf $tgz -C $root `
    --exclude=node_modules --exclude=.next --exclude=.git `
    --exclude=.github --exclude=deploy --exclude=scripts `
    --exclude=.env --exclude='.env.*' `.
  if ($LASTEXITCODE -ne 0) { throw 'tar failed' }

  foreach ($f in @(
      (Join-Path $root 'deploy\unpack-and-deploy.sh'),
      (Join-Path $root 'deploy\remote-deploy.sh'),
      (Join-Path $root 'deploy\fix-cr.py')
    )) {
    $text = [IO.File]::ReadAllText($f) -replace "`r`n", "`n" -replace "`r", "`n"
    [IO.File]::WriteAllText($f, $text)
  }

  Invoke-Remote 'mkdir -p ~/build/ap/deploy'
  Write-Host '==> Upload' -ForegroundColor Cyan
  & scp @sshArgs '-P' $SshPort $tgz "${target}:/tmp/ap.tgz"
  if ($LASTEXITCODE -ne 0) { throw 'scp tarball failed' }
  & scp @sshArgs '-P' $SshPort `
    (Join-Path $root 'Dockerfile') `
    (Join-Path $root '.dockerignore') `
    (Join-Path $root 'deploy\k8s-dev.yaml') `
    (Join-Path $root 'deploy\jupyter-dev.yaml') `
    (Join-Path $root 'deploy\remote-deploy.sh') `
    (Join-Path $root 'deploy\unpack-and-deploy.sh') `
    (Join-Path $root 'deploy\fix-cr.py') `
    "${target}:/tmp/"
  if ($LASTEXITCODE -ne 0) { throw 'scp deploy files failed' }

  $remoteRoot = if ($Track -eq 'main') { '~/build/ap-main' } else { '~/build/ap-dev' }
  Invoke-Remote "mkdir -p $remoteRoot/deploy && tar -xzf /tmp/ap.tgz -C $remoteRoot && cp /tmp/Dockerfile /tmp/.dockerignore $remoteRoot/ && cp /tmp/k8s-dev.yaml /tmp/jupyter-dev.yaml /tmp/remote-deploy.sh $remoteRoot/deploy/ && python3 /tmp/fix-cr.py && export AP_DEPLOY_TRACK=$Track AP_BUILD_ROOT=$remoteRoot && bash $remoteRoot/deploy/remote-deploy.sh"
}
finally {
  Remove-Item -Recurse -Force $stage -ErrorAction SilentlyContinue
}

Write-Host 'AP_DEPLOY_OK' -ForegroundColor Green
Write-Host 'http://ap-dev.workinfinity.com/  (needs DNS or hosts: 69.10.55.226 ap-dev.workinfinity.com)'
Write-Host 'http://ap.dev.local/             (needs hosts: 69.10.55.226 ap.dev.local)'
