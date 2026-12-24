' Sborshik: grades, files (Platonus) and schedule (Timetable) for the site alantesterr.github.io/kot
' Double-click opens the window. The site buttons run it with -Auto kot-data:<what>
Set fso = CreateObject("Scripting.FileSystemObject")
dir = fso.GetParentFolderName(WScript.ScriptFullName)
extra = ""
Set rx = New RegExp
rx.Pattern = "^kot-data:[a-z]+/?\?k=([a-z0-9]{16,40})$"
Set qx = New RegExp
qx.Pattern = "^kot-data:auto([gsf]{1,3})/?\?k="
For Each a In WScript.Arguments
  If LCase(a) = "-auto" Then extra = extra & " -Auto"
  If InStr(LCase(a), "kot-data:schedule") = 1 Then extra = extra & " -Schedule"
  If InStr(LCase(a), "kot-data:files") = 1 Then extra = extra & " -Files"
  If InStr(LCase(a), "kot-data:all") = 1 Then extra = extra & " -All"
  Set m = rx.Execute(a)
  If m.Count = 1 Then extra = extra & " -Key " & m(0).SubMatches(0)
  Set m = qx.Execute(a)
  If m.Count = 1 Then extra = extra & " -Quiet -Want " & m(0).SubMatches(0)
Next
CreateObject("WScript.Shell").Run "powershell.exe -NoProfile -STA -ExecutionPolicy Bypass -WindowStyle Hidden -File """ & dir & "\sborshik.ps1""" & extra, 0, False
