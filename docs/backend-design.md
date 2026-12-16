# Remote multiplayer — backend design (draft)

Status: **proposal, nothing built yet.** Decisions so far: remote play is the target; the next player must only ever receive the bottom strip of the previous section; notifications are email; real accounts come later.

## Goals / non-goals

- A game is three sections (head, body, legs) drawn by three people on their own devices, asynchronously.
- Player N+1 can see **only** the bottom strip of player N's section until the game is complete. This is enforced by the server, not the UI.
- Invites and turn notifications go out by email with a link. No password, no signup form for invitees.
- Non-goals for the test: passwords, social login, push notifications, moderation tooling, payments.

## Stack (recommended)

Supabase: Postgres + Row Level Security, Storage (private buckets), anonymous auth, Edge Functions (email via Resend or Supabase SMTP). Free tier is enough for a small test. Firebase would work too; this doc assumes Postgres because the data is relational and RLS gives us the visibility rule declaratively.

## Identity

- On first open the app calls `signInAnonymously()` and stores a `profiles` row with the display name the tester typed.
- An invite link `…/?join=<token>` claims a player slot for whoever opens it (anonymous user created on the fly). Tokens are single-use and expire.
- Later: "upgrade" the anonymous user with Apple/Google/magic-link so history is kept. An anonymous user who clears their browser storage loses access — acceptable for the test; the emailed link re-claims the slot only if it was never claimed.

## Data model

```sql
create table profiles (
  id uuid primary key references auth.users on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 14),
  email text,                                  -- optional until accounts exist
  created_at timestamptz default now()
);

create table games (
  id uuid primary key default gen_random_uuid(),
  theme text not null,
  seconds int not null,                        -- drawing time per section
  creator_id uuid not null references profiles,
  status text not null default 'drawing' check (status in ('drawing','complete','expired')),
  phase int not null default 0 check (phase between 0 and 2),   -- whose turn it is
  created_at timestamptz default now(),
  completed_at timestamptz,
  stitched_path text                           -- private/final.png, set on completion
);

-- one row per seat (head/body/legs)
create table game_players (
  game_id uuid references games on delete cascade,
  phase int check (phase between 0 and 2),
  user_id uuid references profiles,            -- null until the invite is claimed
  display_name text not null,
  invite_email text,
  invite_token uuid default gen_random_uuid(), -- single-use, nulled on claim
  invite_expires_at timestamptz,
  status text not null default 'waiting' check (status in ('waiting','invited','drawing','done')),
  primary key (game_id, phase)
);

create table sections (
  game_id uuid references games on delete cascade,
  phase int,
  full_path text not null,                     -- bucket "sections-full": {game}/{phase}.png
  strip_path text,                             -- bucket "sections-strip": {game}/{phase}.png (112px tall)
  submitted_at timestamptz default now(),
  primary key (game_id, phase)
);

-- the creator's address book (replaces the hard-coded Joe/Sam/Peter)
create table friends (
  owner_id uuid references profiles,
  name text not null,
  email text,
  friend_user_id uuid references profiles,
  primary key (owner_id, name)
);
```

## The hidden-strip rule

Two storage buckets, both private:

| Bucket | Content | Who can read |
|---|---|---|
| `sections-full` | the whole section PNG | the author always; **everyone in the game only after `games.status = 'complete'`** |
| `sections-strip` | bottom 112 px of the section (covers the 56 px carry-over strip and the 112 px peek on the pass screen) | the **next** player (`phase + 1`) while it is their turn |

Storage policies (sketch):

```sql
-- full image: author, or any participant once complete
create policy full_read on storage.objects for select using (
  bucket_id = 'sections-full' and exists (
    select 1 from game_players me join games g on g.id = me.game_id
    where me.user_id = auth.uid()
      and (storage.foldername(name))[1] = g.id::text
      and (g.status = 'complete'
           or (storage.filename(name) = me.phase::text || '.png'))     -- own section
  )
);
-- strip: only the next seat, only after the previous one submitted
create policy strip_read on storage.objects for select using (
  bucket_id = 'sections-strip' and exists (
    select 1 from game_players me
    where me.user_id = auth.uid()
      and (storage.foldername(name))[1] = me.game_id::text
      and storage.filename(name) = (me.phase - 1)::text || '.png'
  )
);
```

The strip is produced **server-side**. The client uploads only the full PNG; an Edge Function crops the bottom 112 px and writes the strip. (If we start with a client-generated strip for speed, a cheating author could only hurt their own game, but server-side cropping is the correct end state because it guarantees the strip matches the real bottom edge.)

## Server operations (Edge Functions / RPC)

