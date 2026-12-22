param([string]$SourceIcon)
$ErrorActionPreference='Stop'
Set-Location "$PSScriptRoot/.."
Add-Type -AssemblyName System.Drawing
if($SourceIcon){
 $img=[Drawing.Image]::FromFile($SourceIcon)
 $sizes=16,24,32,48,64,128,256
 $writer=[IO.BinaryWriter]::new([IO.File]::Create("$PSScriptRoot/Percy.ico"))
 $writer.Write([uint16]0);$writer.Write([uint16]1);$writer.Write([uint16]$sizes.Count)
 $offset=6+16*$sizes.Count
 $data=[IO.MemoryStream]::new()
 foreach($size in $sizes){
  $bmp=[Drawing.Bitmap]::new($size,$size)
  $graphics=[Drawing.Graphics]::FromImage($bmp)
  $graphics.InterpolationMode='HighQualityBicubic'
  $graphics.DrawImage($img,0,0,$size,$size)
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
& "$env:WINDIR/Microsoft.NET/Framework64/v4.0.30319/csc.exe" /nologo /target:winexe /out:Percy.exe /win32icon:packaging\Percy.ico $resources packaging\Percy.cs
if($LASTEXITCODE){throw 'Build failed'}

