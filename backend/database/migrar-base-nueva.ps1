# ==============================================================
# migrar-base-nueva.ps1
# Crea una base de datos PostgreSQL NUEVA y ejecuta en orden todas
# las migraciones de backend\database\migrations (0001 ... 00NN).
#
# - Nunca toca una base existente: si el nombre ya existe, se detiene.
# - Pide la contrasena de PostgreSQL una sola vez (no se muestra).
# - Cada archivo se ejecuta con ON_ERROR_STOP: si falla, se registra
#   el error y se continua con el siguiente.
# - Guarda un log con el resultado de cada migracion.
#
# Uso (desde CMD o PowerShell):
#   powershell -ExecutionPolicy Bypass -File backend\database\migrar-base-nueva.ps1
#   powershell -ExecutionPolicy Bypass -File backend\database\migrar-base-nueva.ps1 -Database coffee_flavor_limpia
# ==============================================================

param(
    [string]$Database = "coffee_flavor_limpia",
    [string]$User = "postgres",
    [string]$DbHost = "localhost",
    [int]$Port = 5432,
    [string]$PsqlPath = ""
)

$ErrorActionPreference = "Continue"

# Los .sql estan en UTF-8 (tienen tildes): psql debe leerlos asi
$env:PGCLIENTENCODING = "UTF8"

$migrationsDir = Join-Path $PSScriptRoot "migrations"
$logFile = Join-Path $PSScriptRoot ("migracion-" + $Database + "-" + (Get-Date -Format "yyyyMMdd-HHmmss") + ".log")

function Write-Log([string]$text, [string]$color = "Gray") {
    Write-Host $text -ForegroundColor $color
    Add-Content -Path $logFile -Value $text -Encoding UTF8
}

# --- 1. Validar el nombre de la base ---------------------------
if ($Database -notmatch '^[a-z_][a-z0-9_]*$') {
    Write-Host "Nombre de base invalido: '$Database'. Usa solo minusculas, numeros y guion bajo." -ForegroundColor Red
    exit 1
}

# --- 2. Encontrar psql.exe --------------------------------------
if (-not $PsqlPath) {
    $found = Get-ChildItem "C:\Program Files\PostgreSQL\*\bin\psql.exe" -ErrorAction SilentlyContinue |
        Sort-Object { [int]$_.Directory.Parent.Name } -Descending |
        Select-Object -First 1
    if ($found) { $PsqlPath = $found.FullName }
}
if (-not $PsqlPath -or -not (Test-Path $PsqlPath)) {
    Write-Host "No se encontro psql.exe. Indica la ruta con -PsqlPath." -ForegroundColor Red
    exit 1
}

# --- 3. Listar migraciones en orden -----------------------------
$files = Get-ChildItem -Path $migrationsDir -Filter "*.sql" -File |
    Where-Object { $_.Name -match '^\d{4}_' } |
    Sort-Object Name
if ($files.Count -eq 0) {
    Write-Host "No hay migraciones en $migrationsDir" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "psql:        $PsqlPath"
Write-Host "Servidor:    $User@${DbHost}:$Port"
Write-Host "Base NUEVA:  $Database"
Write-Host "Migraciones: $($files.Count) ($($files[0].Name) ... $($files[-1].Name))"
Write-Host ""

# --- 4. Pedir contrasena una sola vez ---------------------------
$secure = Read-Host "Contrasena del usuario $User" -AsSecureString
$bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
$env:PGPASSWORD = [Runtime.InteropServices.Marshal]::PtrToStringAuto($bstr)
[Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr)

$baseArgs = @("-U", $User, "-h", $DbHost, "-p", "$Port", "-X", "-q")

try {
    # --- 5. Probar conexion -------------------------------------
    $null = & $PsqlPath @baseArgs -d postgres -tAc "SELECT 1" 2>&1
    if ($LASTEXITCODE -ne 0) {
        Write-Host "No se pudo conectar. Revisa la contrasena, el usuario o que PostgreSQL este encendido." -ForegroundColor Red
        exit 1
    }

    # --- 6. Verificar que la base NO exista ---------------------
    $exists = (& $PsqlPath @baseArgs -d postgres -tAc "SELECT 1 FROM pg_database WHERE datname = '$Database'" 2>&1 | Out-String).Trim()
    if ($exists -eq "1") {
        Write-Host "La base '$Database' YA EXISTE. Por seguridad no se toca." -ForegroundColor Red
        Write-Host "Usa otro nombre con -Database, o borrala tu mismo en pgAdmin si de verdad quieres recrearla." -ForegroundColor Yellow
        exit 1
    }

    # --- 7. Crear la base ---------------------------------------
    $out = & $PsqlPath @baseArgs -d postgres -c "CREATE DATABASE $Database ENCODING 'UTF8' TEMPLATE template0" 2>&1 | Out-String
    if ($LASTEXITCODE -ne 0) {
        Write-Host "No se pudo crear la base:" -ForegroundColor Red
        Write-Host $out
        exit 1
    }

    Write-Log "Base '$Database' creada. Inicio: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')" "Green"
    Write-Log ""

    # --- 8. Ejecutar migraciones en orden -----------------------
    $ok = 0
    $failed = @()
    foreach ($f in $files) {
        $out = & $PsqlPath @baseArgs -d $Database -v ON_ERROR_STOP=1 -f $f.FullName 2>&1 | Out-String
        if ($LASTEXITCODE -eq 0) {
            $ok++
            Write-Log ("[OK]    " + $f.Name) "Green"
        } else {
            $failed += $f.Name
            Write-Log ("[ERROR] " + $f.Name) "Red"
            foreach ($line in ($out -split "`r?`n" | Where-Object { $_ -match 'ERROR|DETAIL|HINT' })) {
                Write-Log ("        " + $line.Trim()) "Yellow"
            }
        }
    }

    # --- 9. Resumen ---------------------------------------------
    Write-Log ""
    Write-Log "Resumen: $ok correctas, $($failed.Count) con error, de $($files.Count)." "Cyan"
    if ($failed.Count -gt 0) {
        Write-Log ("Con error: " + ($failed -join ", ")) "Yellow"
        Write-Log "Nota: 0015_insert_user_groups falla en una base vacia (no hay usuarios aun); es esperado." "Yellow"
    }
    Write-Log "Log guardado en: $logFile" "Cyan"
}
finally {
    # No dejar la contrasena en la sesion
    Remove-Item Env:\PGPASSWORD -ErrorAction SilentlyContinue
}
