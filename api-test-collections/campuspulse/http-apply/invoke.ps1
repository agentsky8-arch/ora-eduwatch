param([string]$BaseUrl = 'http://127.0.0.1:3000')
try {
    Invoke-WebRequest -Uri "$BaseUrl/api/apply" -Method Post -ContentType 'application/json' -Body '{}' -UseBasicParsing | Out-Null
    throw 'Expected HTTP 400 for an invalid application body.'
} catch {
    $status = [int]$_.Exception.Response.StatusCode
    if ($status -ne 400) { throw "Expected HTTP 400; got HTTP $status" }
    Write-Output "POST /api/apply (invalid-body check): HTTP $status"
}