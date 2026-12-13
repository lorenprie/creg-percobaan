$root = (Resolve-Path -LiteralPath $PSScriptRoot).Path
$listener = [System.Net.HttpListener]::new()
$listener.Prefixes.Add("http://localhost:5500/")

try {
  $listener.Start()
  Write-Host "CREG Gallery berjalan di:"
  Write-Host "http://localhost:5500/index.html"
  Write-Host ""
  Write-Host "Jangan tutup jendela ini selama website digunakan."
  Start-Process "http://localhost:5500/index.html"

  while ($listener.IsListening) {
    $context = $listener.GetContext()
    $relativePath = [Uri]::UnescapeDataString($context.Request.Url.AbsolutePath.TrimStart("/"))
    if ([string]::IsNullOrWhiteSpace($relativePath)) {
      $relativePath = "index.html"
    }

    $filePath = [System.IO.Path]::GetFullPath((Join-Path $root ($relativePath -replace "/", "\")))
    if (-not $filePath.StartsWith($root, [System.StringComparison]::OrdinalIgnoreCase)) {
      $context.Response.StatusCode = 403
    }
    elseif (Test-Path -LiteralPath $filePath -PathType Leaf) {
      $extension = [System.IO.Path]::GetExtension($filePath).ToLowerInvariant()
      $contentTypes = @{
        ".html" = "text/html; charset=utf-8"
        ".css" = "text/css; charset=utf-8"
        ".js" = "text/javascript; charset=utf-8"
        ".json" = "application/json; charset=utf-8"
        ".svg" = "image/svg+xml"
        ".vtt" = "text/vtt; charset=utf-8"
        ".txt" = "text/plain; charset=utf-8"
        ".xml" = "application/xml; charset=utf-8"
      }
      $context.Response.ContentType = if ($contentTypes.ContainsKey($extension)) {
        $contentTypes[$extension]
      } else {
        "application/octet-stream"
      }
      $bytes = [System.IO.File]::ReadAllBytes($filePath)
      $context.Response.StatusCode = 200
      $context.Response.ContentLength64 = $bytes.Length
      $context.Response.OutputStream.Write($bytes, 0, $bytes.Length)
    }
    else {
      $context.Response.StatusCode = 404
    }
    $context.Response.Close()
  }
}
finally {
  if ($listener.IsListening) {
    $listener.Stop()
  }
  $listener.Close()
}
