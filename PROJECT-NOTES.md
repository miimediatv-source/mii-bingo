# Mii-Bingo project notes

Paste into a new Claude Project (as instructions or a file), or keep beside the code for Claude Code.

## What it is
90-ball bingo for club nights at Madeley Club. Plain HTML, CSS and JavaScript on GitHub Pages. No build step and no backend. Sister app to dj-request (Mii-Music) and shares its dark brown and orange look, with the Rubik font.

## Files
- `bingo.js`: ticket engine, number nicknames, storage helpers
- `caller.html`, `tv.html`, `tickets.html`, `index.html` (phone ticket), `style.css`
- `fx.js`: confetti. `club.webp`: club building artwork
- `voices.js`, `record.html`: club voice recordings, shared as text files. Files in `voices/` load on every device (found through the GitHub API, then kept in IndexedDB)
- `test.js`: run with `node test.js` after any change to `bingo.js`

## Decisions so far
- Caller, TV board, printable tickets and phone tickets
- Ticket codes rebuild tickets, so there's no database and no names are stored
- Changing how `bingo.js` makes tickets breaks every ticket already printed
- Caller and TV talk through BroadcastChannel, so they must share a browser
- No AI copies of celebrity voices. Real people record the calls
- Phone tickets are for fun only: no money, no prizes. Club rules don't allow online bingo without a licence, so names and payment are logged for paper tickets only
- The club's own numbered tickets are added as batches per game. Winning numbers are typed in, because the app doesn't know what's printed on them
- Batches, sales list and printed sheet numbers live in localStorage on the caller laptop

## To check before using phone tickets for money or prizes
Gambling Commission guidance treats bingo over the internet as online bingo. Ask the Commission or the council's licensing team first.
Rules for bingo in clubs: https://www.gamblingcommission.gov.uk/authorities/guide/page/bingo-in-pubs-and-clubs

## Ideas for later
- Add the club's characters to the TV idle, number and winner screens (artwork needed from Ian)
- Phone tickets that see called numbers live (needs a backend)
- 75-ball, themed nights, sponsor messages on the TV
