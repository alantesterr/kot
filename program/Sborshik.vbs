' Sborshik: grades, files (Platonus) and schedule (Timetable) for the site alantesterr.github.io/kot
' Double-click opens the window. The site buttons run it with -Auto kot-data:<what>
Set fso = CreateObject("Scripting.FileSystemObject")
dir = fso.GetParentFolderName(WScript.ScriptFullName)
extra = ""
For Each a In WScript.Arguments
  If LCase(a) = "-auto" Then extra = extra & " -Auto"
  If InStr(LCase(a), "kot-data:schedule") = 1 Then extra = extra & " -Schedule"
  If InStr(LCase(a), "kot-data:files") = 1 Then extra = extra & " -Files"
  If InStr(LCase(a), "kot-data:all") = 1 Then extra = extra & " -All"
Next
CreateObject("WScript.Shell").Run "powershell.exe -NoProfile -STA -ExecutionPolicy Bypass -WindowStyle Hidden -File """ & dir & "\sborshik.ps1""" & extra, 0, False
