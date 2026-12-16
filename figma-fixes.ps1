# Run from the repo root:
#   powershell -ExecutionPolicy Bypass -File .\figma-fixes.ps1
# Safe to run twice (it skips files that already contain the marker).

$ErrorActionPreference = 'Stop'
$enc = New-Object System.Text.UTF8Encoding($false)

function Add-Once($path, $marker, $css) {
  if (-not (Test-Path $path)) { Write-Host "MISSING: $path"; return }
  $full = (Resolve-Path $path).Path
  $txt = [IO.File]::ReadAllText($full)
  if ($txt.Contains($marker)) { Write-Host "SKIP (already applied): $path"; return }
  [IO.File]::AppendAllText($full, "`r`n" + $css + "`r`n", $enc)
  Write-Host "UPDATED: $path"
}

$cta = @'
/* FIGMA-MATCH-CTA
   Figma (Dark Theme): box 1056x222 at Left 112 / Top 4446
   text: Left 168 (56 in box), Top 4496, 506x66, Manrope 600 16px / 33px
   button: Left 775.5 (663.5 in box), Top 4508, 350x42, padding 8/16, Manrope 600 15px / 25.41px */
.cta {
  --cta-text-left: 56px;
  --cta-text-width: 506px;
  --cta-button-left: 663.5px;
  --cta-text-size: 16px;
}

.cta__text {
  font-family: 'Manrope', var(--font-body), system-ui, -apple-system, 'Segoe UI', Arial, sans-serif;
  font-weight: 600;
  font-size: 16px;
  line-height: 33px;
  letter-spacing: 0;
}

.cta__button {
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 8px 16px;
  font-family: 'Manrope', var(--font-body), system-ui, -apple-system, 'Segoe UI', Arial, sans-serif;
  font-weight: 600;
  font-size: 15px;
  line-height: 25.41px;
  letter-spacing: 0;
}
'@

$testimonials = @'
/* FIGMA-MATCH-TESTIMONIALS: --space-12 was never defined, so this padding was ignored (12 x 4px = 48px) */
@media (max-width: 768px) {
  .testimonials {
    padding: 48px 0;
  }
}
'@

Add-Once ".\frontend\css\sections\cta.css" "FIGMA-MATCH-CTA" $cta
Add-Once ".\frontend\css\sections\testimonials.css" "FIGMA-MATCH-TESTIMONIALS" $testimonials

Write-Host ""
git diff --stat
