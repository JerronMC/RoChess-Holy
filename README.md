# RoChess
Contributors: Jerron, Claude

**Notice:** not Chess.com, and not affiliated with or endorsed by Chess.com.

## Get the APK
1. Create a GitHub repo and upload these files, keeping `.github/workflows/build-apk.yml`.
2. Actions tab > Build APK > Run workflow.
3. Download the `RoChess-apk` artifact, unzip, install.

## Website
Settings > Pages > deploy from branch `main`, root.

## Limits
- Accounts, Elo and leaderboard are saved per device. No cross-device sync.
- Online play is peer to peer: players swap codes. A public STUN server helps them connect; some mobile networks may still block it.
- Smart cheat is for the username `Jerron Tho`. Online opponents see that assist is on. Local accounts are not secure identity.
- Debug APK: a new build may require uninstalling the old one, which erases saved data.
