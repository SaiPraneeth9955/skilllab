# Static study boards. Render with PowerShell on Windows.
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
function Ink($hex) { [Drawing.ColorTranslator]::FromHtml("#$hex") }
function Box($x,$y,$w,$h,$color) {
    $brush = [Drawing.SolidBrush]::new((Ink $color))
    $g.FillRectangle($brush,$x,$y,$w,$h)
    $brush.Dispose()
}
function Text($x,$y,$string,$size=17,$color=$ink,$face='Segoe UI',$weight='Regular') {
    $font = [Drawing.Font]::new($face,$size,[Drawing.FontStyle]::$weight,[Drawing.GraphicsUnit]::Pixel)
    $brush = [Drawing.SolidBrush]::new((Ink $color))
    $g.DrawString($string,$font,$brush,[single]$x,[single]$y)
    $font.Dispose()
    $brush.Dispose()
}
function Bold($x,$y,$string,$size=17,$color=$ink) { Text $x $y $string $size $color 'Segoe UI' Bold }
function Button($x,$y,$w,$label,$color=$accent,$fg='FFFFFF') {
    Box $x $y $w 44 $color
    Bold ($x+15) ($y+10) $label 16 $fg
}
function Brand($x,$y) {
    Box $x ($y+5) 9 19 $accent
    Box ($x+12) $y 9 24 $accent
    Box ($x+24) ($y+11) 9 13 $accent
    Bold ($x+42) ($y-5) SkillLab 23
}
function Code($x,$y,$w,$h,$bg,$fg,$mark) {
    Box $x $y $w $h $bg
    Bold ($x+18) ($y+14) 'style.css' 16 $fg
    Text ($x+$w-88) ($y+14) 'Saved' 15 $fg
    $lines = @('.toolbar {','  display: flex;','  gap: 12px;','  align-items: center;','}')
    for($i=0;$i -lt 5;$i++) {
        $lineY = $y+65+32*$i
        Text ($x+16) $lineY ($i+1) 17 $fg Consolas
        Text ($x+54) $lineY $lines[$i] 18 $mark Consolas
    }
}
function Preview($x,$y,$w,$h) {
    Box $x $y $w $h 'FFFFFF'
    Bold ($x+18) ($y+14) 'Preview' 16
    Box ($x+18) ($y+61) ($w-36) ($h-77) 'F1F4F6'
    $center = $y+($h-20)/2
    Button ($x+36) $center 86 'Save' '293A42'
    Button ($x+134) $center 100 'Cancel' 'DCE3E6' '293A42'
}
function Feedback($x,$y,$w) {
    Box $x $y $w 104 $warn
    Bold ($x+16) ($y+12) '1 of 2 checks passed' 17 $errorColor
    Text ($x+16) ($y+43) 'The buttons share a row.' 16
    Text ($x+16) ($y+68) 'Set gap to 16px and check again.' 16
}
function Track($x,$y,$w) {
    Box $x $y $w 5 $border
    Box $x $y ($w/4) 5 $accent
}
function Catalog($x,$y,$w) {
    Bold $x $y 'Learning paths' 22
    Box $x ($y+45) $w 44 'FFFFFF'
    Text ($x+12) ($y+54) 'Search lessons' 16 $muted
    Text $x ($y+105) 'All     HTML     CSS     JavaScript' 16 $muted
    $names = @('HTML','CSS','JavaScript')
    for($i=0;$i -lt 3;$i++) {
        $rowY = $y+154+$i*53
        Box $x ($rowY+37) $w 1 $border
        Bold $x $rowY $names[$i] 17
        Text ($x+$w-58) $rowY ('0 / 4','1 / 4','0 / 4')[$i] 16 $muted
    }
}
function States($x,$y,$w) {
    Box $x $y $w 101 'FFFFFF'
    Bold ($x+16) ($y+12) 'No matching lessons' 17
    Bold ($x+16) ($y+51) 'Clear filters' 16 $accent
    Box $x ($y+116) $w 101 $warn
    Bold ($x+16) ($y+129) 'Save failed' 17 $errorColor
    Text ($x+16) ($y+160) 'Keep editing or retry now.' 15
    Bold ($x+$w-70) ($y+160) 'Retry' 15 $accent
}
foreach ($concept in 'A','B','C') {
    $ink='192A32'; $muted='50616A'; $border='D7DEE1'; $warn='FFF0DE'; $errorColor='8C430F'
    $accent = @{A='006B61'; B='8C3D24'; C='4432B7'}[$concept]
    $paper = @{A='EFF4F3'; B='FAF6EC'; C='F2F1FB'}[$concept]
    $title = @{A='Integrated workspace'; B='Lesson-first reading'; C='Challenge studio'}[$concept]
    $canvas=[Drawing.Bitmap]::new(1950,1130)
    $g=[Drawing.Graphics]::FromImage($canvas)
    $g.TextRenderingHint='AntiAliasGridFit'
    $g.Clear((Ink 'E2E6E7'))
    Bold 32 19 "$concept  /  $title" 26
    Text 1040 27 'Desktop · 1200 px' 16 $muted
    Text 1265 27 'Mobile · 375 px' 16 $muted
    Text 1666 27 'Catalog and recovery' 16 $muted
    Box 32 76 1200 950 $paper
    Box 1265 76 375 790 $paper
    Box 32 76 1200 70 'FFFFFF'
    Brand 56 98
    Brand 1285 98
    Bold 1512 98 'Paths' 16 $accent
    Text 1582 98 '☰' 19
    Text 1050 97 'Guest learner' 17 $muted
    if ($concept -eq 'A') {
        Box 32 146 278 880 'FFFFFF'
        Catalog 54 180 228
        Bold 54 542 'CSS lessons' 19
        Text 54 594 '✓   Selectors' 17 $muted
        Box 44 632 250 44 'DDF2EC'
        Bold 54 641 '02   Flexbox spacing' 17 $accent
        Text 54 700 '03   Grid tracks' 17
        Text 54 753 '04   Responsive layouts' 17
        Text 54 944 '1 of 4 lessons complete' 16 $muted
        Track 54 984 225
        Bold 345 184 'Flexbox spacing' 33
        Text 345 240 'Use a flex row and leave 16px between the two buttons.' 19
        Text 345 284 'Lesson 2 of 4    ·    Beginner    ·    8 min' 16 $muted
        Bold 960 193 '← Previous' 16 $accent
        Bold 1100 193 'Next →' 16 $accent
        Code 345 350 465 476 '17272E' 'CFDCE0' 'A9EBDB'
        Preview 826 350 376 356
        Feedback 826 722 376
        Button 345 854 120 'Run  ▶'
        Button 480 854 108 'Reset' 'FFFFFF' $ink
        Bold 718 866 'Hint 1 of 2' 16 $accent
        Button 1027 854 175 'Check solution'
        Text 345 961 'Tab moves focus out of the editor    ·    Ctrl + Enter runs the preview' 16 $muted
        Bold 1285 161 'Flexbox spacing' 25
        Text 1285 207 'CSS  /  Lesson 2 of 4' 16 $muted
        Track 1285 244 334
        Text 1285 270 'Leave 16px between the buttons.' 16
        Bold 1285 325 'Code' 17 $accent
        Text 1383 325 'Preview' 17
        Text 1498 325 'Lesson' 17
        Code 1285 370 334 247 '17272E' 'CFDCE0' 'A9EBDB'
        Feedback 1285 631 334
        Button 1285 754 91 'Run'
        Button 1386 754 76 'Hint' 'FFFFFF' $ink
        Button 1472 754 147 'Check solution'
        Bold 1285 814 '← Previous' 16 $accent
        Bold 1561 814 'Next →' 16 $accent
    } elseif ($concept -eq 'B') {
        Text 276 98 'Library      /      CSS fundamentals      /      Lesson 2' 17 $muted
        Box 942 146 290 880 'F0EADB'
        Catalog 966 182 238
        Bold 966 540 'In this lesson' 20
        Text 966 588 '1   Space between items' 17 $accent
        Text 966 632 '2   Try it yourself' 17
        Text 966 676 '3   Check your work' 17
        Track 966 765 238
        Text 966 784 '1 of 4 lessons complete' 16 $muted
        Text 96 185 'CSS FUNDAMENTALS     ·     8 MIN' 16 $accent
        Text 92 223 'Flexbox spacing' 46 $ink Georgia
        Text 96 302 'A flex container arranges its children along a line. To spread the' 21
        Text 96 337 'buttons apart, set a gap on the parent. The spacing stays between' 21
        Text 96 372 'the buttons, leaving the outer edges flush with the toolbar.' 21
        Text 96 449 'Try it yourself' 28 $ink Georgia
        Text 96 502 'Give the two buttons a 16px gap. Run your CSS to see the change.' 19
        Code 96 561 418 237 'EFE9DB' $muted '77311D'
        Preview 530 561 364 237
        Feedback 96 813 418
        Button 530 813 100 'Run'
        Button 640 813 90 'Hint' 'FFFFFF' $ink
        Button 740 813 154 'Check solution'
        Bold 96 967 '← Selectors' 16 $accent
        Bold 772 967 'Grid tracks →' 16 $accent
        Text 1285 165 'CSS    /    Lesson 2 of 4' 16 $accent
        Track 1285 201 335
        Text 1285 231 'Flexbox spacing' 32 $ink Georgia
        Text 1285 299 'To spread the buttons apart, set a gap' 17
        Text 1285 329 'on the parent. The space stays between' 17
        Text 1285 359 'the buttons, leaving the edges flush.' 17
        Bold 1285 418 'Try it yourself' 21
        Text 1285 462 'Give the buttons a 16px gap.' 17
        Code 1285 504 335 225 'EFE9DB' $muted '77311D'
        Button 1285 754 157 'Run & preview'
        Bold 1480 764 'Show hint' 16 $accent
        Bold 1285 814 '← Selectors' 16 $accent
        Bold 1515 814 'Grid tracks →' 16 $accent
    } else {
        Bold 271 97 'Challenges' 17 $accent
        Text 430 97 'Learning paths' 17
        Text 843 97 'CSS   1 / 4' 17 $muted
        Track 933 106 85
        Box 32 146 1200 130 '232040'
        Bold 60 168 'Build a toolbar' 30 'FFFFFF'
        Text 60 215 'CSS    /    Flexbox spacing    /    8 min' 17 'DBD7FF'
        Button 863 188 155 'Read lesson' 'FFFFFF' $accent
        Button 1032 188 173 'Check solution' '6755DF'
        Code 32 276 680 633 '16152A' 'D8D6F3' 'C1BCFF'
        Preview 712 276 520 330
        Box 712 606 520 303 'FFFFFF'
        Bold 738 640 'Requirements' 20
        Text 738 688 '✓   Place the buttons in one row.' 18 '006B61'
        Bold 738 736 '○   Leave a 16px gap.' 18 $errorColor
        Text 757 775 'Current spacing is 12px. Try changing gap.' 17
        Bold 757 832 'Show hint' 16 $accent
        Button 57 934 110 'Run'
        Button 180 934 100 'Reset' 'FFFFFF' $ink
        Text 721 947 '← Selectors' 17 $muted
        Bold 1069 947 'Grid tracks →' 17 $accent
        Bold 1285 165 'Build a toolbar' 26
        Text 1285 212 'CSS   /   1 of 4 complete' 16 $muted
        Track 1285 251 335
        Bold 1285 282 'Task' 17 $accent
        Text 1380 282 'Code' 17
        Text 1478 282 'Preview' 17
        Preview 1285 325 335 187
        Feedback 1285 528 335
        Bold 1285 664 'Show hint' 16 $accent
        Bold 1503 664 'Read lesson' 16 $accent
        Button 1285 725 335 'Edit CSS'
        Bold 1285 804 '← Selectors' 16 $accent
        Bold 1515 804 'Grid tracks →' 16 $accent
    }
    Box 1664 76 262 382 $paper
    Catalog 1680 101 230
    States 1664 480 262
    Box 1664 720 262 146 'FFFFFF'
    Bold 1678 738 'Connection lost' 17 $errorColor
    Text 1678 778 'Draft saved on this device.' 15
    Bold 1678 816 'Reconnect' 16 $accent
    $g.Dispose()
    $canvas.Save("$PSScriptRoot/$concept.png")
    $canvas.Dispose()
}
