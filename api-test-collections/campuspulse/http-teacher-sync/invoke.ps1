param([string]$BaseUrl = 'http://127.0.0.1:3000')
try {
    Invoke-WebRequest -Uri "$BaseUrl/api/teacher-sync" -Method Post -ContentType 'application/json' -Body 'not-json' -UseBasicParsing | Out-Null
    throw 'Expected HTTP 400 for malformed JSON.'
} catch {
    $status = [int]$_.Exception.Response.StatusCode
    if ($status -ne 400) { throw "Expected HTTP 400; got HTTP $status" }
    Write-Output "POST /api/teacher-sync (malformed-body check): HTTP $status"
}