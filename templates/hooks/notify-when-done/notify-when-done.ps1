# notify-when-done.ps1
# Events: Stop (Claude finished) and Notification (Claude needs input)
# Shows a Windows toast notification; falls back to an OSC 9 terminal
# notification (Windows Terminal) if toasts are unavailable.
# Config (env var): CLAUDE_NOTIFY_DRY_RUN=1 prints instead of notifying (tests).

[Console]::InputEncoding = [Text.Encoding]::UTF8
$hook = $null
try { $hook = [Console]::In.ReadToEnd() | ConvertFrom-Json -ErrorAction Stop } catch {}
if ($null -eq $hook) { exit 0 }

$root = if ($env:CLAUDE_PROJECT_DIR) { $env:CLAUDE_PROJECT_DIR } elseif ($hook.cwd) { [string]$hook.cwd } else { '.' }
$project = Split-Path -Leaf $root
$msg = if ($hook.hook_event_name -eq 'Notification' -and $hook.message) { [string]$hook.message } else { "Finished in $project" }
$msg = ($msg -replace '[\x00-\x1f<>&]', ' ')
if ($msg.Length -gt 200) { $msg = $msg.Substring(0, 200) }
$title = 'Claude Code'

if ($env:CLAUDE_NOTIFY_DRY_RUN -eq '1') { [Console]::Error.WriteLine("notify: $title - $msg"); exit 0 }

try {
  [Windows.UI.Notifications.ToastNotificationManager, Windows.UI.Notifications, ContentType = WindowsRuntime] | Out-Null
  [Windows.Data.Xml.Dom.XmlDocument, Windows.Data.Xml.Dom.XmlDocument, ContentType = WindowsRuntime] | Out-Null
  $xml = New-Object Windows.Data.Xml.Dom.XmlDocument
  $xml.LoadXml("<toast><visual><binding template=`"ToastGeneric`"><text>$title</text><text>$msg</text></binding></visual></toast>")
  # PowerShell's own AppUserModelID, so the toast shows without registering an app.
  $appId = '{1AC14E77-02E7-4E5D-B744-2EB1AE5198B7}\WindowsPowerShell\v1.0\powershell.exe'
  [Windows.UI.Notifications.ToastNotificationManager]::CreateToastNotifier($appId).Show([Windows.UI.Notifications.ToastNotification]::new($xml))
} catch {
  $esc = [char]27; $bel = [char]7
  @{ terminalSequence = "$esc]9;${title}: $msg$bel" } | ConvertTo-Json -Compress
}
exit 0
