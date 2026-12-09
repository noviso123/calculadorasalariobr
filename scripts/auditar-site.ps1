# auditar-site.ps1
# Uso (PowerShell):  powershell -ExecutionPolicy Bypass -File .\scripts\auditar-site.ps1
# Gera a pasta .\auditoria-site com paginas.csv e problemas.txt

$ErrorActionPreference = 'Continue'
$base = 'https://calculadorasalariobr.vercel.app'
$out  = Join-Path (Get-Location) 'auditoria-site'
New-Item -ItemType Directory -Force -Path $out | Out-Null
$hdr  = @{ 'User-Agent' = 'Mozilla/5.0 (compatible; AuditoriaSEO/1.0)' }
$problemas = New-Object System.Collections.Generic.List[string]

function Rx([string]$html, [string]$pat) {
    $m = [regex]::Match($html, $pat, 'IgnoreCase,Singleline')
    if ($m.Success) { return $m.Groups[1].Value.Trim() } else { return '' }
}
function Meta([string]$html, [string]$attr, [string]$name) {
    $p1 = '<meta[^>]+' + $attr + '=["'']' + $name + '["''][^>]*content=["'']([^"'']*)["'']'
    $p2 = '<meta[^>]+content=["'']([^"'']*)["''][^>]*' + $attr + '=["'']' + $name + '["'']'
    $v = Rx $html $p1
    if (-not $v) { $v = Rx $html $p2 }
    return $v
}
function FinalUrl($r, [string]$fallback) {
    try {
        if ($r.BaseResponse.ResponseUri) { return $r.BaseResponse.ResponseUri.AbsoluteUri }
        if ($r.BaseResponse.RequestMessage.RequestUri) { return $r.BaseResponse.RequestMessage.RequestUri.AbsoluteUri }
    } catch { }
    return $fallback
}
function Get-Safe([string]$url) {
    try { return Invoke-WebRequest -Uri $url -Headers $hdr -UseBasicParsing -TimeoutSec 40 -ErrorAction Stop }
    catch {
        $code = 0
        try { $code = [int]$_.Exception.Response.StatusCode } catch { }
        return [pscustomobject]@{ StatusCode = $code; Content = ''; Headers = @{}; BaseResponse = $null; Erro = $_.Exception.Message }
    }
}

Write-Host '1/5 Baixando a home e extraindo as rotas...' -ForegroundColor Cyan
$pgHome = Get-Safe $base
if ($pgHome.StatusCode -ne 200) { Write-Host "Home retornou $($pgHome.StatusCode). Abortando." -ForegroundColor Red; exit 1 }

$paths = New-Object System.Collections.Generic.SortedSet[string]
[void]$paths.Add('/')
foreach ($m in [regex]::Matches($pgHome.Content, 'href=["'']((?:https?://(?:www\.)?calculadorasalariobr\.vercel\.app)?/[^"''#?\s]*)["'']', 'IgnoreCase')) {
    $p = $m.Groups[1].Value -replace '^https?://(www\.)?calculadorasalariobr\.vercel\.app', ''
    if ($p -eq '') { $p = '/' }
    if ($p -notmatch '\.(png|jpg|jpeg|webp|svg|ico|css|js|xml|txt|json|pdf)$') { [void]$paths.Add($p) }
}
foreach ($extra in '/sobre', '/politica-privacidade', '/politica-de-cookies', '/termos', '/tabela-inss-irrf') { [void]$paths.Add($extra) }
Write-Host "   Rotas encontradas: $($paths.Count)"

Write-Host '2/5 Auditando cada pagina...' -ForegroundColor Cyan
$rows = @()
$i = 0
foreach ($p in $paths) {
    $i++
    $url = $base + $p
    Write-Host ("   [{0}/{1}] {2}" -f $i, $paths.Count, $p)
    $sw = [Diagnostics.Stopwatch]::StartNew()
    $r = Get-Safe $url
    $sw.Stop()
    $html  = [string]$r.Content
    $title = Rx $html '<title[^>]*>(.*?)</title>'
    $nTit  = [regex]::Matches($html, '<title[\s>]', 'IgnoreCase').Count
    $desc  = Meta $html 'name' 'description'
    $canon = Rx $html '<link[^>]+rel=["'']canonical["''][^>]*href=["'']([^"'']*)["'']'
    $ogT   = Meta $html 'property' 'og:title'
    $ogD   = Meta $html 'property' 'og:description'
    $ogU   = Meta $html 'property' 'og:url'
    $ogI   = Meta $html 'property' 'og:image'
    $lang  = Rx $html '<html[^>]+lang=["'']([^"'']*)["'']'
    $h1    = [regex]::Matches($html, '<h1[\s>]', 'IgnoreCase').Count
    $ld    = [regex]::Matches($html, 'application/ld\+json', 'IgnoreCase').Count
    $txt   = [regex]::Replace($html, '(?is)<(script|style|noscript)[^>]*>.*?</\1>', ' ')
    $txt   = [regex]::Replace($txt, '<[^>]+>', ' ')
    $words = @($txt -split '\s+' | Where-Object { $_ -ne '' }).Count
    $dupBloco = ($html -match 'Erros Comuns a Evitar')
    $mais70   = ($html -match 'Mais de 70|mais de 70')
    $final = FinalUrl $r $url
    $rows += [pscustomobject]@{
        Rota = $p; Status = $r.StatusCode; Ms = $sw.ElapsedMilliseconds; KB = [math]::Round($html.Length / 1024, 1)
        Title = $title; TitleLen = $title.Length; TitleTags = $nTit; DescLen = $desc.Length; Description = $desc
        Canonical = $canon; OgTitle = $ogT; OgDesc = $ogD; OgUrl = $ogU; OgImage = $ogI; Lang = $lang
        H1 = $h1; JsonLd = $ld; Palavras = $words; BlocoGenerico = $dupBloco; Mais70 = $mais70; UrlFinal = $final
    }
    if ($r.StatusCode -ne 200)            { $problemas.Add("[$p] status $($r.StatusCode)") }
    if ($title.Length -lt 30 -or $title.Length -gt 60) { $problemas.Add("[$p] title com $($title.Length) caracteres (ideal 30-60)") }
    if ($nTit -gt 1)                      { $problemas.Add("[$p] $nTit tags <title> no HTML") }
    if ($desc.Length -lt 70 -or $desc.Length -gt 155)  { $problemas.Add("[$p] description com $($desc.Length) caracteres (ideal 70-155)") }
    if (-not $canon)                      { $problemas.Add("[$p] sem canonical") }
    elseif ($canon.TrimEnd('/') -ne $url.TrimEnd('/')) { $problemas.Add("[$p] canonical diferente da URL: $canon") }
    if (-not $ogT)                        { $problemas.Add("[$p] sem og:title") }
    if (-not $ogD)                        { $problemas.Add("[$p] sem og:description") }
    if (-not $ogU)                        { $problemas.Add("[$p] sem og:url") }
    if ($lang -notmatch '^pt')            { $problemas.Add("[$p] html lang = '$lang'") }
    if ($h1 -ne 1)                        { $problemas.Add("[$p] $h1 tags <h1> no HTML inicial (esperado 1)") }
    if ($ld -eq 0)                        { $problemas.Add("[$p] sem JSON-LD") }
    if ($words -lt 300)                   { $problemas.Add("[$p] so $words palavras no HTML inicial") }
    if ($mais70)                          { $problemas.Add("[$p] contem 'Mais de 70'") }
    Start-Sleep -Milliseconds 300
}

