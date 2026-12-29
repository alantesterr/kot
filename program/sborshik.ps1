# Программа «Сборщик» для сайта: оценки из Platonus + расписание со ссылками из Timetable.
# Всё в одном окне: вход, подключение кнопок сайта, выбор браузера, «Собрать всё и передать на сайт».
# Запуск: двойной щелчок по Sborshik.vbs

param(
    [string]$TestJournal,   # только для проверки: показать сохранённый journal.json
    [switch]$Auto,          # запуск кнопкой с сайта: получить оценки, отдать сайту и закрыться
    [switch]$Schedule,      # вместе с -Auto: вместо оценок взять расписание с timetable.kgu.kz
    [switch]$All,           # вместе с -Auto: оценки, расписание и файлы курсов за один вход
    [string]$Key,           # одноразовый ключ, который дал сайт
    [string]$Want,          # тихое автообновление: g оценки и GPA, s расписание, f файлы
    [switch]$Quiet,         # совсем без окон
    [switch]$Files          # вместе с -Auto: скачать файлы курсов из учебной аудитории Platonus
)

$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
Add-Type -AssemblyName System.Windows.Forms, System.Drawing, Microsoft.VisualBasic
[Windows.Forms.Application]::EnableVisualStyles()
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12

$Base     = 'https://platonus.kgu.kz'
$TtBase       = 'https://timetable.kgu.kz'
$SiteUrl  = 'https://alantesterr.github.io/kot/'
$Here     = Split-Path -Parent $MyInvocation.MyCommand.Path
$cfgPath  = Join-Path $Here 'config.json'
$Launcher = Join-Path $Here 'Sborshik.vbs'
$NetRx    = '\(50[234]\)|шлюз|недоступ|тайм-?аут|timed out|соедин|connect|resolve|разреш'

# ---------- настройки: логины, зашифрованные пароли, браузер ----------
# Пароли шифруются средствами Windows: расшифровать можно только под вашей учётной записью на этом ПК.
function Load-Config {
    if (Test-Path $cfgPath) { try { return (Get-Content $cfgPath -Raw -Encoding UTF8 | ConvertFrom-Json) } catch {} }
    [pscustomobject]@{ login = '' }
}
function Write-Config($o) { [IO.File]::WriteAllText($cfgPath, (([pscustomobject]$o) | ConvertTo-Json), (New-Object Text.UTF8Encoding($false))) }
function Protect($pw) { ConvertTo-SecureString $pw -AsPlainText -Force | ConvertFrom-SecureString }
function Unprotect($enc) {
    if (-not $enc) { return '' }
    try {
        $sec = ConvertTo-SecureString $enc
        [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($sec))
    } catch { '' }
}
# Логин и пароль для Platonus и для Timetable (по умолчанию — одни и те же)
function Get-Creds($c) {
    $pl = @{ login = [string]$c.login; pw = (Unprotect $c.savedPassword) }
    $tt = $pl
    if ($c.ttSame -eq $false) { $tt = @{ login = [string]$c.ttLogin; pw = (Unprotect $c.ttSavedPassword) } }
    @{ pl = $pl; tt = $tt }
}

# ---------- работа с сайтами ----------
function Read-Utf8($resp) {
    $ms = New-Object IO.MemoryStream
    $resp.RawContentStream.Position = 0
    $resp.RawContentStream.CopyTo($ms)
    [Text.Encoding]::UTF8.GetString($ms.ToArray()).TrimStart([char]0xFEFF)
}
function Get-Text($url) {
    Read-Utf8 (Invoke-WebRequest -UseBasicParsing -WebSession $script:Web -Headers $script:Auth $url)
}
function Post-Json($url, $obj) {
    $bytes = [Text.Encoding]::UTF8.GetBytes(($obj | ConvertTo-Json -Compress))
    try {
        $r = Invoke-WebRequest -UseBasicParsing -WebSession $script:Web -Method Post -Uri $url `
             -ContentType 'application/json; charset=UTF-8' -Headers @{ language = '1' } -Body $bytes
        return ((Read-Utf8 $r) | ConvertFrom-Json)
    } catch {
        $msg = $_.ErrorDetails.Message
        if ($msg) { try { return ($msg | ConvertFrom-Json) } catch {} }
        throw
    }
}
function Json-Array($text) { @(($text | ConvertFrom-Json) | ForEach-Object { $_ }) }

function Clean-Name($n) { ($n -replace '\(_[^)]*\)\s*$', '').Trim() }
function Lesson-Type($n) {
    $suffix = ($n.Trim() -split '-')[-1]
    switch -Regex ($suffix) {
        '^Lab$' { 'Лабораторная' }
        '^L$'   { 'Лекция' }
        '^(P|S)$' { 'Практика' }
        '^SRO|^SRS' { 'СРО' }
        default { $n.Trim() }
    }
}
function Fmt($v) {
    if ($v -is [double] -or $v -is [decimal] -or $v -is [int]) {
        if ([math]::Floor($v) -eq $v) { return ([int]$v).ToString() }
        return ([double]$v).ToString('0.##', [Globalization.CultureInfo]::InvariantCulture)
    }
    "$v"
}
function Friendly($msg, $site) {
    if ($msg -match $NetRx) {
        if ($site -eq 'pl') { return 'Platonus сейчас не отвечает. Обычно он не работает ночью — примерно с 23:00 до 7:00.' }
        return 'Timetable сейчас не отвечает. Попробуйте позже.'
    }
    $msg
}

# ---------- откат: не чаще 1 входа в минуту на каждый сайт (защита от блокировки) ----------
$CoolSec    = 60
$lastPath   = Join-Path $Here 'last-run.txt'
$ttLastPath = Join-Path $Here 'last-run-tt.txt'
function Cooldown-Left([string]$path = $lastPath) {
    try {
        $t = [long](Get-Content $path -Raw -ErrorAction Stop).Trim()
        $left = $CoolSec - ([DateTime]::UtcNow - [DateTime]::FromBinary($t)).TotalSeconds
        if ($left -gt 0) { return [int][math]::Ceiling($left) }
    } catch {}
    0
}
function Mark-Run([string]$path = $lastPath) { [IO.File]::WriteAllText($path, [string][DateTime]::UtcNow.ToBinary()) }

# ---------- Platonus: оценки ----------
function Login-Platonus($login, $password) {
    Invoke-WebRequest -UseBasicParsing "$Base/" -SessionVariable Web | Out-Null
    $script:Web = $Web
    $resp = Post-Json "$Base/rest/api/login" @{ login = $login; iin = $null; icNumber = $null; password = $password }
    if ($resp.login_status -eq 'verificationCode') {
        if ($Quiet) { throw 'просит код из письма. Нажми на сайте «Забрать» и введи его' }
        $code = [Microsoft.VisualBasic.Interaction]::InputBox("На почту $($resp.email) отправлен код подтверждения. Введите 6 цифр:", 'Код подтверждения', '')
        if (-not $code) { throw 'Вход отменён: код не введён.' }
        $resp = Post-Json "$Base/rest/api/verifyCode" @{ challengeId = $resp.challengeId; code = $code.Trim() }
    }
    if ($resp.login_status -ne 'success') { throw "Не удалось войти: $($resp.message)" }
    $script:Auth = @{ token = $resp.auth_token; sid = $resp.sid; language = '1' }
    Invoke-WebRequest -UseBasicParsing -WebSession $script:Web -Headers $script:Auth "$Base/login" | Out-Null
}

# Возвращает: Info (год/период), Summary (по предметам), Current (все текущие оценки)
function Build-Result($subjects, $marksBySubject, $year, $term) {
    $examNames = New-Object System.Collections.Generic.List[string]
    foreach ($subj in $subjects) { foreach ($e in @($subj.exams)) { if ($e.name -and -not $examNames.Contains($e.name)) { $examNames.Add($e.name) } } }

    $summary = @(); $current = @()
    foreach ($subj in $subjects) {
        $name = Clean-Name $subj.subjectName
        $row = [ordered]@{ 'Предмет' = $name }
        foreach ($n in $examNames) {
            $e = @($subj.exams) | Where-Object { $_.name -eq $n } | Select-Object -First 1
            $row[$n] = if ($e -and $e.mark -ne $null) { [string]$e.mark } else { '' }
        }
        $row['Преподаватель'] = $subj.tutorList
        $summary += [pscustomobject]$row

        $list = @()
        foreach ($ct in @($marksBySubject[[string]$subj.subjectID])) {
            if (-not $ct) { continue }
            foreach ($mProp in $ct.Marks.PSObject.Properties) {
                foreach ($dProp in $mProp.Value.Marks.PSObject.Properties) {
                    foreach ($m in @($dProp.Value)) {
                        if (-not ($m.MarkType -eq 1 -or $m.MarkType -eq 17 -or $m.MarkType -ge 100)) { continue }
                        $useName = $m.MarkType -ge 100 -or (($m.Mark -eq -1 -or $m.AddMarkTypeID -ne 0) -and $m.MarkName)
                        $val = if ($useName) { $m.MarkName } elseif ($m.Mark -eq -3) { 'т' } else { Fmt $m.Mark }
                        $d = $m.MarkDate
                        $list += [pscustomobject]([ordered]@{
                            'Предмет'     = $name
                            'Вид занятия' = Lesson-Type $ct.Name
                            'Дата'        = (Get-Date -Year $d.Year -Month $d.Month -Day $d.Day).Date
                            'Оценка'      = [string]$val
                        })
                    }
                }
            }
        }
        $current += @($list | Sort-Object 'Дата')
    }
    [pscustomobject]@{ Year = $year; Term = $term; Taken = Get-Date; Summary = $summary; Current = $current }
}

function Fetch-Grades($login, $password, $status) {
    $left = Cooldown-Left
    if ($left -gt 0) { throw "Откат: ещё $left сек. Обновлять из Platonus можно не чаще раза в минуту — это защита от блокировки." }
    Mark-Run
    $status.Invoke('Вход на platonus.kgu.kz...')
    Login-Platonus $login $password
    $status.Invoke('Открываю журнал оценок...')
    $html = Get-Text "$Base/student_register"
    $studentID = [regex]::Match($html, 'name="studentID"\s+value="(\d+)"').Groups[1].Value
    $sel = { param($name)
        $s = [regex]::Match($html, "(?is)<select[^>]*name=""$name""[^>]*>(.*?)</select>").Groups[1].Value
        [regex]::Match($s, '(?i)VALUE="(-?\d+)"\s*selected').Groups[1].Value }
    $year = & $sel 'year'; $term = & $sel 'term'
    if (-not $studentID -or -not $year -or -not $term) { throw 'Не удалось определить студента или семестр на странице журнала.' }
    Update-Calendar $status

    $subjects = Json-Array (Get-Text "$Base/journal/$year/$term/$studentID")
    $marks = @{}
    $i = 0
    foreach ($subj in $subjects) {
        $i++; $status.Invoke("Загружаю текущие оценки ($i из $($subjects.Count))...")
        try { $marks[[string]$subj.subjectID] = Json-Array (Get-Text "$Base/subject/$year/$term/$($subj.subjectID)/$studentID`?queryID=$($subj.queryID)") }
        catch { $marks[[string]$subj.subjectID] = @() }
    }
    $status.Invoke('Беру транскрипт и GPA...')
    $script:Trn = $null; try { $script:Trn = Fetch-Transcript $studentID } catch {}
    $script:Plan = @(); try { $script:Plan = Fetch-Plan $studentID $year $term $subjects } catch {}
    Build-Result $subjects $marks $year $term
}

