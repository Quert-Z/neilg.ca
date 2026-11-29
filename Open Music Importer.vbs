Option Explicit
Dim shell, files, root, command
Set shell = CreateObject("WScript.Shell")
Set files = CreateObject("Scripting.FileSystemObject")
root = files.GetParentFolderName(WScript.ScriptFullName)
shell.CurrentDirectory = root
command = root & "\node_modules\.bin\electron.cmd"
If Not files.FileExists(command) Then
  MsgBox "Run pnpm install in the neilg.ca folder to install Electron.", vbExclamation, "Music Importer"
  WScript.Quit 1
End If
shell.Run """" & command & """ desktop\main.cjs", 0, False