Write-Host '3/5 Duplicidades entre paginas...' -ForegroundColor Cyan
foreach ($g in ($rows | Where-Object { $_.Title } | Group-Object Title | Where-Object { $_.Count -gt 1 })) {
    $problemas.Add("TITLE duplicado em $($g.Count) paginas: '$($g.Name)' -> $(($g.Group.Rota) -join ', ')")
}
foreach ($g in ($rows | Where-Object { $_.Description } | Group-Object Description | Where-Object { $_.Count -gt 1 })) {
    $problemas.Add("DESCRIPTION duplicada em $($g.Count) paginas: $(($g.Group.Rota) -join ', ')")
}
$nGen = @($rows | Where-Object { $_.BlocoGenerico }).Count
if ($nGen -gt 1) { $problemas.Add("Bloco generico 'Erros Comuns a Evitar' repetido em $nGen paginas") }
$imgs = @($rows | Where-Object { $_.OgImage } | Group-Object OgImage)
foreach ($g in $imgs) { if ($g.Count -gt 5) { $problemas.Add("Mesma og:image em $($g.Count) paginas: $($g.Name)") } }

Write-Host '4/5 robots.txt, sitemap.xml, redirects, 404 e headers...' -ForegroundColor Cyan
$robots = Get-Safe "$base/robots.txt"
if ($robots.StatusCode -ne 200) { $problemas.Add("robots.txt ausente (status $($robots.StatusCode))") }
elseif ($robots.Content -notmatch '(?i)sitemap:') { $problemas.Add('robots.txt nao referencia o sitemap') }
$sm = Get-Safe "$base/sitemap.xml"
if ($sm.StatusCode -ne 200) { $problemas.Add("sitemap.xml ausente (status $($sm.StatusCode))") }
else {
    $locs = @([regex]::Matches($sm.Content, '<loc>\s*([^<\s]+)\s*</loc>') | ForEach-Object { $_.Groups[1].Value.TrimEnd('/') })
    Write-Host "   sitemap com $($locs.Count) URLs"
    foreach ($p in $paths) { $u = ($base + $p).TrimEnd('/'); if ($locs -notcontains $u) { $problemas.Add("fora do sitemap: $p") } }
    if ($sm.Content -notmatch '<lastmod>') { $problemas.Add('sitemap sem <lastmod>') }
}
$t404 = Get-Safe "$base/pagina-inexistente-teste-12345"
if ($t404.StatusCode -eq 200) { $problemas.Add('soft 404: URL inexistente retorna 200') }
$h = Get-Safe 'http://calculadorasalariobr.vercel.app'
$w = Get-Safe 'https://www.calculadorasalariobr.com.br'
if ((FinalUrl $h '') -notmatch '^https://calculadorasalariobr\.vercel\.app') { $problemas.Add('http:// nao redireciona para https://calculadorasalariobr.vercel.app') }
if ((FinalUrl $w '') -notmatch '^https://calculadorasalariobr\.vercel\.app') { $problemas.Add('www nao redireciona para o dominio canonico') }

Write-Host '5/5 Gravando relatorios...' -ForegroundColor Cyan
$rows | Export-Csv -Path (Join-Path $out 'paginas.csv') -NoTypeInformation -Encoding UTF8
$problemas | Sort-Object | Set-Content -Path (Join-Path $out 'problemas.txt') -Encoding UTF8
Write-Host "Paginas auditadas: $($rows.Count) | Problemas: $($problemas.Count)" -ForegroundColor Yellow
$problemas | Sort-Object | Select-Object -First 40 | ForEach-Object { Write-Host " - $_" }
