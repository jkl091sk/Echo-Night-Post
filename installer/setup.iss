[Setup]
AppName=Echo Night Post
AppVersion=1.0
AppPublisher=NYVEX
DefaultDirName={autopf}\Echo Night Post
PrivilegesRequired=lowest
OutputDir=output
OutputBaseFilename=EchoNightPost-Setup
SetupIconFile=..\source\icon.ico
UninstallDisplayIcon={app}\Echo Night Post.exe
WizardStyle=modern
Compression=lzma2
SolidCompression=yes
[Languages]
Name: "ru"; MessagesFile: "compiler:Languages\Russian.isl"
Name: "uk"; MessagesFile: "compiler:Languages\Ukrainian.isl"
Name: "en"; MessagesFile: "compiler:Default.isl"
[Tasks]
Name: "desktopicon"; Description: "{cm:CreateDesktopIcon}"
[Files]
Source: "..\Echo Night Post.exe"; DestDir: "{app}"
Source: "..\game\*"; DestDir: "{app}\game"; Flags: recursesubdirs
[Icons]
Name: "{autoprograms}\Echo Night Post"; Filename: "{app}\Echo Night Post.exe"
Name: "{autodesktop}\Echo Night Post"; Filename: "{app}\Echo Night Post.exe"; Tasks: desktopicon
[Run]
Filename: "{app}\Echo Night Post.exe"; Description: "{cm:LaunchProgram,Echo Night Post}"; Flags: nowait postinstall skipifsilent
