$json = Get-Content 'C:\Users\AKSHAY H\OneDrive\Desktop\app_build\pulsechat\render-env.json' -Raw
$headers = @{
    'Authorization' = 'Bearer rnd_ABu2AKetKU4yEl30z3KzZHHX8TCU'
    'Content-Type' = 'application/json'
}
Invoke-RestMethod -Uri 'https://api.render.com/v1/services/srv-d9e54pbtqb8s739qdtq0/env-vars' -Method Put -Headers $headers -Body $json
