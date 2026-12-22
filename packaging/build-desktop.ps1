param([string]$SourceIcon)
$ErrorActionPreference='Stop'
Set-Location "$PSScriptRoot/.."
Add-Type -AssemblyName System.Drawing
if($SourceIcon){
 $img=[Drawing.Image]::FromFile($SourceIcon)
 $sizes=16,24,32,48,64,128,256
 $writer=[IO.BinaryWriter]::new([IO.File]::Create("$PSScriptRoot/Desktop.ico"))
 $writer.Write([uint16]0);$writer.Write([uint16]1);$writer.Write([uint16]$sizes.Count)
 $offset=6+16*$sizes.Count
 $data=[IO.MemoryStream]::new()
 foreach($size in $sizes){
  $bmp=[Drawing.Bitmap]::new($size,$size)
  $graphics=[Drawing.Graphics]::FromImage($bmp)
  $graphics.InterpolationMode='HighQualityBicubic'
  $scale=$size/[Math]::Max($img.Width,$img.Height)
  $w=$img.Width*$scale
  $h=$img.Height*$scale
  $graphics.PixelOffsetMode='HighQuality'
  $graphics.DrawImage($img,[Drawing.RectangleF]::new(($size-$w)/2,($size-$h)/2,$w,$h))
  $png=[IO.MemoryStream]::new()
  $bmp.Save($png,[Drawing.Imaging.ImageFormat]::Png)
  $writer.Write([byte]($size%256));$writer.Write([byte]($size%256));$writer.Write([uint16]0)
  $writer.Write([uint16]1);$writer.Write([uint16]32);$writer.Write([int]$png.Length);$writer.Write([int]$offset)
  $offset+=$png.Length;$png.WriteTo($data)
  $png.Dispose();$graphics.Dispose();$bmp.Dispose()
 }
 $writer.Write($data.ToArray());$writer.Dispose();$data.Dispose();$img.Dispose()
}
$resources=Get-ChildItem ibaila/dist -File | ForEach-Object {"/resource:$($_.FullName),$($_.Name)"}
$sdk='C:\Program Files\Microsoft Visual Studio\2022\Community\Common7\IDE\CommonExtensions\Microsoft\Markdown'
$refs=foreach($name in 'Microsoft.Web.WebView2.Core.dll','Microsoft.Web.WebView2.WinForms.dll'){
 "/reference:$sdk\$name"
 "/resource:$sdk\$name,$name"
}
New-Item -ItemType Directory -Force -Path DesktopApp | Out-Null
& "$env:WINDIR/Microsoft.NET/Framework64/v4.0.30319/csc.exe" /nologo /target:winexe /platform:x64 /out:DesktopApp\Percy.exe /win32icon:packaging\Desktop.ico $resources $refs "/resource:$sdk\runtimes\win-x64\native\WebView2Loader.dll,WebView2Loader.dll" packaging\DesktopPlayer.cs
if($LASTEXITCODE){throw 'Build failed'}
