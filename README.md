# Mii-Bingo

90-ball bingo for a club night. It runs in a browser, with no sign-in, app or database.

| Page | Who it's for |
|---|---|
| `caller.html` | The caller: draws numbers, checks tickets, opens the TV board |
| `tv.html` | The big screen: opened from the caller page |
| `tickets.html` | Prints paper tickets, six to an A4 sheet |
| `record.html` | Anyone lending their voice: records the calls on a phone or laptop |
| `index.html` | A ticket on your phone, for free games |

## Running a game

1. Print tickets, or let people scan the QR code on the TV.
2. Open `caller.html` on a laptop and press **Open on TV**. Drag that window to the second screen and press F11. Both windows must be in the same browser on the same laptop.
3. Pick 1 line, 2 lines or full house, then press **Call first number**. The space bar works too.
4. When someone shouts, type their ticket code under **Check a ticket**.

The TV shows a winner screen with confetti as soon as a winning ticket is checked. It clears itself, or goes when you call the next number.

Refreshing the caller page doesn't lose the game.

## Selling paper tickets

Everything goes under **Tickets for this game** on the caller page and locks at the first number. Once anything is listed, only listed tickets can win.

**Your own numbered tickets (shop-bought books)**

1. Before each game, add the batch: first and last ticket number.
2. When you've finished selling, change the end number to the last ticket sold, so unsold ones can't win.
3. Names are optional. Type a ticket number (1042) or a run (1042-1047) and who bought it.
4. When someone shouts, type their ticket number, then read off the winning numbers. The app can't see what's printed on your own tickets, so check them against the real ticket.

**Tickets printed from the app**

1. Print them on the laptop you'll call from. Each sheet has a number.
2. Type the sheet number and name once they've paid.
3. When someone shouts, type the ticket code. The app knows the numbers, so that's all it needs.

The list stays on that laptop. Starting a new game offers to clear it, and carries on from the last ticket sold.

**Don't sell phone tickets.** The Gambling Commission's rules for clubs without a bingo licence don't allow bingo to be played online in any way. Players must also be members or their guests, and over 18: https://www.gamblingcommission.gov.uk/licensees-and-businesses/guide/page/exempt-gaming-in-clubs-and-institutions

## Club voices

1. Each person opens `record.html`, records their numbers and presses **Send my recordings**. It makes a `bingo-voice-name.txt` file.
2. **To use them on every device:** upload the files to the `voices` folder in this repo. The caller page finds them by itself.
3. **To keep them on one laptop:** tick **Read numbers aloud**, press **Add club voices** and pick the files instead.

This repo is public, so only upload voices of people who are happy with that. Each device keeps a copy, so voices still work if the internet drops. Numbers nobody has recorded use the computer voice.

## How ticket checking works

A ticket's code always rebuilds the same ticket, so the caller page can check it without a database. The code also holds the time the ticket was made, and tickets made after the first number are turned down. This stops casual cheating, but somebody technical could fake a code. Don't rely on phone tickets for money or prizes.

## Tests

`node test.js` checks 120,000 tickets against the 90-ball rules.