# ---------- Учебная аудитория: файлы курсов текущего семестра ----------
# Platonus → «Учебная аудитория»: у каждого предмета отдельные аудитории для лекций, практики,
# лабораторных и СРС. В них часто лежат одни и те же файлы. Программа скачивает всё,
# сравнивает файлы по содержимому (SHA-256) и хранит одинаковые один раз, с пометкой, в каких разделах файл лежит.
# Результат — папка «Файлы курсов» рядом с программой: <Предмет>\<файл> и список studyplay-files.json.
# На сайте: Папки → предмет → Файлы → «Файлы из Platonus» → выбрать эту папку.
$FilesDir = Join-Path $Here 'Файлы курсов'
$FilesIndexName = 'studyplay-files.json'
function Section-Name($t) {
    $t = [string]$t
    if ($t -match '^Лекц') { return 'Лекции' }
    if ($t -match '^Практики') { return 'Практика' }
    if ($t -match '^Лаборат') { return 'Лабораторные' }
    if ($t -match '^Самостоят') { return 'СРС' }
    $t
}
function Safe-FileName($n) {
    $n = ([string]$n -replace '[\\/:*?"<>|\x00-\x1f]+', '_').Trim().TrimEnd('.', ' ')
    if (-not $n) { $n = 'file' }
    if ($n.Length -gt 120) { $ext = [IO.Path]::GetExtension($n); $n = $n.Substring(0, 120 - $ext.Length).TrimEnd() + $ext }
    $n
}
function Get-AuthJson($url) { Parse-Json (Get-Text $url) }
# ConvertFrom-Json в Windows PowerShell 5.1 падает на больших ответах и на ключах, которые отличаются
# только регистром букв; тогда разбираем запасным способом (словари — к ним тоже можно обращаться через точку)
function Parse-Json($text) {
    try { return ($text | ConvertFrom-Json) } catch {
        Add-Type -AssemblyName System.Web.Extensions
        $js = New-Object Web.Script.Serialization.JavaScriptSerializer; $js.MaxJsonLength = [int]::MaxValue; $js.RecursionLimit = 200
        return $js.DeserializeObject($text)
    }
}
function Post-AuthJson($url, $obj) {
    $bytes = [Text.Encoding]::UTF8.GetBytes(($obj | ConvertTo-Json -Compress))
    $r = Invoke-WebRequest -UseBasicParsing -WebSession $script:Web -Method Post -Uri $url -ContentType 'application/json; charset=UTF-8' -Headers $script:Auth -Body $bytes
    (Read-Utf8 $r) | ConvertFrom-Json
}
# Аудитория — как её открывает страница Platonus (v7): с теми же заголовками, что у браузера
$BrowserUa = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'
function Get-RoomInfo($roomID, $term) {
    $h = @{}; foreach ($k in $script:Auth.Keys) { $h[$k] = $script:Auth[$k] }
    $h['Accept'] = 'application/json, text/plain, */*'
    # страница v7 шлёт язык в Accept-Language (не в «language»); без него сервер отвечает «Ошибка сервера»
    $h['Accept-Language'] = 'ru'
    $r = Invoke-WebRequest -UseBasicParsing -Headers $h -UserAgent $BrowserUa -ContentType 'application/json' `
         -Uri "$Base/rest/study_room/roomInfo/$roomID/$term"
    Parse-Json (Read-Utf8 $r)
}
function Room-Error($e) {
    $m = $e.Exception.Message
    $body = [string]$e.ErrorDetails.Message
    if ($body) { $body = ($body -replace '<[^>]+>', ' ' -replace '\s+', ' ').Trim(); if ($body.Length -gt 160) { $body = $body.Substring(0, 160) + '…' }; $m += " — $body" }
    $m
}
# Файлы — только с токеном, БЕЗ cookie: cookie программы (полученная до входа) у Platonus «гостевая»,
# с ней /umk отвечает пустым файлом; браузер так и проверен — с одним токеном файл приходит целиком
function Download-File($u, $dst) {
    Invoke-WebRequest -UseBasicParsing -Headers $script:Auth -UserAgent $BrowserUa -Uri ($Base + $u) -OutFile $dst
}
# Ссылки на файлы одной аудитории: УМК преподавателя, ресурсы учебных кейсов, файлы силлабуса
function Room-Files($info) {
    $out = @()
    foreach ($u in @($info.umk)) {
        if (-not $u) { continue }
        $url = if ($u.tutorFileUUID) { "/upload?uuidFileId=$($u.tutorFileUUID)" } elseif ($u.tutorFileID) { "/umk?id=$($u.tutorFileID)&download=true" } else { $null }
        if ($url) { $out += @{ url = $url; name = [string]$u.fileName; title = [string]$u.name; tutor = [string]$u.tutorName } }
    }
    foreach ($c in @($info.cases)) {
        if (-not $c) { continue }
        foreach ($x in @($c.resources) + @($c.lectures)) {
            if (-not $x -or -not $x.uuidFileId) { continue }
            $out += @{ url = "/upload?uuidFileId=$($x.uuidFileId)"; name = [string]$x.fileName; title = [string]$x.name; tutor = '' }
        }
    }
    foreach ($x in @($info.brief.syllabusFiles)) {
        if (-not $x) { continue }
        $uu = if ($x.uuidFileId) { $x.uuidFileId } elseif ($x.fileUUID) { $x.fileUUID } else { $null }
        if ($uu) { $out += @{ url = "/upload?uuidFileId=$uu"; name = [string]$(if ($x.fileName) { $x.fileName } else { $x.name }); title = 'Силлабус'; tutor = '' } }
    }
    $out
}
function Fetch-CourseFiles($login, $password, $status, [switch]$Reuse) {
    if (-not ($Reuse -and $script:Auth)) {
        $left = Cooldown-Left
        if ($left -gt 0) { throw "Откат: ещё $left сек. Входить в Platonus можно не чаще раза в минуту — это защита от блокировки." }
        Mark-Run
        $status.Invoke('Вход на platonus.kgu.kz...')
        Login-Platonus $login $password
    }
    $status.Invoke('Учебная аудитория: текущий семестр...')
    $year = (Get-AuthJson "$Base/rest/common/currentStudyYear").currentYear
    $term = (Get-AuthJson "$Base/rest/common/currentTerm/ru").currentTerm
    if (-not $year -or -not $term) { throw 'Не удалось узнать текущий учебный год и семестр.' }
    $rooms = @((Post-AuthJson "$Base/rest/study_room/list/ru" @{ year = [int]$year; term = [int]$term; groupTypeID = 0 }).list)
    # страница «Учебная аудитория» перед открытием аудиторий делает эти запросы — повторяем (ошибки не важны)
    foreach ($u in '/rest/study_room/terms/ru', '/rest/study_room/status/ru/0/0', '/rest/study_room/hastesting', '/rest/study_room/showtutor', '/rest/study_room/person') {
        try { [void](Get-Text "$Base$u") } catch {}
    }

    # 1. все ссылки на файлы: предмет + раздел
    $refs = @(); $subjects = [ordered]@{}; $i = 0; $roomErrors = @(); $roomOk = 0; $relogged = $false
    foreach ($r in $rooms) {
        $i++; $status.Invoke("Учебная аудитория: предметы ($i из $($rooms.Count))...")
        $subj = Clean-Name $r.attributes.subject
        $code = [regex]::Match([string]$r.attributes.subject, '\((_[^)]*)\)\s*$').Groups[1].Value
        $sec = Section-Name $r.attributes.groupType
        if (-not $subjects.Contains($subj)) { $subjects[$subj] = [ordered]@{ name = $subj; code = $code; sections = @() } }
        $so = $subjects[$subj]; if (@($so['sections']) -notcontains $sec) { $so['sections'] = @($so['sections']) + $sec }
        $info = $null; $why = ''
        foreach ($t in @([string]$r.attributes.term, [string]$term, '1') | Select-Object -Unique) {
            if (-not $t) { continue }
            try { $info = Get-RoomInfo $r.roomID $t; break } catch {
                $why = Room-Error $_
                # сессия оборвалась (например, вход с другого устройства) — входим заново один раз
                if ($why -match '\(401\)' -and -not $relogged) { $relogged = $true; try { Login-Platonus $login $password; $info = Get-RoomInfo $r.roomID $t; break } catch { $why = Room-Error $_ } }
                Start-Sleep -Milliseconds 400
            }
        }
        if (-not $info) { $roomErrors += "$subj / $sec`: $why"; continue }
        $roomOk++
        foreach ($f in @(Room-Files $info)) { $f.subject = $subj; $f.section = $sec; $refs += $f }
    }

    if ($rooms.Count -and -not $roomOk) { throw "Не открылась ни одна учебная аудитория (из $($rooms.Count)). $($roomErrors[0])" }
    # 2. прошлый раз: что уже скачано (по ссылке) — не качаем заново
    if (-not (Test-Path $FilesDir)) { New-Item -ItemType Directory -Path $FilesDir | Out-Null }
    $tmp = Join-Path $FilesDir '.tmp'
    if (Test-Path $tmp) { Remove-Item $tmp -Recurse -Force }
    New-Item -ItemType Directory -Path $tmp | Out-Null
    $prev = $null; $prevPath = Join-Path $FilesDir $FilesIndexName
    if (Test-Path $prevPath) { try { $prev = Parse-Json ([IO.File]::ReadAllText($prevPath, [Text.Encoding]::UTF8)) } catch {} }
    $cache = @{}
    foreach ($pf in @($prev.files)) {
        if (-not $pf -or -not ([long]$pf.size -gt 0)) { continue }   # пустые (неудачные) файлы не берём из прошлого раза
        $full = Join-Path $FilesDir ($pf.path -replace '/', '\')
        if (Test-Path -LiteralPath $full) { foreach ($u in @($pf.src)) { $cache[[string]$u] = @{ hash = [string]$pf.sha256; full = $full } } }
    }

    # 3. каждую ссылку — один раз; содержимое → SHA-256; одинаковое содержимое = один файл
    $urls = @($refs | ForEach-Object { $_.url } | Select-Object -Unique)
    $hashOf = @{}; $staged = @{}; $errors = @(); $i = 0
    foreach ($u in $urls) {
        $i++; $status.Invoke("Скачиваю файлы ($i из $($urls.Count))...")
        $c = $cache[$u]
        if ($c -and $c.hash) {
            $hashOf[$u] = $c.hash
            if (-not $staged[$c.hash]) { $dst = Join-Path $tmp $c.hash; Copy-Item -LiteralPath $c.full -Destination $dst; $staged[$c.hash] = $dst }
            continue
        }
        $dst = Join-Path $tmp ('dl-' + $i)
        $ok = $false
        for ($try = 0; $try -lt 3 -and -not $ok; $try++) {
            try {
                Download-File $u $dst
                # пустой ответ — это не файл (Platonus так отвечает без нужной сессии)
                if ((Get-Item -LiteralPath $dst).Length -gt 0) { $ok = $true } else { Remove-Item -LiteralPath $dst -Force; Start-Sleep -Milliseconds 800 }
            } catch { Start-Sleep -Milliseconds 800 }
        }
        if (-not $ok) { $errors += $u; continue }
        $h = (Get-FileHash -LiteralPath $dst -Algorithm SHA256).Hash.ToLower()
        $hashOf[$u] = $h
        if ($staged[$h]) { Remove-Item -LiteralPath $dst -Force } else { $final = Join-Path $tmp $h; Move-Item -LiteralPath $dst -Destination $final; $staged[$h] = $final }
    }

    # 4. файлы по предметам: один файл = предмет + содержимое; разделы и названия собираем вместе
    $files = [ordered]@{}
    foreach ($f in $refs) {
        $h = $hashOf[$f.url]; if (-not $h) { continue }
        $k = $f.subject + '|' + $h
        if (-not $files.Contains($k)) { $files[$k] = [ordered]@{ subject = $f.subject; name = $f.name; sha256 = $h; sections = @(); titles = @(); tutors = @(); src = @() } }
        $e = $files[$k]
        if (@($e['sections']) -notcontains $f.section) { $e['sections'] = @($e['sections']) + $f.section }
        if ($f.title -and @($e['titles']) -notcontains $f.title) { $e['titles'] = @($e['titles']) + $f.title }
        if ($f.tutor -and @($e['tutors']) -notcontains $f.tutor) { $e['tutors'] = @($e['tutors']) + $f.tutor }
        if (@($e['src']) -notcontains $f.url) { $e['src'] = @($e['src']) + $f.url }
    }

    # 5. что было в прошлый раз: когда файл впервые появился; файлы, которых больше нет в Platonus, НЕ удаляем —
    #    они остаются в папке с пометкой gone (преподаватель убрал — у нас остаётся; удалить можно только самому)
    $now = (Get-Date).ToString('yyyy-MM-ddTHH:mm:ss')
    $prevFirst = @{}; $kept = @(); $hadPrev = [bool]$prev
    foreach ($pf in @($prev.files)) {
        if (-not $pf -or -not $pf.path -or -not ([long]$pf.size -gt 0)) { continue }
        $k = [string]$pf.subject + '|' + [string]$pf.sha256
        $prevFirst[$k] = $(if ($pf.first) { [string]$pf.first } else { [string]$prev.taken })
        if ($files.Contains($k)) { continue }
        $full = Join-Path $FilesDir ($pf.path -replace '/', '\')
        if (-not (Test-Path -LiteralPath $full)) { continue }        # сам удалил из папки — значит, не нужен
        $g = [ordered]@{}; foreach ($n in 'subject','name','sha256','sections','titles','tutors','src','path','size','first') { $g[$n] = $pf.$n }
        $g['sections'] = @($pf.sections); $g['titles'] = @($pf.titles); $g['tutors'] = @($pf.tutors); $g['src'] = @($pf.src)
        $g['gone'] = $(if ($pf.gone) { [string]$pf.gone } else { $now })
        $kept += $g
    }
    # старые файлы программы (кроме сохранённых) убираем, текущие раскладываем: <Предмет>\<имя>; разные с одним именем — «имя (2)»
    $keptPath = @{}; foreach ($g in $kept) { $keptPath[([string]$g['path']).ToLower()] = 1 }
    foreach ($pf in @($prev.files)) { if ($pf -and $pf.path -and -not $keptPath[([string]$pf.path).ToLower()]) { $full = Join-Path $FilesDir ($pf.path -replace '/', '\'); if (Test-Path -LiteralPath $full) { Remove-Item -LiteralPath $full -Force } } }
    $used = @{}; $list = @(); $newOnes = @()
    foreach ($g in $kept) { $used[([string]$g['path']).ToLower()] = 1 }
    foreach ($e in $files.Values) {
        $k = $e.subject + '|' + $e.sha256
        if ($prevFirst.ContainsKey($k)) { $e['first'] = $prevFirst[$k] } else { $e['first'] = $now; if ($hadPrev) { $newOnes += $e } }
        $dir = Safe-FileName $e.subject
        $nm = Safe-FileName $e.name
        $base = [IO.Path]::GetFileNameWithoutExtension($nm); $ext = [IO.Path]::GetExtension($nm); $n = 1
        while ($used[($dir + '/' + $nm).ToLower()]) { $n++; $nm = "$base ($n)$ext" }
        $used[($dir + '/' + $nm).ToLower()] = 1
        $full = Join-Path (Join-Path $FilesDir $dir) $nm
        if (-not (Test-Path -LiteralPath (Split-Path $full))) { New-Item -ItemType Directory -Path (Split-Path $full) | Out-Null }
        Copy-Item -LiteralPath $staged[$e.sha256] -Destination $full -Force
        $e['name'] = $nm; $e['path'] = "$dir/$nm"; $e['size'] = (Get-Item -LiteralPath $full).Length
        $list += $e
    }
    $list += $kept
    $total = [long]0; foreach ($e in $list) { $total += [long]$e['size'] }
    Remove-Item $tmp -Recurse -Force
    # пустые папки предметов (файлы оттуда убрали) — удаляем
    foreach ($d in @(Get-ChildItem -LiteralPath $FilesDir -Directory)) { if (-not (Get-ChildItem -LiteralPath $d.FullName -Force)) { Remove-Item -LiteralPath $d.FullName } }

    $index = [ordered]@{
        format = 'studyplay-files'; version = 1
        taken = $now; year = [string]$year; term = [string]$term
        subjects = @($subjects.Values); files = @($list)
        stats = [ordered]@{ rooms = $rooms.Count; refs = $refs.Count; links = $urls.Count; files = $list.Count; failed = $errors.Count; added = $newOnes.Count; gone = $kept.Count; firstRun = -not $hadPrev; roomsOk = $roomOk; roomErrors = @($roomErrors | Select-Object -First 5) }
    }
    [IO.File]::WriteAllText($prevPath, ($index | ConvertTo-Json -Depth 6), (New-Object Text.UTF8Encoding($false)))
    [pscustomobject]@{ Dir = $FilesDir; Files = $list.Count; Refs = $refs.Count; Subjects = $subjects.Count; Failed = $errors.Count; Size = $total
        Added = $newOnes.Count; Gone = $kept.Count; AddedNames = @($newOnes | Select-Object -First 8 | ForEach-Object { "$($_.subject): $($_.name)" }) }
}

# ---------- академический календарь (platonus.kgu.kz/calendarview) ----------
# Семестры, РК, сессии, практика, каникулы. Берём вместе с оценками примерно раз в месяц
# и храним в calendar.json рядом с программой: по нему выбираются недели семестра в Timetable,
# а сайт подписывает недели и показывает пустые недели в сессию и на каникулах.
$calPath = Join-Path $Here 'calendar.json'
$RuMonths = @{ 'января' = 1; 'февраля' = 2; 'марта' = 3; 'апреля' = 4; 'мая' = 5; 'июня' = 6; 'июля' = 7; 'августа' = 8; 'сентября' = 9; 'октября' = 10; 'ноября' = 11; 'декабря' = 12 }
function Cal-Date($d, $mon, $y1, $y2) { $y = if ($mon -ge 8) { $y1 } else { $y2 }; New-Object DateTime $y, $mon, $d }
# «7 сентября», «14-19 декабря», «21 декабря - 10 января» → даты с годом (учебный год y1–y2)
function Cal-Range($text, $y1, $y2) {
    $pp = @(foreach ($p in (($text -replace '\s+', ' ').Trim() -split '\s*[-–—]\s*')) {
        $m = [regex]::Match($p, '^(\d{1,2})(?:\s+(\S+))?')
        if ($m.Success) { @{ d = [int]$m.Groups[1].Value; mon = $RuMonths[$m.Groups[2].Value.ToLower()] } }
    })
    if (-not $pp.Count -or -not $pp[-1].mon) { return $null }
    if (-not $pp[0].mon) { $pp[0].mon = $pp[-1].mon }
    $from = Cal-Date $pp[0].d $pp[0].mon $y1 $y2; $to = Cal-Date $pp[-1].d $pp[-1].mon $y1 $y2
    if ($to -lt $from) { $to = $to.AddYears(1) }
    @{ from = $from; to = $to }
}
function Parse-Calendar($html) {
    $html = [regex]::Replace($html, '(?s)<!--.*?-->', '')
    $hy = [regex]::Match($html, '(\d{4})\s*-\s*(\d{4})\s+учебный')
    if (-not $hy.Success) { throw 'На странице нет академического календаря.' }
    $y1 = [int]$hy.Groups[1].Value; $y2 = [int]$hy.Groups[2].Value
    $clean = { param($s) ([Net.WebUtility]::HtmlDecode(($s -replace '<[^>]+>', ' ')) -replace '\s+', ' ').Trim() }
    $sems = @(); $events = @(); $card = -1
    foreach ($m in [regex]::Matches($html, '(?s)<h4[^>]*>(.*?)</h4>|<td class="tdPeriodName">(.*?)</td>\s*<td class="tdPeriod">(.*?)</td>')) {
        if ($m.Groups[1].Success) { $card++; $sems += [ordered]@{ name = (& $clean $m.Groups[1].Value); start = ''; end = ''; weeks = 0 }; continue }
        if ($card -lt 0) { continue }
        $name = & $clean $m.Groups[2].Value; $val = & $clean $m.Groups[3].Value
        if ($name -match '^Всего недель') { $sems[$card].weeks = [int]('0' + ($val -replace '\D', '')); continue }
        $r = Cal-Range $val $y1 $y2; if (-not $r) { continue }
        if ($name -match '^Начало семестра') { $sems[$card].start = $r.from.ToString('yyyy-MM-dd'); continue }
        if ($name -match '^Конец семестра') { $sems[$card].end = $r.to.ToString('yyyy-MM-dd'); continue }
        $kind = if ($name -match 'Рубежн') { 'rk' } elseif ($name -match 'сесси|аттестац') { 'session' } elseif ($name -match 'каникул') { 'holiday' } elseif ($name -match 'практик') { 'practice' } elseif ($name -match 'регистрац') { 'registration' } else { 'other' }
        $events += [ordered]@{ sem = $card; kind = $kind; name = $name; from = $r.from.ToString('yyyy-MM-dd'); to = $r.to.ToString('yyyy-MM-dd') }
    }
    $sems = @($sems | Where-Object { $_.start -and $_.end })
    if (-not $sems) { throw 'Не удалось прочитать даты семестров.' }
    [ordered]@{ format = 'studyplay-calendar'; version = 1; year = "$y1-$y2"; taken = (Get-Date).ToString('yyyy-MM-ddTHH:mm:ss'); semesters = $sems; events = $events }
}
function Load-Calendar {
    if (-not (Test-Path $calPath)) { return $null }
    try { [IO.File]::ReadAllText($calPath, [Text.Encoding]::UTF8) | ConvertFrom-Json } catch { $null }
}
# После входа в Platonus: календарь нет или ему больше месяца — обновить (ошибки не мешают оценкам)
function Update-Calendar($status) {
    $c = Load-Calendar
    if ($c -and $c.taken -and ((Get-Date) - [datetime]::Parse($c.taken)).TotalDays -lt 30) { return }
    try {
        $status.Invoke('Обновляю академический календарь...')
        $cal = Parse-Calendar (Get-Text "$Base/calendarview")
        [IO.File]::WriteAllText($calPath, ($cal | ConvertTo-Json -Depth 5), (New-Object Text.UTF8Encoding($false)))
    } catch {}
}
# Недели для Timetable по календарю: текущий семестр от первой недели до конца сессии
# (после 15 недель там появляется расписание экзаменов). Возвращает @(с, по) или $null.
function Calendar-Range($cal) {
    if (-not $cal -or -not $cal.semesters) { return $null }
    $today = (Get-Date).Date
    $ranges = @()
    for ($i = 0; $i -lt @($cal.semesters).Count; $i++) {
        $s = @($cal.semesters)[$i]
        $from = [datetime]::ParseExact($s.start, 'yyyy-MM-dd', $null); $to = [datetime]::ParseExact($s.end, 'yyyy-MM-dd', $null)
        foreach ($e in @($cal.events | Where-Object { $_.sem -eq $i -and $_.kind -eq 'session' })) { $et = [datetime]::ParseExact($e.to, 'yyyy-MM-dd', $null); if ($et -gt $to) { $to = $et } }
        $ranges += , @($from, $to)
    }
    $cur = @($ranges | Where-Object { $today -le $_[1] }) | Select-Object -First 1
    if (-not $cur) { $cur = $ranges[-1] }
    $cur
}

# ---------- Timetable: расписание и ссылки преподавателей ----------
# Берём последние 8 недель и следующую: расписание сайт возьмёт с текущей недели,
# а ссылки преподавателей (поле «Мессенджер») — со всех недель, по датам.
function Post-Form($url, $fields) {
    $body = ($fields.GetEnumerator() | ForEach-Object { [uri]::EscapeDataString($_.Key) + '=' + [uri]::EscapeDataString([string]$_.Value) }) -join '&'
    Read-Utf8 (Invoke-WebRequest -UseBasicParsing -WebSession $script:TtWeb -Method Post -Uri $url `
        -ContentType 'application/x-www-form-urlencoded; charset=UTF-8' -Body ([Text.Encoding]::UTF8.GetBytes($body)))
}
function This-Monday { $t = (Get-Date).Date; $t.AddDays(-(([int]$t.DayOfWeek + 6) % 7)) }
# Какие недели брать: по календарю — весь текущий семестр вместе с сессией,
# без календаря — последние 8 недель и следующую
function Timetable-Weeks($page, $cal) {
    $thisMon = This-Monday
    $all = @([regex]::Matches($page, '<option[^>]*>(\d{2})-(\d{2})-(\d{4})</option>') | ForEach-Object {
        New-Object DateTime ([int]$_.Groups[3].Value), ([int]$_.Groups[2].Value), ([int]$_.Groups[1].Value) })
    $r = @(Calendar-Range $cal)
    if ($r.Count -eq 2) {
        $from = $r[0].AddDays(-(([int]$r[0].DayOfWeek + 6) % 7)); $to = $r[1]
        $pick = @($all | Where-Object { $_ -ge $from -and $_ -le $to } | Sort-Object)
        if ($pick) { return $pick }
    }
    $pick = @($all | Where-Object { $_ -ge $thisMon.AddDays(-56) -and $_ -le $thisMon.AddDays(7) } | Sort-Object)
    if (-not $pick) { $pick = @($thisMon) }
    $pick
}
# Вход в Timetable; возвращает страницу «Студент сабақ кестесі» и ID студента
function Login-Timetable($login, $password) {
    Invoke-WebRequest -UseBasicParsing "$TtBase/index.php?page=login" -SessionVariable tw | Out-Null
    $script:TtWeb = $tw
    Post-Form "$TtBase/index.php?page=login" ([ordered]@{ language = '1'; username = $login; password = $password; subEnter = 'Войти' }) | Out-Null
    $page = Read-Utf8 (Invoke-WebRequest -UseBasicParsing -WebSession $script:TtWeb "$TtBase/index.php?page=student_timetable")
    $sid = [regex]::Match($page, 'id="STstudentID"\s+value="(\d+)"').Groups[1].Value
    if (-not $sid -or $sid -eq '0') { throw 'Не удалось войти в Timetable: проверьте логин и пароль.' }
    @{ page = $page; sid = $sid }
}
function Fetch-Timetable($login, $password, $status) {
    $left = Cooldown-Left $ttLastPath
    if ($left -gt 0) { throw "Откат: ещё $left сек. Обновлять расписание можно не чаще раза в минуту." }
    Mark-Run $ttLastPath
    $status.Invoke('Вход на timetable.kgu.kz...')
    $li = Login-Timetable $login $password
    $cal = Load-Calendar
    $pick = @(Timetable-Weeks $li.page $cal)
    $weeks = @(); $i = 0
    foreach ($m in $pick) {
        $i++; $status.Invoke("Загружаю расписание ($i из $($pick.Count))...")
        $html = Post-Form "$TtBase/ajax/load_student_table.php" ([ordered]@{ studentID = $li.sid; begd = $m.ToString('dd'); begm = $m.ToString('MM'); begy = $m.ToString('yyyy') })
        $weeks += [ordered]@{ monday = $m.ToString('yyyy-MM-dd'); html = (Slim-Html $html) }
        Start-Sleep -Milliseconds 150
    }
    $o = [ordered]@{ format = 'studyplay-timetable'; version = 2; taken = (Get-Date).ToString('yyyy-MM-ddTHH:mm:ss'); weeks = $weeks }
    if ($cal) { $o.calendar = $cal }   # сайт подпишет недели и покажет пустые недели в сессию и на каникулах
    $o
}
# Убираем из таблицы лишнее (скрипты кнопок, стили) — ссылка остаётся в value=""
function Slim-Html($html) { ($html -replace '\s(onclick|style)="[^"]*"', '') -replace '\s{2,}', ' ' }

# Разбор таблицы Timetable для окна: занятия текущей недели и все ссылки
function Timetable-Rows($tt) {
    $dec = { param($s) ([Net.WebUtility]::HtmlDecode([string]$s) -replace '\s+', ' ').Trim() }
    $all = @()
    foreach ($w in $tt.weeks) {
        $mon = [datetime]::ParseExact($w.monday, 'yyyy-MM-dd', $null)
        foreach ($tr in ([regex]::Split($w.html, '<tr>'))) {
            $tm = [regex]::Match($tr, '^\s*<td>\s*(\d{1,2}:\d{2}):\d{2}\s*<br>\s*(\d{1,2}:\d{2})')
            if (-not $tm.Success) { continue }
            $cells = $tr -split '<td class="mycell"'
            for ($d = 1; $d -lt $cells.Count -and $d -le 6; $d++) {
                foreach ($blk in (($cells[$d] -split '<div title=') | Select-Object -Skip 1)) {
                    $name = & $dec ([regex]::Match($blk, '(?s)<b>(.*?)</b>').Groups[1].Value)
                    if (-not $name) { continue }
                    $kind = & $dec ([regex]::Match($blk, '(?s)</b>([^<]*)<br>').Groups[1].Value)
                    $all += [pscustomobject]@{
                        Date = $mon.AddDays($d - 1); Start = $tm.Groups[1].Value; End = $tm.Groups[2].Value
                        Name = ($name + ' ' + $kind).Trim()
                        Room = & $dec ([regex]::Match($blk, '(?s)</b>[^<]*<br>([^<]*)<br>').Groups[1].Value)
                        Teacher = & $dec ([regex]::Match($blk, '(?s)<input[^>]*>\s*<br>(.*?)<a').Groups[1].Value)
                        Link = & $dec ([regex]::Match($blk, 'class="text_conf"[^>]*?value="([^"]*)"').Groups[1].Value)
                    }
                }
            }
        }
    }
    # неделя для показа — текущая, а если в ней пар нет — ближайшая следующая или последняя
    $thisMon = This-Monday
    $mons = @($all | ForEach-Object { $_.Date.AddDays(-(([int]$_.Date.DayOfWeek + 6) % 7)) } | Sort-Object -Unique)
    $show = @($mons | Where-Object { $_ -eq $thisMon }) + @($mons | Where-Object { $_ -gt $thisMon }) + @($mons | Sort-Object -Descending) | Select-Object -First 1
    $culture = [Globalization.CultureInfo]::GetCultureInfo('ru-RU')
    $row = { param($x) [pscustomobject]([ordered]@{
        'Дата' = $x.Date.ToString('dd.MM, ddd', $culture); 'Время' = "$($x.Start)–$($x.End)"; 'Предмет' = $x.Name
        'Аудитория' = $x.Room; 'Преподаватель' = $x.Teacher; 'Ссылка' = $x.Link }) }
    $week = @($all | Where-Object { $show -and $_.Date -ge $show -and $_.Date -lt $show.AddDays(7) } | Sort-Object Date, Start | ForEach-Object { & $row $_ })
    $links = @($all | Where-Object { $_.Link } | Sort-Object @{ e = 'Date'; Descending = $true }, Start | ForEach-Object { & $row $_ })
    @{ Week = $week; Links = $links }
}

# ---------- текст для мессенджера ----------
function To-Text($res) {
    $sb = New-Object Text.StringBuilder
    [void]$sb.AppendLine("Оценки на $($res.Taken.ToString('dd.MM.yyyy HH:mm')) ($($res.Year) г., период $($res.Term))")
    foreach ($s in $res.Summary) {
        [void]$sb.AppendLine('')
        [void]$sb.AppendLine("📘 $($s.'Предмет')")
        $parts = foreach ($p in $s.PSObject.Properties) {
            if ($p.Name -in 'Предмет', 'Преподаватель' -or -not $p.Value) { continue }
            "$($p.Name) $($p.Value)"
        }
        if ($parts) { [void]$sb.AppendLine(($parts -join ' | ')) }
        $cur = @($res.Current | Where-Object { $_.'Предмет' -eq $s.'Предмет' })
        if ($cur) { [void]$sb.AppendLine('Текущие: ' + (($cur | ForEach-Object { "$($_.'Дата'.ToString('dd.MM')) — $($_.'Оценка')" }) -join ', ')) }
    }
    $sb.ToString().TrimEnd()
}

# ---------- данные для сайта ----------
# Только оценки и расписание: логина, пароля и ID студента там нет.
function StudyPlay-Json($res, $tt) {
    $subs = foreach ($s in @($res.Summary)) {
        if (-not $s) { continue }
        $ex = [ordered]@{}
        foreach ($p in $s.PSObject.Properties) { if ($p.Name -notin 'Предмет', 'Преподаватель' -and "$($p.Value)" -ne '') { $ex[$p.Name] = [string]$p.Value } }
        $cur = @($res.Current | Where-Object { $_.'Предмет' -eq $s.'Предмет' } | ForEach-Object {
            [ordered]@{ type = $_.'Вид занятия'; date = $_.'Дата'.ToString('yyyy-MM-dd'); mark = [string]$_.'Оценка' } })
        [ordered]@{ subject = $s.'Предмет'; tutor = [string]$s.'Преподаватель'; exams = $ex; current = $cur }
    }
    $taken = if ($res) { $res.Taken } else { Get-Date }
    $o = [ordered]@{
        format = 'studyplay-grades'; version = 1
        taken = $taken.ToString('yyyy-MM-ddTHH:mm:ss'); year = [string]$res.Year; term = [string]$res.Term
        subjects = @($subs)
    }
    if ($res -and $script:Trn) { $o.transcript = $script:Trn }   # GPA, кредиты и минимум для перевода, без личных данных
    if ($res -and @($script:Plan).Count) { $o.plan = @($script:Plan) }   # предметы и преподаватели по периодам: сайт узнает новый семестр
    if ($tt) { $o.timetable = $tt }   # расписание со ссылками — сайт подхватит его вместе с оценками
    $cal = Load-Calendar; if ($cal) { $o.calendar = $cal }   # академический календарь
    $o | ConvertTo-Json -Depth 8 -Compress
}
function Pack-B64($json) {
    $bytes = [Text.Encoding]::UTF8.GetBytes($json)
    $ms = New-Object IO.MemoryStream
    $z = New-Object IO.Compression.DeflateStream($ms, [IO.Compression.CompressionMode]::Compress)
    $z.Write($bytes, 0, $bytes.Length); $z.Close()
    [Convert]::ToBase64String($ms.ToArray()).TrimEnd('=').Replace('+', '-').Replace('/', '_')
}
function StudyPlay-B64($res) { Pack-B64 (StudyPlay-Json $res $null) }

# ---------- подключение кнопок сайта (ссылка studyplay-grades: → эта программа) ----------
# Только для текущего пользователя Windows. Работает во всех браузерах сразу:
# каждый браузер один раз спросит «Открыть приложение?».
$ProtoKey = 'HKCU:\Software\Classes\kot-data'
function Link-Command { '"' + "$env:SystemRoot\System32\wscript.exe" + '" "' + $Launcher + '" -Auto "%1"' }
function Link-State {
    try { $cmd = (Get-ItemProperty "$ProtoKey\shell\open\command" -ErrorAction Stop).'(default)' } catch { return 'off' }
    if ($cmd -eq (Link-Command)) { 'on' } else { 'old' }
}
function Link-On {
    foreach ($k in $ProtoKey, "$ProtoKey\shell", "$ProtoKey\shell\open", "$ProtoKey\shell\open\command") { if (-not (Test-Path $k)) { New-Item -Path $k | Out-Null } }
    Set-ItemProperty -Path $ProtoKey -Name '(default)' -Value 'URL:Kot data'
    New-ItemProperty -Path $ProtoKey -Name 'URL Protocol' -Value '' -PropertyType String -Force | Out-Null
    Set-ItemProperty -Path "$ProtoKey\shell\open\command" -Name '(default)' -Value (Link-Command)
}
function Link-Off { if (Test-Path $ProtoKey) { Remove-Item -Path $ProtoKey -Recurse -Force } }

# ---------- браузеры: установленные, и какие сейчас открыты ----------
function Get-Browsers {
    $list = @(); $seen = @{}
    foreach ($root in 'HKCU:\SOFTWARE\Clients\StartMenuInternet', 'HKLM:\SOFTWARE\Clients\StartMenuInternet', 'HKLM:\SOFTWARE\WOW6432Node\Clients\StartMenuInternet') {
        foreach ($k in @(Get-ChildItem $root -ErrorAction SilentlyContinue)) {
            $cmd = (Get-ItemProperty (Join-Path $k.PSPath 'shell\open\command') -ErrorAction SilentlyContinue).'(default)'
            if (-not $cmd) { continue }
            $exe = if ($cmd -match '^\s*"([^"]+)"') { $Matches[1] } else { ($cmd -split '\s+')[0] }
            if ($exe -match 'iexplore' -or -not (Test-Path $exe) -or $seen[$exe.ToLower()]) { continue }
            $seen[$exe.ToLower()] = 1
            $name = (Get-ItemProperty $k.PSPath -ErrorAction SilentlyContinue).'(default)'; if (-not $name) { $name = $k.PSChildName }
            $wins = @(Get-Process -Name ([IO.Path]::GetFileNameWithoutExtension($exe)) -ErrorAction SilentlyContinue | Where-Object { $_.MainWindowTitle })
            $list += [pscustomobject]@{ Name = $name; Path = $exe; Open = ($wins.Count -gt 0); HasSP = [bool]@($wins | Where-Object { $_.MainWindowTitle -like '*Кот учёный*' }).Count }
        }
    }
    $list
}

# ---------- Excel ----------
function Save-Excel($sheets, $path) {
    $fill = {
        param($ws, $rows)
        if (-not $rows) { $ws.Cells.Item(1, 1) = 'Нет данных'; return }
        $cols = @($rows[0].PSObject.Properties.Name)
        $data = New-Object 'object[,]' ($rows.Count + 1), $cols.Count
        for ($c = 0; $c -lt $cols.Count; $c++) { $data[0, $c] = $cols[$c] }
        for ($r = 0; $r -lt $rows.Count; $r++) {
            for ($c = 0; $c -lt $cols.Count; $c++) {
                $v = $rows[$r].($cols[$c])
                $data[($r + 1), $c] = if ($v -is [datetime]) { $v.ToString('dd.MM.yyyy') } else { [string]$v }
            }
        }
        $ws.Range($ws.Cells.Item(1, 1), $ws.Cells.Item($rows.Count + 1, $cols.Count)).Value2 = $data
        $ws.Rows.Item(1).Font.Bold = $true
        $ws.UsedRange.Columns.AutoFit() | Out-Null
    }
    $xl = New-Object -ComObject Excel.Application
    $xl.DisplayAlerts = $false
    try {
        $wb = $xl.Workbooks.Add()
        while ($wb.Worksheets.Count -lt $sheets.Count) { $wb.Worksheets.Add([Type]::Missing, $wb.Worksheets.Item($wb.Worksheets.Count)) | Out-Null }
        $i = 0
        foreach ($s in $sheets) { $i++; $ws = $wb.Worksheets.Item($i); $ws.Name = $s.Name; & $fill $ws @($s.Rows) }
        $wb.SaveAs($path, 51); $wb.Close()
    } finally {
        $xl.Quit()
        [Runtime.InteropServices.Marshal]::ReleaseComObject($xl) | Out-Null
    }
}

# ---------- таблица для окна ----------
function To-DataTable($rows) {
    $dt = New-Object Data.DataTable
    if (-not $rows) { return ,$dt }
    foreach ($n in $rows[0].PSObject.Properties.Name) { [void]$dt.Columns.Add($n) }
    foreach ($r in $rows) {
        $dr = $dt.NewRow()
        foreach ($p in $r.PSObject.Properties) { $dr[$p.Name] = if ($p.Value -is [datetime]) { $p.Value.ToString('dd.MM.yyyy') } else { [string]$p.Value } }
        $dt.Rows.Add($dr)
    }
    ,$dt
}

# ---------- Platonus: транскрипт (GPA, кредиты, минимум для перевода на следующий курс) ----------
# В ответе Platonus лежат и личные данные студента. Программа берёт только то, что перечислено здесь
# (предмет, кредиты, оценка, GPA), остальное сразу забывает: никуда не пишет и сайту не отдаёт.
function Keys-Of($o) { if ($null -eq $o) { return @() }; if ($o -is [Collections.IDictionary]) { return @($o.Keys) }; @($o.PSObject.Properties | ForEach-Object { $_.Name }) }
function Num-Of($v) {
    if ($null -eq $v -or "$v" -eq '' -or $v -is [bool]) { return $null }
    if ($v -is [ValueType]) { return [math]::Round([double]$v, 2) }
    $n = 0.0
    if ([double]::TryParse(([string]$v).Replace(',', '.'), [Globalization.NumberStyles]::Float, [Globalization.CultureInfo]::InvariantCulture, [ref]$n)) { return [math]::Round($n, 2) }
    $null
}
function Num-Map($o) { $m = [ordered]@{}; foreach ($k in (Keys-Of $o)) { $n = Num-Of $o.$k; if ($null -ne $n) { $m[[string]$k] = $n } }; $m }
function Pick-Transcript($d) {
    $items = @(foreach ($c in (Keys-Of $d.courseData)) {
        foreach ($kind in 'courses', 'practices') {
            foreach ($x in @($d.courseData.$c.$kind)) {
                if (-not $x -or $x.ignoreMarks -eq $true -or $x.additionalSubject -eq $true) { continue }
                $n = [string]$(if ($x.courseNameRU) { $x.courseNameRU } elseif ($x.courseNameKZ) { $x.courseNameKZ } else { $x.courseNameEN })
                $letter = if ($x.hiddenMark -eq $true) { '' } else { [string]$x.alphaMark }
                [ordered]@{ course = [int]$c; term = [int](Num-Of $x.term); name = ($n -replace '\s+', ' ').Trim(); credits = Num-Of $x.credits
                    percent = $(if ($letter) { Num-Of $x.percentMark } else { $null }); letter = $letter; points = $(if ($letter) { Num-Of $x.markInPoints } else { $null }); practice = ($kind -eq 'practices') }
            }
        }
    })
    if (-not $items.Count) { return $null }
    [ordered]@{ course = [int](Num-Of $d.transcript.currentCourseNumber); gpa = Num-Of $d.transcript.gpa; courseGpa = Num-Map $d.courseGpaMap; termGpa = Num-Map $d.termGpaMap; min = Num-Map $d.minimumTransferGpaMap; items = $items }
}
# Предметы и преподаватели каждого периода года: журнал следующего семестра Platonus открывает заранее
function Fetch-Plan($studentID, $year, $term, $subjects) {
    @(foreach ($n in 1, 2) {
        $l = $subjects
        if ("$n" -ne "$term") { try { $l = Json-Array (Get-Text "$Base/journal/$year/$n/$studentID") } catch { continue } }
        foreach ($s in @($l)) {
            if (-not $s -or -not $s.subjectName) { continue }
            [ordered]@{ year = [int]$year; term = $n; subject = (Clean-Name $s.subjectName); tutor = [string](@($s.tutorList) -join '; ') }
        }
    })
}
function Fetch-Transcript($studentID) {
    $h = @{}; foreach ($k in $script:Auth.Keys) { $h[$k] = $script:Auth[$k] }
    $h['Accept'] = 'application/json, text/plain, */*'; $h['Accept-Language'] = 'ru'
    # те же параметры, что отправляет страница «Транскрипт»: на пустой запрос Platonus отвечает ошибкой
    $p = [ordered]@{ showDeletedRecords = $false; showAllRecords = $false; showRewritableDisciplines = $false; showRetakenRecords = $true
        printVersionID = 0; languageID = 0; courseNumber = @(); term = -1; includeSubjectCodes = $true; includeSubjectUnderStudy = $true
        includeSubjectAdditional = $false; includeSubjectAcademicDifference = $false; showRetakeSubjectsWithStar = $true
        showFxRetakesWithMarker = $true; includeMoveOrder = $false; showAchievements = $false; showViolations = $false
        splitByDegrees = $false; transcriptLoadDegreeID = 0 }
    $b = [Text.Encoding]::UTF8.GetBytes(($p | ConvertTo-Json -Compress))
    # POST Platonus принимает только «со своей страницы»: с cookie входа и с Origin/Referer, иначе 403
    $h['Origin'] = $Base; $h['Referer'] = "$Base/v7/"
    $csrf = ''; try { $csrf = [string]$script:Web.Cookies.GetCookies([Uri]"$Base/")['X-CSRF-TOKEN'].Value } catch {}
    $script:TrnWhy = ''; $script:TrnWay = 0; $codes = @(); $n = 0
    foreach ($w in @(@(1, 0, '0'), @(1, 1, '0'), @(1, 0, [string]$studentID), @(0, 0, '0'))) {   # cookie, CSRF, чей (0 = мой)
        $n++; if (-not $w[2] -or ($w[1] -and -not $csrf)) { continue }
        $x = @{ UseBasicParsing = $true; Method = 'Post'; Headers = $h.Clone(); UserAgent = $BrowserUa; ContentType = 'application/json'; Body = $b; TimeoutSec = 60; Uri = "$Base/rest/transcript/load/ru/$($w[2])" }
        if ($w[0]) { $x.WebSession = $script:Web }
        if ($w[1]) { $x.Headers['X-CSRF-TOKEN'] = $csrf }
        try {
            $t = Pick-Transcript (Parse-Json (Read-Utf8 (Invoke-WebRequest @x)))
            if ($t) { $script:TrnWhy = ''; $script:TrnWay = $n; return $t }
            $codes += 'пусто'
        } catch {
            $c = 0; try { $c = [int]$_.Exception.Response.StatusCode } catch {}
            $codes += $(if ($c) { "$c" } else { 'нет ответа' })
        }
    }
    $script:TrnWhy = 'Platonus ответил: ' + ($codes -join ', ')
    $null
}

# ---------- передача на сайт без буфера ----------
# Пока программа работает, она отвечает на http://127.0.0.1 (только этот компьютер): сайт сам забирает данные.
# Отвечает только своему сайту и только по одноразовому ключу; раздаёт только файлы из списка «Файлы курсов».
$SiteRx = '^(https://alantesterr\.github\.io|http://(127\.0\.0\.1|localhost):\d{2,5})$'
$script:Give = $null
$GiveScript = {
    param($g, $rx)
    while ($g.listener.IsListening) {
        try { $c = $g.listener.GetContext() } catch { break }
        try {
            $q = $c.Request; $a = $c.Response; $o = [string]$q.Headers['Origin']
            $a.Headers['Cache-Control'] = 'no-store'; $a.Headers['X-Content-Type-Options'] = 'nosniff'
            if ($o -notmatch $rx) { $a.StatusCode = 403; continue }
            $a.Headers['Access-Control-Allow-Origin'] = $o; $a.Headers['Vary'] = 'Origin'
            if ($q.HttpMethod -eq 'OPTIONS') { $a.Headers['Access-Control-Allow-Private-Network'] = 'true'; $a.StatusCode = 204; continue }
            if ($q.HttpMethod -ne 'GET' -or [string]$q.QueryString['k'] -cne $g.key) { $a.StatusCode = 403; continue }
            $g.seen = $true; $g.last = [DateTime]::UtcNow
            $txt = $null
            switch ($q.Url.AbsolutePath) {
                '/st' { $txt = @{ v = 5; step = [string]$g.step; done = [bool]$g.done; bad = @($g.bad); data = [bool]$g.data; files = @($g.files).Count } | ConvertTo-Json -Compress }
                '/data' { $txt = [string]$g.data }
                '/list' { $txt = [string]$g.index }
                '/bye' { $txt = '{}'; $g.bye = $true }
                '/f' {
                    $i = -1
                    if ([int]::TryParse([string]$q.QueryString['i'], [ref]$i) -and $g.done -and $i -ge 0 -and $i -lt @($g.files).Count) {
                        $root = [IO.Path]::GetFullPath($g.dir).TrimEnd('\') + '\'
                        $full = [IO.Path]::GetFullPath((Join-Path $root (@($g.files)[$i] -replace '/', '\')))
                        if ($full.StartsWith($root, [StringComparison]::OrdinalIgnoreCase) -and [IO.File]::Exists($full)) {
                            $s = [IO.File]::OpenRead($full)
                            try { $a.ContentType = 'application/octet-stream'; $a.ContentLength64 = $s.Length; $s.CopyTo($a.OutputStream) } finally { $s.Close() }
                        } else { $a.StatusCode = 404 }
                    } else { $a.StatusCode = 404 }
                }
                default { $a.StatusCode = 404 }
            }
            if ($null -ne $txt) { $b = [Text.Encoding]::UTF8.GetBytes($txt); $a.ContentType = 'application/json; charset=utf-8'; $a.ContentLength64 = $b.Length; $a.OutputStream.Write($b, 0, $b.Length) }
            $g.last = [DateTime]::UtcNow
        } catch {} finally { try { $c.Response.Close() } catch {} }
    }
}
function Give-Start([string]$k) {
    Give-Stop
    foreach ($p in 47815, 47816, 47817) {
        $l = New-Object Net.HttpListener; $l.Prefixes.Add("http://127.0.0.1:$p/")
        try { $l.Start() } catch { $l.Close(); continue }
        $g = [hashtable]::Synchronized(@{ key = $k; step = 'Начинаю'; done = $false; bad = @(); data = ''; index = ''; files = @(); dir = $FilesDir; last = [DateTime]::UtcNow; seen = $false; bye = $false; listener = $l })
        $g.ps = [PowerShell]::Create(); [void]$g.ps.AddScript($GiveScript.ToString()).AddArgument($g).AddArgument($SiteRx); [void]$g.ps.BeginInvoke()
        $script:Give = $g; return $true
    }
    $false
}
function Give-Stop { if ($script:Give) { try { $script:Give.listener.Stop(); $script:Give.listener.Close() } catch {}; $script:Give = $null } }
function Give-Fill($res, $tt, $fr, $bad) {
    $g = $script:Give
    if ($res -or $tt) { $g.data = StudyPlay-Json $res $tt }
    if ($fr) {
        $g.index = [IO.File]::ReadAllText((Join-Path $FilesDir $FilesIndexName), [Text.Encoding]::UTF8).TrimStart([char]0xFEFF)
        $g.files = @((Parse-Json $g.index).files | ForEach-Object { [string]$_.path })
    }
    $g.bad = @($bad); $g.last = [DateTime]::UtcNow; $g.done = $true
}
function New-Key { [Guid]::NewGuid().ToString('N') }

# ===== Тихий запуск кнопкой сайта: всё собрать и отдать сайту без окон =====
# -Want: что нужно тихому автообновлению (g оценки и GPA, s расписание, f файлы). С -Quiet программа не показывает ни одного окна.
if ($Auto -and $Key -cmatch '^[a-z0-9]{16,40}$' -and (Give-Start $Key)) {
    $cr1 = Get-Creds (Load-Config); $g = $script:Give
    $needG = -not $Schedule -and -not $Files; $needF = $Files -or $All; $needTt = $All -or $Schedule
    if ($Want) { $needG = $Want -cmatch 'g'; $needTt = $Want -cmatch 's'; $needF = $Want -cmatch 'f' }
    $needPl = $needG -or $needF
    if ($Quiet -or (-not $needPl -or ($cr1.pl.login -and $cr1.pl.pw)) -and (-not $Schedule -or ($cr1.tt.login -and $cr1.tt.pw))) {
        $st = [Action[string]]{ param($t) $script:Give.step = $t }
        $res = $null; $tt = $null; $fr = $null; $bad = @()
        function Wait-Cooldown($path) { while (($left = Cooldown-Left $path) -gt 0) { $script:Give.step = "Platonus и Timetable пускают раз в минуту, жду $left сек"; Start-Sleep -Milliseconds 900 } }
        if ($needPl) {
            if ($cr1.pl.login -and $cr1.pl.pw) { Wait-Cooldown $lastPath }
            if (-not ($cr1.pl.login -and $cr1.pl.pw)) { $bad += 'Platonus: в программе не сохранён пароль'; $needG = $needF = $false }
            if ($needG) { try { $res = Fetch-Grades $cr1.pl.login $cr1.pl.pw $st } catch { $bad += 'Platonus: ' + (Friendly $_.Exception.Message 'pl') } }
            if ($res -and -not $script:Trn) { $bad += "GPA: транскрипт не пришёл ($($script:TrnWhy))" }
            if ($needF -and ($res -or -not $needG)) { try { $fr = Fetch-CourseFiles $cr1.pl.login $cr1.pl.pw $st -Reuse:([bool]$res) } catch { $bad += 'Файлы: ' + (Friendly $_.Exception.Message 'pl') } }
        }
        if ($needTt) {
            if ($cr1.tt.login -and $cr1.tt.pw) { Wait-Cooldown $ttLastPath; try { $tt = Fetch-Timetable $cr1.tt.login $cr1.tt.pw $st } catch { $bad += 'Timetable: ' + (Friendly $_.Exception.Message 'tt') } }
            else { $bad += 'Timetable: в программе не сохранён пароль' }
        }
        Give-Fill $res $tt $fr $bad
        # ждём, пока сайт заберёт; если он молчит, отдаём через буфер, как раньше
        while (-not $g.bye -and ([DateTime]::UtcNow - $g.last).TotalSeconds -lt 120) { Start-Sleep -Milliseconds 200 }
        Start-Sleep -Milliseconds 300
        $took = $g.seen; $data = $g.data; Give-Stop
        if (-not $took -and -not $Quiet) {
            $top0 = New-Object Windows.Forms.Form; $top0.TopMost = $true
            if ($data) { [Windows.Forms.Clipboard]::SetText('studyplay-grades:' + (Pack-B64 $data)) }
            [Windows.Forms.MessageBox]::Show($top0, $(if ($data) { 'Сайт не смог связаться с программой. Вернитесь на сайт и нажмите Ctrl+V.' } else { "Не получилось собрать.`n`n" + ($bad -join "`n") }), 'Сборщик', 'OK', 'Information') | Out-Null
        }
        return
    }
    $g.step = 'Введи логин и пароль в окне программы и нажми «Собрать всё и передать на сайт»'
}
if ($Quiet) { return }

# ===== Тихий запуск с сайта: пароль сохранён — окно не показываем =====
# Кнопка «Обновить оценки» — только оценки, «Обновить расписание» (-Schedule) — только расписание.
# Результат кладётся в буфер обмена для вкладки сайта, программа закрывается.
if ($Auto -and -not $script:Give) {
    $c0 = Load-Config; $cr0 = Get-Creds $c0
    $top0 = New-Object Windows.Forms.Form; $top0.TopMost = $true   # чтобы сообщения не прятались за браузер
    $who = if ($Schedule) { $cr0.tt } else { $cr0.pl }
    if ($Files -and $who.login -and $who.pw) {
        # кнопка «Скачать из Platonus» на сайте: файлы — в папку, потом показать её
        $left = Cooldown-Left
        if ($left -gt 0) { [Windows.Forms.MessageBox]::Show($top0, "Подождите $left сек: входить в Platonus можно не чаще раза в минуту.", 'Сборщик', 'OK', 'Information') | Out-Null; return }
        try {
            $fr = Fetch-CourseFiles $who.login $who.pw ([Action[string]]{ param($t) })
            Start-Process explorer.exe "/select,`"$($fr.Dir)`""
            $mb = [math]::Round($fr.Size / 1MB, 1)
            [Windows.Forms.MessageBox]::Show($top0, "Готово: $($fr.Files) файлов ($mb МБ) по $($fr.Subjects) предметам. Одинаковых файлов убрано: $($fr.Refs - $fr.Files)." + $(if ($fr.Failed) { " Не скачалось: $($fr.Failed)." } else { '' }) + (Files-News $fr) + "`n`nНа сайте: Настройки → Админ → «Собрать» → «Проверить папку» (папка «Файлы курсов» выделена в проводнике).", 'Сборщик', 'OK', 'Information') | Out-Null
        } catch {
            [Windows.Forms.MessageBox]::Show($top0, "Не удалось скачать файлы курсов: $(Friendly $_.Exception.Message 'pl')", 'Сборщик', 'OK', 'Warning') | Out-Null
        }
        return
    }
    if ($Files) {
        [Windows.Forms.MessageBox]::Show($top0, 'Сначала откройте программу (Sborshik.vbs), введите логин и пароль от Platonus и отметьте «Запомнить пароль».', 'Сборщик', 'OK', 'Information') | Out-Null
        return
    }
    if ($who.login -and $who.pw) {
        if ((Cooldown-Left $(if ($Schedule) { $ttLastPath } else { $lastPath })) -gt 0) { return }   # откат ещё идёт — сайт попробует позже
        try {
            if ($Schedule) {
                $tt = Fetch-Timetable $who.login $who.pw ([Action[string]]{ param($t) })
                [Windows.Forms.Clipboard]::SetText('studyplay-timetable:' + (Pack-B64 ($tt | ConvertTo-Json -Depth 6 -Compress)))
            } else {
                $res = Fetch-Grades $who.login $who.pw ([Action[string]]{ param($t) })
                [Windows.Forms.Clipboard]::SetText('studyplay-grades:' + (StudyPlay-B64 $res))
            }
        } catch {
            # сайт не отвечает (у Platonus ночной перерыв ~23:00–7:00, 502 и т. п.) — при запуске с сайта молчим
            if ($_.Exception.Message -match $NetRx) { return }
            $what = if ($Schedule) { 'расписание' } else { 'оценки' }
            [Windows.Forms.MessageBox]::Show($top0, "Не удалось получить $($what): $($_.Exception.Message)", 'Сборщик', 'OK', 'Warning') | Out-Null
        }
        return
    }
    if ($Schedule) {   # пароль ещё не сохранён
        [Windows.Forms.MessageBox]::Show($top0, 'Сначала откройте программу (Sborshik.vbs), введите логин и пароль, отметьте «Запомнить пароль» и нажмите «Собрать всё и передать на сайт». После этого кнопка «Обновить расписание» заработает.', 'Сборщик', 'OK', 'Information') | Out-Null
        return
    }
    # оценки без сохранённого пароля — покажем окно (ниже), после «Собрать всё и передать на сайт» оно закроется само
}

# ================= ОКНО =================
$cfg  = Load-Config
$font = New-Object Drawing.Font('Segoe UI', 10)
$blue = [Drawing.Color]::FromArgb(37, 99, 235)

$form = New-Object Windows.Forms.Form
$form.Text = 'Сборщик — оценки и расписание'
$form.Size = New-Object Drawing.Size(1060, 760)
$form.MinimumSize = New-Object Drawing.Size(860, 600)
$form.StartPosition = 'CenterScreen'
$form.Font = $font

function New-Label($text) { $l = New-Object Windows.Forms.Label; $l.Text = $text; $l.AutoSize = $true; $l.Margin = New-Object Windows.Forms.Padding(0, 7, 4, 0); $l }
function New-Row { $p = New-Object Windows.Forms.FlowLayoutPanel; $p.AutoSize = $true; $p.WrapContents = $false; $p.Margin = New-Object Windows.Forms.Padding(0, 0, 0, 2); $p }
function New-Btn($text, $enabled = $true) { $b = New-Object Windows.Forms.Button; $b.Text = $text; $b.AutoSize = $true; $b.Height = 30; $b.Enabled = $enabled; $b }
function New-Group($text) {
    $g = New-Object Windows.Forms.GroupBox; $g.Text = $text; $g.Dock = 'Top'
    $g.Padding = New-Object Windows.Forms.Padding(10, 4, 10, 8)
    $s = New-Object Windows.Forms.FlowLayoutPanel; $s.FlowDirection = 'TopDown'; $s.WrapContents = $false; $s.AutoSize = $true
    $s.Location = New-Object Drawing.Point(10, 22)
    $g.Controls.Add($s); $g.Tag = $s; $g
}
# высота рамки — по содержимому (без пустого места снизу)
function Fit-Group($g) { $g.Height = $g.Tag.GetPreferredSize([Drawing.Size]::Empty).Height + 32
}

# --- 1. Вход ---
$grpLogin = New-Group '1. Вход'
$tbLogin = New-Object Windows.Forms.TextBox; $tbLogin.Width = 180; $tbLogin.Text = $cfg.login
$tbPass  = New-Object Windows.Forms.TextBox; $tbPass.Width = 140; $tbPass.UseSystemPasswordChar = $true
$tbPass.Text = Unprotect $cfg.savedPassword
$cbRemember = New-Object Windows.Forms.CheckBox; $cbRemember.Text = 'Запомнить пароль'; $cbRemember.AutoSize = $true; $cbRemember.Margin = New-Object Windows.Forms.Padding(10, 6, 0, 0)
$cbRemember.Checked = [bool]$tbPass.Text -or -not $cfg.login
$r1 = New-Row; $r1.Controls.AddRange(@((New-Label 'Platonus — логин:'), $tbLogin, (New-Label 'пароль:'), $tbPass, $cbRemember))
$cbSame = New-Object Windows.Forms.CheckBox; $cbSame.Text = 'В Timetable тот же логин и пароль'; $cbSame.AutoSize = $true; $cbSame.Margin = New-Object Windows.Forms.Padding(3, 4, 0, 0)
$cbSame.Checked = -not ($cfg.ttSame -eq $false)
$tbTtLogin = New-Object Windows.Forms.TextBox; $tbTtLogin.Width = 180; $tbTtLogin.Text = [string]$cfg.ttLogin
$tbTtPass  = New-Object Windows.Forms.TextBox; $tbTtPass.Width = 140; $tbTtPass.UseSystemPasswordChar = $true
$tbTtPass.Text = Unprotect $cfg.ttSavedPassword
$rTt = New-Row; $rTt.Controls.AddRange(@((New-Label 'Timetable — логин:'), $tbTtLogin, (New-Label 'пароль:'), $tbTtPass)); $rTt.Visible = -not $cbSame.Checked
$btnCheck = New-Btn 'Проверить вход'
$lblCheck = New-Label ''
$r3 = New-Row; $r3.Controls.AddRange(@($cbSame, $btnCheck, $lblCheck))
$grpLogin.Tag.Controls.AddRange(@($r1, $r3, $rTt))

# --- 2. Связь с сайтом ---
$grpLink = New-Group '2. Связь с сайтом'
$lblLink = New-Label ''; $lblLink.Font = New-Object Drawing.Font('Segoe UI', 10, [Drawing.FontStyle]::Bold)
$btnLink = New-Btn ''
$btnLnk  = New-Btn 'Ярлык на рабочий стол'
$rl1 = New-Row; $rl1.Controls.AddRange(@((New-Label 'Кнопки на сайте:'), $lblLink, $btnLink, $btnLnk))
$cbBrowser = New-Object Windows.Forms.ComboBox; $cbBrowser.DropDownStyle = 'DropDownList'; $cbBrowser.Width = 330
$btnBrRefresh = New-Btn '↻'; $btnBrRefresh.Width = 34
$btnOpen = New-Btn 'Открыть сайт'
$btnOpen.BackColor = $blue; $btnOpen.ForeColor = [Drawing.Color]::White; $btnOpen.FlatStyle = 'Flat'
$rl2 = New-Row; $rl2.Controls.AddRange(@((New-Label 'Открывать сайт в:'), $cbBrowser, $btnBrRefresh, $btnOpen))
$lblLinkHint = New-Label 'Кнопка «Собрать» на сайте работает во всех браузерах — каждый один раз спросит «Открыть приложение?».'
$lblLinkHint.ForeColor = [Drawing.Color]::DimGray; $lblLinkHint.Margin = New-Object Windows.Forms.Padding(3, 2, 0, 2)
$grpLink.Tag.Controls.AddRange(@($rl1, $rl2, $lblLinkHint))

# --- 3. Получить всё ---
$act = New-Object Windows.Forms.FlowLayoutPanel; $act.Dock = 'Top'; $act.Height = 46; $act.WrapContents = $false; $act.Padding = New-Object Windows.Forms.Padding(8, 8, 8, 0)
$btnFetch = New-Btn 'Собрать всё и передать на сайт'
$btnFetch.BackColor = $blue; $btnFetch.ForeColor = [Drawing.Color]::White; $btnFetch.FlatStyle = 'Flat'
$cbFiles = New-Object Windows.Forms.CheckBox; $cbFiles.Text = 'вместе с файлами'; $cbFiles.AutoSize = $true; $cbFiles.Margin = New-Object Windows.Forms.Padding(10, 7, 0, 0)
$cbFiles.Checked = -not ($cfg.withFiles -eq $false)
$btnFiles = New-Btn 'Только файлы курсов'
$lblStatus = New-Label 'Введите логин и пароль и нажмите «Собрать всё и передать на сайт».'; $lblStatus.Margin = New-Object Windows.Forms.Padding(12, 7, 0, 0)
$act.Controls.AddRange(@($btnFetch, $cbFiles, $lblStatus))

# --- нижняя панель ---
$bottom = New-Object Windows.Forms.FlowLayoutPanel
$bottom.Dock = 'Bottom'; $bottom.Height = 46; $bottom.Padding = New-Object Windows.Forms.Padding(8, 8, 8, 0); $bottom.WrapContents = $false
$btnSP   = New-Btn 'Файл для сайта' $false
$btnSave = New-Btn 'Сохранить в Excel' $false
$btnCopy = New-Btn 'Скопировать оценки текстом' $false
$btnShow = New-Btn 'Показать файл' $false
$btnFilesDir = New-Btn 'Папка «Файлы курсов»' (Test-Path (Join-Path $FilesDir $FilesIndexName))
$bottom.Controls.AddRange(@($btnSave, $btnCopy, $btnShow, $btnFilesDir))

# --- вкладки с таблицами ---
$tabs = New-Object Windows.Forms.TabControl; $tabs.Dock = 'Fill'
function New-Grid {
    $g = New-Object Windows.Forms.DataGridView
    $g.Dock = 'Fill'; $g.ReadOnly = $true; $g.AllowUserToAddRows = $false; $g.RowHeadersVisible = $false
    $g.AutoSizeColumnsMode = 'AllCells'; $g.BackgroundColor = [Drawing.Color]::White; $g.BorderStyle = 'None'
    $g.SelectionMode = 'FullRowSelect'
    $g.ColumnHeadersDefaultCellStyle.Font = New-Object Drawing.Font('Segoe UI', 10, [Drawing.FontStyle]::Bold)
    $g
}
$gridSum = New-Grid; $gridCur = New-Grid; $gridTt = New-Grid; $gridLinks = New-Grid
foreach ($p in @(@('Итоговые (РК, экзамен)', $gridSum), @('Текущие оценки', $gridCur), @('Расписание (неделя)', $gridTt), @('Ссылки преподавателей', $gridLinks))) {
    $tp = New-Object Windows.Forms.TabPage; $tp.Text = $p[0]; $tp.Controls.Add($p[1]); $tabs.TabPages.Add($tp)
}

# порядок важен: последний добавленный «Top» оказывается выше всех
$form.Controls.Add($tabs); $form.Controls.Add($bottom); $form.Controls.Add($act); $form.Controls.Add($grpLink); $form.Controls.Add($grpLogin)
$form.AcceptButton = $btnFetch

$script:Result = $null; $script:Tt = $null; $script:TtRows = $null; $script:LastFile = $null; $script:Browsers = @()
$setStatus = [Action[string]]{ param($t) $lblStatus.Text = $t; $form.Refresh(); [Windows.Forms.Application]::DoEvents() }

# --- сохранение настроек из окна ---
function Save-Ui {
    $o = [ordered]@{ login = $tbLogin.Text.Trim(); ttSame = $cbSame.Checked; withFiles = $cbFiles.Checked }
    if ($cbRemember.Checked -and $tbPass.Text) { $o.savedPassword = Protect $tbPass.Text }
    if (-not $cbSame.Checked) {
        $o.ttLogin = $tbTtLogin.Text.Trim()
        if ($cbRemember.Checked -and $tbTtPass.Text) { $o.ttSavedPassword = Protect $tbTtPass.Text }
    }
    $b = Selected-Browser; if ($b) { $o.browser = $b.Path }
    Write-Config $o
}
function Ui-Creds {
    $pl = @{ login = $tbLogin.Text.Trim(); pw = $tbPass.Text }
    $tt = if ($cbSame.Checked) { $pl } else { @{ login = $tbTtLogin.Text.Trim(); pw = $tbTtPass.Text } }
    @{ pl = $pl; tt = $tt }
}
$cbSame.Add_CheckedChanged({ $rTt.Visible = -not $cbSame.Checked; Fit-Group $grpLogin; if (-not $cbSame.Checked -and -not $tbTtLogin.Text) { $tbTtLogin.Text = $tbLogin.Text } })

# --- связь с сайтом ---
function Show-LinkState {
    switch (Link-State) {
        'on'  { $lblLink.Text = '● подключены'; $lblLink.ForeColor = [Drawing.Color]::ForestGreen; $btnLink.Text = 'Отключить' }
        'old' { $lblLink.Text = '● подключены по-старому'; $lblLink.ForeColor = [Drawing.Color]::DarkOrange; $btnLink.Text = 'Обновить подключение' }
        default { $lblLink.Text = '● не подключены'; $lblLink.ForeColor = [Drawing.Color]::Firebrick; $btnLink.Text = 'Подключить' }
    }
}
$btnLink.Add_Click({
    try {
        if ((Link-State) -eq 'on') { Link-Off; $lblStatus.Text = 'Кнопки на сайте отключены.' }
        else { Link-On; $lblStatus.Text = 'Готово! Теперь на сайте работают «Обновить оценки» и «Обновить расписание».' }
    } catch { [Windows.Forms.MessageBox]::Show("Не получилось: $($_.Exception.Message)", 'Сборщик', 'OK', 'Warning') | Out-Null }
    Show-LinkState
})
$btnLnk.Add_Click({
    try {
        $ws = New-Object -ComObject WScript.Shell
        $lnk = $ws.CreateShortcut((Join-Path ([Environment]::GetFolderPath('Desktop')) 'Сборщик — оценки и расписание.lnk'))
        $lnk.TargetPath = "$env:SystemRoot\System32\wscript.exe"; $lnk.Arguments = '"' + $Launcher + '"'
        $lnk.WorkingDirectory = $Here; $lnk.IconLocation = "$env:SystemRoot\System32\imageres.dll,109"; $lnk.Save()
        $lblStatus.Text = 'Ярлык «Сборщик — оценки и расписание» добавлен на рабочий стол.'
    } catch { [Windows.Forms.MessageBox]::Show("Не получилось: $($_.Exception.Message)", 'Сборщик', 'OK', 'Warning') | Out-Null }
})

# --- браузер: где открыт сайт — тот и выбран ---
function Fill-Browsers {
    $keep = Selected-Browser
    $script:Browsers = @(Get-Browsers)
    $cbBrowser.Items.Clear(); [void]$cbBrowser.Items.Add('Браузер по умолчанию')
    foreach ($b in $script:Browsers) { [void]$cbBrowser.Items.Add($b.Name + $(if ($b.HasSP) { ' — открыт сайт' } elseif ($b.Open) { ' — открыт' } else { '' })) }
    $want = if ($keep) { $keep.Path } else { [string]$cfg.browser }
    $idx = 0
    for ($i = 0; $i -lt $script:Browsers.Count; $i++) { if ($want -and $script:Browsers[$i].Path -eq $want) { $idx = $i + 1 } }
    if (-not $want) {
        $sp = [Array]::FindIndex([object[]]$script:Browsers, [Predicate[object]]{ param($b) $b.HasSP })
        $op = [Array]::FindIndex([object[]]$script:Browsers, [Predicate[object]]{ param($b) $b.Open })
        if ($sp -ge 0) { $idx = $sp + 1 } elseif ($op -ge 0) { $idx = $op + 1 }
    }
    $cbBrowser.SelectedIndex = $idx
}
function Selected-Browser { $i = $cbBrowser.SelectedIndex; if ($i -ge 1 -and $i -le $script:Browsers.Count) { $script:Browsers[$i - 1] } else { $null } }
function Open-Url($url) {
    $b = Selected-Browser
    if ($b) { Start-Process -FilePath $b.Path -ArgumentList ('"' + $url + '"') } else { Start-Process $url }
}
$btnBrRefresh.Add_Click({ Fill-Browsers })
$cbBrowser.Add_SelectionChangeCommitted({ try { Save-Ui } catch {} })

# --- показ результата ---
function Show-Result {
    if ($script:Result) {
        $gridSum.DataSource = (To-DataTable @($script:Result.Summary))
        $gridCur.DataSource = (To-DataTable @($script:Result.Current))
    }
    if ($script:Tt) {
        $script:TtRows = Timetable-Rows $script:Tt
        $gridTt.DataSource = (To-DataTable @($script:TtRows.Week))
        $gridLinks.DataSource = (To-DataTable @($script:TtRows.Links))
    }
    $any = [bool]($script:Result -or $script:Tt)
    $btnSP.Enabled = $any; $btnSave.Enabled = $any; $btnCopy.Enabled = [bool]$script:Result
}
# двойной щелчок по ссылке — открыть её
foreach ($g in $gridTt, $gridLinks) {
    $g.Add_CellDoubleClick({ param($s, $e)
        if ($e.RowIndex -lt 0 -or $e.ColumnIndex -lt 0) { return }
        if ($s.Columns[$e.ColumnIndex].Name -ne 'Ссылка') { return }
        $v = [string]$s.Rows[$e.RowIndex].Cells[$e.ColumnIndex].Value
        if ($v -match '^https?://') { Open-Url $v }
    })
}

# Готово в окне: отдаём сайту. Если окно открыл не сайт, открываем сайт сами с одноразовым ключом.
function Send-ToSite($fr, $errs) {
    $fromSite = [bool]$script:Give
    if (-not $fromSite) { if (-not (Give-Start (New-Key))) { $lblStatus.Text = 'Не получилось связаться с сайтом. Закройте другие окна «Сборщика» и повторите.'; return } }
    Give-Fill $script:Result $script:Tt $fr $errs
    if (-not $fromSite) { Open-Url ($SiteUrl + 'turbo.html#kot/' + $script:Give.key) }
    $lblStatus.Text = 'Передаю на сайт…'
    $script:TookTimer = New-Object Windows.Forms.Timer; $script:TookTimer.Interval = 500
    $script:TookTimer.Add_Tick({
        if (-not $script:Give) { $script:TookTimer.Stop(); return }
        if ($script:Give.bye) { $script:TookTimer.Stop(); Give-Stop; $lblStatus.Text = 'Готово, сайт всё забрал. Окно можно закрыть.'; if ($Auto) { $form.Close() } }
    })
    $script:TookTimer.Start()
}
if ($Auto) {
    $form.Add_Shown({
        if ($tbLogin.Text -and $tbPass.Text) { $btnFetch.PerformClick() }
        else { $lblStatus.Text = 'Введите логин и пароль, отметьте «Запомнить пароль» и нажмите «Собрать всё и передать на сайт».' }
    })
}

$btnFetch.Add_Click({
    $cr = Ui-Creds
    if (-not $cr.pl.login -or -not $cr.pl.pw -or -not $cr.tt.login -or -not $cr.tt.pw) { [Windows.Forms.MessageBox]::Show('Введите логин и пароль.', 'Сборщик') | Out-Null; return }
    $btnFetch.Enabled = $false; $form.Cursor = 'WaitCursor'
    $errs = @()
    try {
        try { $script:Result = Fetch-Grades $cr.pl.login $cr.pl.pw $setStatus } catch { $errs += 'Оценки: ' + (Friendly $_.Exception.Message 'pl') }
        try { $script:Tt = Fetch-Timetable $cr.tt.login $cr.tt.pw $setStatus } catch { $errs += 'Расписание: ' + (Friendly $_.Exception.Message 'tt') }
        $fr = $null
        if ($All -or ($cbFiles.Checked -and -not $Auto)) {
            # вход в Platonus уже был (оценки) — файлы берём в той же сессии
            try { $fr = Fetch-CourseFiles $cr.pl.login $cr.pl.pw $setStatus -Reuse:([bool]$script:Result) } catch { $errs += 'Файлы курсов: ' + (Friendly $_.Exception.Message 'pl') }
        }
        if ($errs.Count -lt 2) { Save-Ui }
        Show-Result
        $parts = @()
        if ($script:Result) { $parts += "предметов: $(@($script:Result.Summary).Count)" }
        if ($script:TtRows) { $parts += "занятий в неделю: $(@($script:TtRows.Week).Count), ссылок: $(@($script:TtRows.Links).Count)" }
        if ($fr) { $parts += "файлов курсов: $($fr.Files)"; $btnFilesDir.Enabled = $true }
        $lblStatus.Text = 'Обновлено ' + (Get-Date).ToString('dd.MM.yyyy HH:mm') + $(if ($parts) { ' · ' + ($parts -join ' · ') } else { '' })
        if ($errs) { [Windows.Forms.MessageBox]::Show(($errs -join "`n`n"), 'Не всё получилось', 'OK', 'Warning') | Out-Null }
        if ($script:Result -or $script:Tt -or $fr) { Send-ToSite $fr $errs }
    } finally { $btnFetch.Enabled = $true; $form.Cursor = 'Default' }
})

# файлы курсов из учебной аудитории — отдельно от оценок
# «Новое: …» для сообщения
function Files-News($fr) {
    $t = ''
    if ($fr.Added) { $t += "`n`nНОВОЕ в Platonus: $($fr.Added)`n" + (($fr.AddedNames | ForEach-Object { '• ' + $_ }) -join "`n") + $(if ($fr.Added -gt 8) { "`n…" } else { '' }) }
    else { $t += "`n`nНовых файлов нет." }
    if ($fr.Gone) { $t += "`nУбраны из Platonus, но сохранены у вас: $($fr.Gone)." }
    $t
}
function Files-Done($fr) {
    $mb = [math]::Round($fr.Size / 1MB, 1)
    $lblStatus.Text = "Файлы курсов: $($fr.Files) ($mb МБ), одинаковых убрано: $($fr.Refs - $fr.Files)" + $(if ($fr.Failed) { ", не скачалось: $($fr.Failed)" } else { '' })
    $btnFilesDir.Enabled = $true
}
$btnFiles.Add_Click({
    $cr = Ui-Creds
    if (-not $cr.pl.login -or -not $cr.pl.pw) { [Windows.Forms.MessageBox]::Show('Введите логин и пароль.', 'Сборщик') | Out-Null; return }
    $btnFiles.Enabled = $false; $btnFetch.Enabled = $false; $form.Cursor = 'WaitCursor'
    try {
        $fr = Fetch-CourseFiles $cr.pl.login $cr.pl.pw $setStatus
        Save-Ui; Files-Done $fr
        [Windows.Forms.MessageBox]::Show("Готово: $($fr.Files) файлов по $($fr.Subjects) предметам." + (Files-News $fr) + "`n`nНа сайте: Настройки → Админ → «Собрать» → «Проверить папку» (или «Загрузить папку» → папка «Файлы курсов» рядом с программой).", 'Сборщик', 'OK', 'Information') | Out-Null
    } catch {
        [Windows.Forms.MessageBox]::Show("Не удалось скачать файлы курсов: $(Friendly $_.Exception.Message 'pl')", 'Сборщик', 'OK', 'Warning') | Out-Null
        $lblStatus.Text = 'Файлы курсов не скачались.'
    } finally { $btnFiles.Enabled = $true; $btnFetch.Enabled = $true; $form.Cursor = 'Default' }
})
$btnFilesDir.Add_Click({ if (Test-Path $FilesDir) { Start-Process explorer.exe "/select,`"$FilesDir`"" } })

$btnCheck.Add_Click({
    $cr = Ui-Creds
    if (-not $cr.pl.login -or -not $cr.pl.pw) { [Windows.Forms.MessageBox]::Show('Введите логин и пароль.', 'Сборщик') | Out-Null; return }
    $form.Cursor = 'WaitCursor'; $lblCheck.Text = 'Проверяю…'; $form.Refresh()
    $out = @()
    $l = Cooldown-Left
    if ($l -gt 0) { $out += "Platonus: подождите $l сек" }
    else { try { Mark-Run; Login-Platonus $cr.pl.login $cr.pl.pw; $out += 'Platonus ✓' } catch { $out += 'Platonus ✗ ' + (Friendly $_.Exception.Message 'pl') } }
    $l = Cooldown-Left $ttLastPath
    if ($l -gt 0) { $out += "Timetable: подождите $l сек" }
    else { try { Mark-Run $ttLastPath; [void](Login-Timetable $cr.tt.login $cr.tt.pw); $out += 'Timetable ✓' } catch { $out += 'Timetable ✗ ' + (Friendly $_.Exception.Message 'tt') } }
    $lblCheck.Text = $out -join '   '
    if (($out -join ' ') -notmatch '✗') { try { Save-Ui } catch {} }
    $form.Cursor = 'Default'
})

$btnOpen.Add_Click({
    try {
        if ($script:Result -or $script:Tt) {
            # оценки и расписание едут в ссылке после # — эта часть никуда не отправляется
            $url = $SiteUrl + '#data/' + (Pack-B64 (StudyPlay-Json $script:Result $script:Tt))
            if ($url.Length -gt 30000) { $url = $SiteUrl + '#data/' + (Pack-B64 (StudyPlay-Json $script:Result $null)) }
            Open-Url $url
            $lblStatus.Text = 'Открываю сайт… Данные загрузятся сами.'
        } else { Open-Url $SiteUrl }
    } catch {
        [Windows.Forms.MessageBox]::Show("Не удалось открыть сайт: $($_.Exception.Message)", 'Ошибка', 'OK', 'Warning') | Out-Null
    }
})

$btnSave.Add_Click({
    $dlg = New-Object Windows.Forms.SaveFileDialog
    $dlg.Filter = 'Книга Excel (*.xlsx)|*.xlsx'
    $dlg.FileName = 'Сборщик_' + (Get-Date).ToString('yyyy-MM-dd') + '.xlsx'
    $dlg.InitialDirectory = [Environment]::GetFolderPath('MyDocuments')
    if ($dlg.ShowDialog($form) -ne 'OK') { return }
    $form.Cursor = 'WaitCursor'
    try {
        $setStatus.Invoke('Сохраняю в Excel...')
        $sheets = @()
        if ($script:Result) { $sheets += @{ Name = 'Итоговые'; Rows = $script:Result.Summary }, @{ Name = 'Текущие'; Rows = $script:Result.Current } }
        if ($script:TtRows) { $sheets += @{ Name = 'Расписание'; Rows = $script:TtRows.Week }, @{ Name = 'Ссылки'; Rows = $script:TtRows.Links } }
        Save-Excel $sheets $dlg.FileName
        $script:LastFile = $dlg.FileName; $btnShow.Enabled = $true
        $lblStatus.Text = "Сохранено: $($dlg.FileName)"
    } catch {
        [Windows.Forms.MessageBox]::Show("Не удалось сохранить: $($_.Exception.Message)", 'Ошибка', 'OK', 'Warning') | Out-Null
    } finally { $form.Cursor = 'Default' }
})

$btnSP.Add_Click({
    $dlg = New-Object Windows.Forms.SaveFileDialog
    $dlg.Filter = 'Файл для сайта (*.json)|*.json'
    $dlg.FileName = 'studyplay_' + (Get-Date).ToString('yyyy-MM-dd') + '.json'
    $dlg.InitialDirectory = [Environment]::GetFolderPath('Desktop')
    if ($dlg.ShowDialog($form) -ne 'OK') { return }
    try {
        [IO.File]::WriteAllText($dlg.FileName, (StudyPlay-Json $script:Result $script:Tt), (New-Object Text.UTF8Encoding($false)))
        $script:LastFile = $dlg.FileName; $btnShow.Enabled = $true
        $lblStatus.Text = 'Готово! На сайте (и на телефоне): Оценки → Скачать → «Загрузить файл оценок» → этот файл.'
    } catch {
        [Windows.Forms.MessageBox]::Show("Не удалось сохранить: $($_.Exception.Message)", 'Ошибка', 'OK', 'Warning') | Out-Null
    }
})

$btnCopy.Add_Click({
    [Windows.Forms.Clipboard]::SetText((To-Text $script:Result))
    $lblStatus.Text = 'Скопировано! Вставьте в WhatsApp/Telegram через Ctrl+V.'
})

$btnShow.Add_Click({
    if ($script:LastFile -and (Test-Path $script:LastFile)) { Start-Process explorer.exe "/select,`"$($script:LastFile)`"" }
})

Show-LinkState
Fill-Browsers
Fit-Group $grpLogin; Fit-Group $grpLink

if ($TestJournal) {
    # режим проверки: показать сохранённые данные без входа на сайт
    $subjects = Json-Array ([IO.File]::ReadAllText($TestJournal, [Text.Encoding]::UTF8).TrimStart([char]0xFEFF))
    $form.Add_Shown({ $script:Result = Build-Result $subjects @{} '2026' '1'; Show-Result })
}

[void]$form.ShowDialog()
Give-Stop