| Operation | What it does | Emails |
|---|---|---|
| `create_game(theme, seconds)` | creates `games` + seat 0 for the creator | – |
| `submit_section(game, phase, png)` | checks it's this user's turn; stores full; crops strip; marks seat done; advances `phase` | next player, or all three on completion |
| `send_invites(game, [{name,email}×2])` | only after seat 0 is done; creates seats 1–2 with tokens; emails seat 1 | seat 1 |
| `claim_invite(token)` | binds the current anonymous user to the seat; nulls the token | – |
| `complete_game(game)` | called by `submit_section` for phase 2: stitches final PNG, sets `complete`, opens `sections-full` | all three |
| `list_my_games()` | games I'm seated in, with status and whose turn | – |
| cron `nudge_and_expire` | reminder email after 48 h of inactivity; mark `expired` after 7 days | reminder |

Email content: a short "Alex sent you a eQc — draw the body" with the link and the drawing time; the strip is **not** embedded in the email (keeps the rule intact and the mail small).

## Client interface (the seam in the code)

`js/core/game.js` currently holds all state in memory. Introduce a repository port so the UI doesn't care where state lives:

```js
// js/core/repository.js  (the real contract lives there; this is the original sketch)
/**
 * @typedef {Object} GameRepository
 * @property {(theme:string, seconds:number) => Promise<{gameId:string}>} createGame
 * @property {(gameId:string, phase:number, png:Blob) => Promise<{next:"send"|"waiting"|"reveal"}>} submitSection
 * @property {(gameId:string, invites:{name:string,email:string}[]) => Promise<void>} sendInvites
 * @property {(token:string) => Promise<{gameId:string, phase:number, theme:string, seconds:number, from:string}>} claimInvite
 * @property {(gameId:string) => Promise<{stripUrl:string, from:string, part:string}>} getTurn
 * @property {(gameId:string) => Promise<void>} quitGame
 * @property {(gameId:string) => Promise<{url:string, credits:{part:string,player:string}[]}>} getReveal
 * @property {() => Promise<GameSummary[]>} listMyGames
 * @property {() => Promise<Friend[]>} listFriends
 * @property {(name:string, email?:string) => Promise<Friend>} addFriend
 */
```

- `js/data/local-repository.js` — the current in-memory behaviour (single device, pass-the-iPad). Keeps offline/demo mode and the existing tests working.
- `js/data/supabase-repository.js` — the remote implementation.
- Selected in `main.js` (e.g. `?mode=local` or by config).

What changes in the UI:
- **Pass screen** becomes "waiting for Sam" (status view) on the sender's device, and the **recipient's** device opens straight into the draw screen via the invite link, with the carry-over strip fetched from `getTurn`.
- **My eQc's** is fed by `listMyGames()`: finished drawings, plus in-progress games with whose-turn status.
- **Reveal** is reachable on every player's device when the game completes (email link), fed by `getReveal`.
- `core/game.js` keeps the pure rules (turn order, who may submit, valid picks) as validators shared by the local repo and as test oracles for the SQL/RLS behaviour; it stops being the source of truth for remote games.

## Abuse and privacy

- Invite emails go to arbitrary addresses → cap invites per user per day, one email per address per game, always show the sender's display name, include an unsubscribe/"not me" link.
- Tokens are unguessable UUIDs, single-use, expire (7 days).
- Storing emails: keep to what's needed, document deletion on request, never log them in the client or analytics.
- RLS on every table; no service-role key in the browser; Edge Functions hold the secrets.
- Drawings from children? Decide the audience before launch — it changes consent/age requirements (see the Age field on the profile screen).

## Build order

1. ✅ Done — `GameRepository` contract (`js/core/repository.js`) + `LocalRepository` (`js/data/local-repository.js`); the UI now goes through it. Differences from the sketch above: `getTurn(gameId)` returns the strip plus theme/seconds; `submitSection` receives a canvas (remote will upload a PNG); `sendInvites` takes `{name,email}` and the local one ignores email; `getReveal`/`listMyGames` are async.
2. Supabase project: schema, RLS, buckets, policies. Write SQL tests (pgTAP or scripted) for the visibility rule — *player 2 cannot read player 1's full image until complete*.
3. `submit_section` + strip cropping + `create_game` + `claim_invite`; `SupabaseRepository` for those.
4. Email: invite + turn + completion + reminder.
5. Wire UI: invite link entry, waiting state, My eQc's from `listMyGames`, reveal-by-email.
6. Hosting + install-to-home-screen setup, then a real test with 3 testers on 3 iPads.

## Open questions

- Who may start a game with a stranger — only invitees by email, or also a public link anyone can claim? (Email-only is simpler and safer.)
- Can a creator replace an invitee who never plays? (Suggest: yes, re-invite after 48 h.)
- Do testers need to *see* each other's finished drawings in My eQc's after completion? (Assumed yes.)
- Audience age range (affects accounts, email consent, data handling).
- Region/data residency for the Supabase project.
