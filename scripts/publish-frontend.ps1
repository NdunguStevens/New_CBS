$ErrorActionPreference = 'Stop'

$image = 'jipheens/kairo_frontend:latest'

Write-Host "Building $image ..."
docker build -t $image -f Dockerfile .

Write-Host "" 
Write-Host "Login to Docker Hub (if needed) ..."
docker login

Write-Host "" 
Write-Host "Pushing $image ..."
docker push $image

Write-Host "" 
Write-Host "Done."
