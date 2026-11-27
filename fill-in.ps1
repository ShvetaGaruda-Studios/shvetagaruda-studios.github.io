<#
Fills in the contact details on every page, and (optionally) points both games at the hosted policies.

  .\fill-in.ps1 -DeveloperName "Your Studio" -SupportEmail "support@example.com"
  .\fill-in.ps1 -DeveloperName "Your Studio" -SupportEmail "support@example.com" -SiteUrl "https://shvetagaruda-studios.github.io/"

-SiteUrl is the address GitHub Pages gives this folder, ending in "/". With it, the script also sets
Config.PRIVACY_URL in both games (Orbitots: Config.kt, Jarboree: MenuScenes.kt) to <SiteUrl>orbitots/privacy/ and <SiteUrl>jarboree/privacy/.
Rebuild both games afterwards.
#>
param(
    [Parameter(Mandatory = $true)][string]$DeveloperName,
    [Parameter(Mandatory = $true)][string]$SupportEmail,
    [string]$SiteUrl = ""
)
$ErrorActionPreference = 'Stop'
$utf8 = New-Object System.Text.UTF8Encoding $false
$here = $PSScriptRoot

if ($SupportEmail -notmatch '^[^@\s]+@[^@\s]+\.[^@\s]+$') { throw "That does not look like an email address: $SupportEmail" }
$name = [System.Net.WebUtility]::HtmlEncode($DeveloperName)
$mail = [System.Net.WebUtility]::HtmlEncode($SupportEmail)

foreach ($f in Get-ChildItem $here -Recurse -Filter *.html) {
    $t = [System.IO.File]::ReadAllText($f.FullName)
    $n = $t.Replace('{{DEVELOPER_NAME}}', $name).Replace('{{SUPPORT_EMAIL}}', $mail)
    if ($n -ne $t) { [System.IO.File]::WriteAllText($f.FullName, $n, $utf8); "filled  $($f.FullName.Substring($here.Length + 1))" }
}
# the Markdown copies of the policies inside each game's docs folder (plain text, no HTML escaping)
foreach ($md in @((Join-Path $here '..\Orbitots\docs\PRIVACY_POLICY.md'), (Join-Path $here '..\Jarboree\docs\PRIVACY_POLICY.md'))) {
    if (-not (Test-Path $md)) { continue }
    $t = [System.IO.File]::ReadAllText($md)
    $n = $t.Replace('{{DEVELOPER_NAME}}', $DeveloperName).Replace('{{SUPPORT_EMAIL}}', $SupportEmail)
    if ($n -ne $t) { [System.IO.File]::WriteAllText($md, $n, $utf8); "filled  $md" }
}

if ($SiteUrl) {
    if ($SiteUrl -notmatch '^https://') { throw "Use the https:// address GitHub Pages shows, for example https://shvetagaruda-studios.github.io/" }
    if (-not $SiteUrl.EndsWith('/')) { $SiteUrl += '/' }
    $games = @(
        @{ Url = "${SiteUrl}orbitots/privacy/"; File = Join-Path $here '..\Orbitots\app\src\main\java\com\orbitots\game\Config.kt' },
        @{ Url = "${SiteUrl}jarboree/privacy/"; File = Join-Path $here '..\Jarboree\app\src\main\java\com\jarboree\game\MenuScenes.kt' }
    )
    foreach ($g in $games) {
        $t = [System.IO.File]::ReadAllText($g.File)
        $n = [regex]::Replace($t, 'const val PRIVACY_URL = "[^"]*"', ('const val PRIVACY_URL = "' + $g.Url + '"'))
        [System.IO.File]::WriteAllText($g.File, $n, $utf8)
        "PRIVACY_URL = $($g.Url)"
    }
    "Now rebuild both games (gradlew bundleRelease) and paste the same two URLs into Play Console."
}

$left = Get-ChildItem $here -Recurse -Filter *.html | Select-String -Pattern '\{\{' -List
if ($left) { "Still unfilled: $($left.Path -join ', ')" } else { "All pages filled in." }
