param([string]$BaseUrl = 'http://127.0.0.1:3000')
try {
    Invoke-WebRequest -Uri "$BaseUrl/api/state" -Method Put -ContentType 'application/json' -Body '{}' -UseBasicParsing | Out-Null
    throw 'Expected HTTP 400 for an invalid state body.'
} catch {
    $status = [int]$_.Exception.Response.StatusCode
    if ($status -ne 400) { throw "Expected HTTP 400; got HTTP $status" }
    Write-Output "PUT /api/state (invalid-body check): HTTP $status"
}