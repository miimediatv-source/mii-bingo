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

## Club voices

1. Each person opens `record.html`, records their numbers and presses **Send my recordings**. It makes a `bingo-voice-name.txt` file.
2. On the caller laptop, tick **Read numbers aloud**, press **Add club voices** and pick the files.

Recordings stay on that laptop, in that browser, so keep the files as a backup. Numbers nobody has recorded use the computer voice. Don't upload voice files to this public repo unless everyone in them is happy with that.

## How ticket checking works

A ticket's code always rebuilds the same ticket, so the caller page can check it without a database. The code also holds the time the ticket was made, and tickets made after the first number are turned down. This stops casual cheating, but somebody technical could fake a code. Don't rely on phone tickets for money or prizes.

## Tests

`node test.js` checks 120,000 tickets against the 90-ball rules.
