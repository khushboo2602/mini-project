Write-Host "Downloading Node.js..."
Invoke-WebRequest -Uri "https://nodejs.org/dist/v20.11.1/node-v20.11.1-win-x64.zip" -OutFile "node.zip"
Write-Host "Extracting Node.js..."
Expand-Archive -Path "node.zip" -DestinationPath "." -Force
Rename-Item -Path "node-v20.11.1-win-x64" -NewName "node" -Force
Write-Host "Node.js downloaded and extracted successfully!"
