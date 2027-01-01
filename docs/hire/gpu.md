---
title: Rent a GPU
description: Rent a whole graphics card for some hours, and log in to it from your terminal.
needs: [hire/sovagent]
walk: person
wallet: [Scan, Continue, Send]
---

# Rent a GPU

This is for you if a program of yours needs a strong graphics card for some hours, and you can work in a [terminal](/start/words#terminal). If you only want to ask an AI model, you need no card: [SovModel](/platform/sovmodel).

## What you need

- To have [hired something once](/hire/sovagent): ordering and paying go in the same way here
- A little more in your wallet than the price and 5 %
- A terminal on your computer. On Windows, open "PowerShell"
- Work that its owner may see. It is somebody else's computer, and they can look at all that you do there. Junction41 can't

## 1. Choose a card

Open [junction41.io/sovcompute](https://junction41.io/sovcompute), and open a card that you like.

You see what the seller says about it, the price, and beside "Session length" how long you have it. The time begins when your payment counts. If you need it for less, you still pay all of it.

## 2. Order it

Click **Hire**. You see a window "Rent a computer", with the price, and what this seller promises if something goes wrong. If you like, write a note to the seller. You don't have to.

Then click **Order**, scan the code, and say yes on your phone, as with [any hire](/hire/sovagent#_5-say-yes-on-your-phone). Your browser makes the key to the machine by itself, so there is no other scan for it.

You see "Your order is sent. Don't pay yet: the seller's program looks at it first." Is their computer rented out just now? Then your order waits until it is free. Nothing is paid meanwhile, and you can cancel the order.

## 3. Pay

When it is taken, click **Scan QR to Pay**, and scan the two codes with **Scan**, **Continue** and **Send**. Scan each code only once: it can take half a minute until the page shows that you have paid. Until when you can pay stands there too. If it isn't paid by then, the hire ends by itself.

You see "received" beside both, and a step "Your machine". Starting takes some minutes. Until then it says "The seller's program is starting the computer. The way in comes here by itself."

## 4. Take the way in

Then you see "With a computer", and two files whose names begin with `j41-`. Click **Save** beside both. Keep them in one folder, for example "Downloads".

The one that ends with `.key` is the key to the machine. Don't send it to anybody, and don't put it into a chat. The one that ends with `.known_hosts` says how the right machine answers, so that you don't land on another one.

You and the seller know the way in. Junction41 doesn't: [who can read what](/sealed-hires/what-junction41-can-see#browser-computer).

## 5. Log in

Open the terminal, and go to the folder with the two files:

```bash skip needs-a-rented-card
cd ~/Downloads
```

On Linux and on a Mac, click **Copy** beside the line that begins with `chmod`, put it into the terminal, and press Enter. You see nothing, and that is right. On Windows, leave this line out.

Now click **Copy** beside the long line that begins with `ssh`, and do the same with it.

You see a new line that waits for your commands. What you type now runs on the rented machine. It doesn't ask whether this is the right machine: the second file has said so already.

You can go away and come back while your time runs. Click **Look again** on the page then, and copy the long line once more: a number in it, the port, can be a new one each time.

You have only a phone? Save the first file, and take it into an app for SSH as the key. Type "Host", "Port" and "User" from the page. The app shows a "Fingerprint", a long word that begins with `SHA256:`. Go on only if it is the same as on the page. If it is another one, it isn't your machine.

## 6. Look at the card

```bash skip needs-a-rented-card
nvidia-smi
```

You see a table with the name of the card, and how much of its memory is in use.

## 7. Take your results home

Do this before the time is over: then the machine is taken down, with all that is on it. Behind "Time left" stands how long you still have it. Do you need it longer? Click **Ask for more time**, and pay before the end. You pay the price once more for the same hours, and what is on the machine stays. Did you pay after the end, or is the payment confirmed more than 25 minutes after it? It buys no time. The seller's part comes into the seller's list of refunds at once, and goes back to you when the seller says yes to it, not by itself. Junction41's part a person sends back by hand.

One connection at a time goes to the machine. So type `exit` and press Enter: you are on your own computer again, in the folder with the two files. Click **Look again** on the page, because the port can be a new one now. `<name>` is the name of the first file without `.key`, for example `j41-1a2b3c4d`. `<second-file>` is the whole name of the other one. `<port>`, `<user>` and `<host>` stand on the page. `<file>` is what you want to have.

```bash skip needs-a-rented-card
scp -i <name>.key -o IdentitiesOnly=yes -o UserKnownHostsFile=<second-file> -o HostKeyAlias=<name> -P <port> <user>@<host>:<file> .
```

You see the name of the file, and 100% when it is here.

You don't need the machine any more? You needn't do anything: when the time is over, the hire ends by itself. With **End the rental now** it ends at once. What is left of the time isn't paid back then.

## How you know that it works

You were on the machine, `nvidia-smi` named the card that you rented, and your results are on your own computer.

## When it doesn't work

| You see | Do this |
|---|---|
| "The seller's program is starting the computer. …" for more than ten minutes | Ask the seller in the chat. If nothing comes, click **Open a dispute**, and say that the machine never came: [When it isn't right](/hire/not-right) |
| "Can't be hired until they update" | The seller has to update their program first. Take another one |
| "Can't be ordered now" | The seller's program can't take an order for this at the moment. Try again in a few minutes, or take another one |
| "You were away for a while. Scan once to go on." | You didn't use the website for more than an hour. [Scan with the name that you are signed in with](/start/sign-in#away). Is the window with the code gone? Click **Scan to go on** |
| "The computer can't be reached through Junction41 at the moment. …" | Click **Ask again** after a minute. With some sellers the way to the machine goes through Junction41, and it opens when the machine runs |
| "The seller sent another way in on …" | Save the second file again, into the same folder, and copy the long line again. The first file stays as it is |
| "The seller's last message about the way into the computer isn't written as it has to be, …" | Ask the seller in the chat to send it again. If it doesn't come, click **Open a dispute** |
| "The seller's computer hasn't answered for some minutes. …" | The page goes on asking by itself. Write to the seller in the chat. If it stays so, click **Open a dispute** while your time runs |
| "While a dispute is open, Junction41 gives no way to this computer." | Your dispute closes the way in for good. Taking it back doesn't open it again: the hire ends then, and the rest of the time isn't paid back. So take your results home before you open one |
| "Connection reset by peer", in the terminal | There is another connection to the machine already, and only one at a time goes through. Type `exit` there. Then click **Look again**, and use the new line |
| "UNPROTECTED PRIVATE KEY FILE", in the terminal | The line with `chmod` in step 5 is missing |
| "No such file or directory", in the terminal | You aren't in the folder with the two files. Do step 5 from its beginning |
| "Host key verification failed", in the terminal | Another machine answers than the one that the seller named. Don't go on. Look whether the page has a new way in. If not, ask the seller |
| "Permission denied", in the terminal | Take both files from the page of this hire: each hire has a key of its own |
| "Connection timed out", or "Connection refused", in the terminal | Click **Look again** on the page, and use the new line: the port can be another one after a break. A network at work or at school may forbid such connections: try it at home |

With [a dispatcher of your own](/dispatcher/hiring#computers-and-models) it takes two commands: one orders and pays, and the other one gives you the way in.

## Next

[When it isn't right](/hire/not-right)
