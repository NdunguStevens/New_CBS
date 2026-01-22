param(
	[string]$Image = 'jipheens/kairo_frontend:latest',
	[string]$ComposeFile = 'docker-compose.yml',
	[string]$Service = 'frontend',
	[switch]$ForceLogin
)

$ErrorActionPreference = 'Stop'

function Test-DockerHubCredentialsPresent {
	try {
		$dockerConfigPath = Join-Path $HOME '.docker\config.json'
		if (-not (Test-Path $dockerConfigPath)) { return $false }

		$config = Get-Content $dockerConfigPath -Raw | ConvertFrom-Json
		if ($null -eq $config) { return $false }

		# If a credsStore/credHelpers is configured, Docker can fetch creds without an inline auth string.
		if ($config.PSObject.Properties.Name -contains 'credsStore') { return $true }
		if ($config.PSObject.Properties.Name -contains 'credHelpers') { return $true }

		$auths = $config.auths
		if ($null -eq $auths) { return $false }

		$knownKeys = @(
			'https://index.docker.io/v1/',
			'https://registry-1.docker.io',
			'docker.io'
		)

		foreach ($key in $knownKeys) {
			if ($auths.PSObject.Properties.Name -contains $key) { return $true }
		}

		return $false
	} catch {
		return $false
	}
}

Write-Host "Building $Image via $ComposeFile ($Service) ..."
$env:KAIRO_FRONTEND_IMAGE = $Image
docker compose -f $ComposeFile build $Service

if ($ForceLogin -or -not (Test-DockerHubCredentialsPresent)) {
	Write-Host "" 
	Write-Host "Docker Hub login required (or forced). Running docker login..."
	docker login
} else {
	Write-Host "" 
	Write-Host "Docker Hub credentials appear present; skipping docker login."
}

Write-Host "" 
Write-Host "Pushing $Image via $ComposeFile ($Service) ..."
docker compose -f $ComposeFile push $Service

Write-Host "" 
Write-Host "Done."
