# RoChess 3.0 · Holy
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

## 3.0 changes
- New UI, loading screen and game style; board coordinates (a-h, 1-8)
- Checkmate, resignation, stalemate, draw and time-out animations
- New piece set, 14 new shop items (boards, piece colors, piece styles), redeem codes
- Settings tab; Admin panel (Jerron Tho only, 60+ tools)
- Backup is now called Save / Load save
- Fixed: solving lessons overwrote your loss count
- Drag to move: hold a piece, drag to a legal square (toggle in Settings)
- Legend Clash 2v2: team up with a legend, moves alternate between teammates
