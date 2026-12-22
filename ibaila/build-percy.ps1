$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
Add-Type -AssemblyName System.Drawing
$source=[Drawing.Bitmap]::FromFile("$env:USERPROFILE\Pictures\Screenshots\Screenshot 2026-12-22 005553.png")
$icon=[IO.BinaryWriter]::new([IO.File]::Create("$PSScriptRoot\Percy.ico"))
$sizes=16,24,32,48,64,128,256
$icon.Write([int16]0); $icon.Write([int16]1); $icon.Write([int16]$sizes.Count)
$offset=6+16*$sizes.Count
$frames=foreach($size in $sizes){
 $bitmap=[Drawing.Bitmap]::new($size,$size)
 $g=[Drawing.Graphics]::FromImage($bitmap)
 $g.InterpolationMode='HighQualityBicubic'
 $g.PixelOffsetMode='HighQuality'
 $g.DrawImage($source,[Drawing.Rectangle]::new(0,0,$size,$size),11,8,387,387,[Drawing.GraphicsUnit]::Pixel)
 $g.Dispose()
 $stream=[IO.MemoryStream]::new()
 $bitmap.Save($stream,[Drawing.Imaging.ImageFormat]::Png)
 $bitmap.Dispose()
 $icon.Write([byte]($size%256));$icon.Write([byte]($size%256));$icon.Write([int16]0)
 $icon.Write([int16]1);$icon.Write([int16]32);$icon.Write([int]$stream.Length);$icon.Write([int]$offset)
 $offset+=$stream.Length
 $stream
}
foreach($frame in $frames){$icon.Write($frame.ToArray());$frame.Dispose()}
$icon.Dispose();$source.Dispose()
$resources=Get-ChildItem dist -File | ForEach-Object {"/resource:dist\$($_.Name),$($_.Name)"}
& "$env:windir\Microsoft.NET\Framework64\v4.0.30319\csc.exe" /nologo /target:winexe /optimize+ /win32icon:Percy.ico /resource:Percy.ico,favicon.ico /out:Percy.exe @resources Percy.cs
if($LASTEXITCODE){throw 'Compilation failed'}
