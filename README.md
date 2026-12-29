# MyRoots

Record the stories, names and proverbs of the people you love, in their own language, and turn them into a family storybook. Built for Yoruba, Igbo, Hausa and Nigerian Pidgin first.

One Expo (React Native, TypeScript) codebase runs on **Android, iOS and the web**.

## How it works

1. Sign up, create a **family circle** and share the invite code.
2. Pick a language and a question (the first ones are "How did you get your name?" and "Share a proverb"), then **record**. Recording works offline and uploads later.
3. A speech model drafts the **transcript**. A family member listens and **fixes it**, with a tone-mark keyboard row for Yoruba, Igbo and Hausa letters.
4. Claude drafts an **English translation** beside the original.
5. Stories are grouped into chapters and exported as a **PDF storybook**.

Transcripts are machine drafts. The app marks stories "Checked by family" once a person has corrected them.

## Project layout

```
src/app/            screens (Expo Router)
src/components/     shared UI
src/lib/            Supabase client, offline upload queue, API calls, PDF export
supabase/migrations database schema + security rules
supabase/functions  transcribe (speech-to-text) and translate (Claude) server functions
eas.json            build profiles
.github/workflows   one-click Android APK build
```

## Setup

### 1. Supabase (backend)

1. Create a project at supabase.com.
2. Run the files in `supabase/migrations` in order in the SQL editor.
   Under Authentication > Sign In / Providers > Email, set the minimum password length to 8.
3. Under Authentication, for a quick beta you may switch off "Confirm email".
4. Copy the project URL and anon key into `.env` (see `.env.example`).
5. Deploy the functions with the Supabase CLI:

   ```bash
   supabase functions deploy transcribe
   supabase functions deploy translate
   supabase functions deploy password-auth --no-verify-jwt
   supabase functions deploy backup-export --no-verify-jwt
   supabase secrets set ANTHROPIC_API_KEY=...            # translation
   supabase secrets set TRANSCRIBE_URL=... TRANSCRIBE_KEY=... TRANSCRIBE_MODEL=...   # speech-to-text
   ```

`TRANSCRIBE_URL` is any speech-to-text endpoint that follows the OpenAI `/v1/audio/transcriptions` format. Changing provider or model is only a change to these secrets.

### 2. Run it

```bash
npm install
npm run web        # in the browser
npm run android    # needs a device or emulator
npm test           # the upload queue, sign-in and backup rules
```

### 3. Build the Android beta (APK)

1. Create a free account at expo.dev and an **access token** (Account settings > Access tokens).
2. In this repo: Settings > Secrets and variables > Actions > New repository secret, name `EXPO_TOKEN`.
3. The Supabase URL and public (publishable) key are already in `eas.json`. They are designed to be public; never put the secret/service key there.
4. Actions tab > "Build Android beta (APK)" > Run workflow. The log ends with a download link; share it with testers.

The first Android build must create a signing key. If the non-interactive build stops on credentials, run `npx eas-cli build --platform android --profile preview` once from a computer and answer yes when it offers to generate a keystore. After that the workflow works on its own.

Testers open the link on an Android phone and allow "install unknown apps".

### 4. iPhone testers

iPhones cannot install an APK. Until you join the Apple Developer Program (for TestFlight), iPhone testers can use the web version in Safari and choose Share > Add to Home Screen.

## Keeping it safe

**Sign-in.** The app signs people in through `supabase/functions/password-auth`, which pauses an account after 5 wrong
passwords in 15 minutes (or 20 in an hour from anywhere) and refuses short or leaked passwords. `core.ts` there explains
how it stops bots from going around it. To let someone in early:
`delete from private.sign_in_attempts;` in the SQL editor.

**CAPTCHA.** The app shows Cloudflare Turnstile as soon as a site key is saved, with no new build:

1. In Cloudflare, create a Turnstile widget for `myroots.expo.app`.
2. In the Supabase SQL editor:
   `insert into private.settings values ('captcha_site_key', '<site key>') on conflict (key) do update set value = excluded.value;`
3. Check the box appears on the sign-in page. Then in Supabase, Authentication > Attack Protection, turn on CAPTCHA,
   choose Turnstile and paste the **secret** key.

To switch it off, do step 3 in reverse first, then `delete from private.settings where key = 'captcha_site_key';`.

**Backups.** A private repository, `myroots-backups`, copies the database and recordings every night and tests the copy.
Its README explains how to restore.

## Undoing a bad update

- **Website:** run "Roll back website" in the Actions tab with an earlier deployment ID, which you can find under
  Hosting on expo.dev. Or revert the commit and run "Deploy web preview".
- **Android:** run "Roll back Android" in the Actions tab with a build number from the Releases page. The last 10 are kept.
- **Database:** restore from `myroots-backups`.

## Roadmap

- Tap a word to hear that moment of the recording (needs word timestamps)
- Human review service for translations
- Print-on-demand ordering and QR codes in the book that play the original audio
- Weekly prompt reminders
- Landing page
