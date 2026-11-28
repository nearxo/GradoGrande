$root = "B:\GradoGrande"
$venvActivate = Join-Path $root ".venv\Scripts\Activate.ps1"

$servicios = @(
    @{
        Titulo  = "WebPage (pnpm)"
        Ruta    = Join-Path $root "WebPage"
        Comando = "pnpm run dev"
        UsarVenv = $true
    },
    @{
        Titulo  = "MCP Server"
        Ruta    = Join-Path $root "ArqMultiAgenteBasesDatos\Mcp"
        Comando = "py .\main.py"
        UsarVenv = $true
    },
    @{
        Titulo  = "DataBaseServer"
        Ruta    = Join-Path $root "ArqMultiAgenteBasesDatos\DataBaseServer"
        Comando = "py .\main.py"
        UsarVenv = $true
    }
)

foreach ($s in $servicios) {
    $partes = @()
    $partes += "`$host.UI.RawUI.WindowTitle = '$($s.Titulo)'"
    $partes += "Set-Location -LiteralPath '$($s.Ruta)'"

    if ($s.UsarVenv -and (Test-Path -LiteralPath $venvActivate)) {
        $partes += "& '$venvActivate'"
    }

    $partes += $s.Comando
    $scriptBloque = $partes -join "; "

    Start-Process -FilePath "powershell.exe" -ArgumentList @(
        "-NoExit",
        "-ExecutionPolicy", "Bypass",
        "-Command", $scriptBloque
    )
}