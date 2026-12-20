# RoChess 5.0 · Holy
Contributors: Jerron, Claude

**Notice:** not Chess.com, and not affiliated with or endorsed by Chess.com.

## Set up cloud accounts (once)
1. Create a free project at supabase.com.
2. SQL Editor: paste and run `supabase.sql`.
3. Authentication > Providers > Email: turn **Confirm email** OFF.
4. Project Settings > API: copy the Project URL and the anon public key.
5. Confirm the Supabase Project URL and anon public key at the top of `app.js` match Project Settings > API. Supabase project URLs use the `https://<project-ref>.supabase.co` format.
6. **Sign up as `Jerron` first.** The owner/admin account is the username `Jerron`, and whoever registers it first owns it.

Without these two values the game still works, but accounts stay on each device.

If sign-up shows **Email rate limit exceeded**, wait for the limit to reset and check that email confirmation is off. Supabase's default email service is rate-limited; configure a custom SMTP provider in the project's Authentication settings if you need reliable email delivery. The app cannot bypass Supabase's auth limits.

## Get the APK
1. Create a GitHub repo and upload these files, keeping `.github/workflows/build-apk.yml`.
2. Actions tab > Build APK > Run workflow.
3. Download the `RoChess-apk` artifact, unzip, install.

## Website
Settings > Pages > deploy from branch `main`, root. Use the same `app.js` so the site and the app share accounts.

## Limits
- Online play is peer to peer: players swap codes. Some mobile networks may block it.
- Passwords are handled by Supabase Auth. Smart assist is for the username `Jerron`.
- Debug APK: a new build may need the old one uninstalled first. Your account now lives in the cloud, so log in again afterwards.

## 5.0 changes
- Sign up or log in only. Progress saves to the cloud and is shared by the website and the app
- New logo and icon, Chess.com-style UI, smoother animations
- Bot thinking runs in a background worker, so moves no longer lag
- 3D-shaded pieces and new styles: Realistic, Cartoon, Simple, Glass, Retro
- Shop as a list with more boards, colors and styles
- Famous players with chat, smarter bots, real wood-tap sounds
- Resign animation, edit account and avatar in Settings, Liquid Glass (beta)
- Assist menu works on the current game; Fool's Mate and Scholar's Mate added
- More lessons, puzzles and guide topics, bigger admin panel
- Fixed sideways scrolling and the oversized background

## Older versions
See the Change log tab in the app.
