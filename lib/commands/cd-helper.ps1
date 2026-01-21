# mg cd helper function for PowerShell
# Add this to your $PROFILE

function mg-cd {
    $dest = mg cd $args[0] 2>$null
    if ($dest -and (Test-Path $dest)) {
        Set-Location $dest
    }
}

# Optional: Set alias
Set-Alias -Name mgcd -Value mg-cd

# Show available repos
function mg-ls {
    mg cd
}
