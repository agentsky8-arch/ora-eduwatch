param([string]$BaseUrl = 'http://127.0.0.1:3000')
$response = Invoke-WebRequest -Uri "$BaseUrl/teacher.webmanifest" -UseBasicParsing
if ($response.StatusCode -ne 200) { throw "Expected HTTP 200; got $($response.StatusCode)" }
Write-Output "GET /teacher.webmanifest: HTTP $($response.StatusCode)"