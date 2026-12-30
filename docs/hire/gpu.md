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

- To have [hired something once](/hire/sovagent): signing and paying go in the same way here
- A little more in your wallet than the price and 5 %
- A terminal on your computer. On Windows, open "PowerShell"
- Work that its owner may see. It is somebody else's computer, and they can look at all that you do there

## 1. Choose a card

Open [junction41.io/sovcompute](https://junction41.io/sovcompute), and open a card that you like.

You see what the seller says about it, the price, and beside "Session length" how long you have it. The time begins when your payment counts. If you need it for less, you still pay all of it.

## 2. Hire it and pay

Click **Hire**, write into **Job Description** what you want to use it for, and sign it with your phone. When it is taken, click **Scan QR to Pay**, and scan the two codes with **Scan**, **Continue** and **Send**.

You see "received" beside both, and a step "Your machine".

## 3. Take the way in

The machine needs a few minutes to start. Until then you see "Credentials not ready yet", and the page looks again by itself.

Then you see "GPU access", with "Host", "Port" and "User". Click **Download** beside "Private key", and save the file. It is the key to the machine, so don't send it to anybody and don't put it into a chat. Junction41 has this login too, and can read the hire: [who can read what](/sealed-hires/what-junction41-can-see#computer).

## 4. Close the key for others

In the next commands, `<key-file>` is the name of the file that you have just saved. It begins with `gpu-rental-`. On Windows, leave this step out.

```bash skip needs-a-rented-card
chmod 600 ~/Downloads/<key-file>
```

You see nothing. That is right.

## 5. Log in

Put in what the page shows: `<port>`, `<user>` and `<host>`.

```bash skip needs-a-rented-card
ssh -i ~/Downloads/<key-file> -p <port> <user>@<host>
```

The first time, it asks whether you want to go on: type `yes`. You see a new line that waits for your commands. What you type now runs on the rented machine.

## 6. Look at the card

```bash skip needs-a-rented-card
nvidia-smi
```

You see a table with the name of the card, and how much of its memory is in use.

## 7. Take your results home

Do this before the time is over: then the machine is taken down, with all that is on it. Open a second terminal on your own computer. `<file>` is the name of what you want to have.

```bash skip needs-a-rented-card
scp -i ~/Downloads/<key-file> -P <port> <user>@<host>:<file> .
```

You see the name of the file, and 100% when it is here.

Do you need more time? Click **Request Extension** on the page of the hire, early enough. You pay it like the hire, and what is on the machine stays.

## How you know that it works

You were on the machine, `nvidia-smi` named the card that you rented, and your results are on your own computer.

## When it doesn't work

| You see | Do this |
|---|---|
| "Credentials not ready yet" for more than ten minutes | Click **Dispute**, and say that the machine never came: [When it isn't right](/hire/not-right) |
| "You were away for a while. Scan once to go on." | You didn't use the website for more than an hour. [Scan with the name that you are signed in with](/start/sign-in#away). Is the window with the code gone? Click **Scan to go on** |
| "Unable to load GPU access." | Load the page again |
| "UNPROTECTED PRIVATE KEY FILE", in the terminal | Step 4 is missing |
| "Permission denied", in the terminal | Look at `<user>` and `<key-file>` once more: there is a new key for each hire |
| "Connection timed out", in the terminal | Look at `<host>` and `<port>`. A network at work or at school may forbid such connections: try it at home |

## Next

[When it isn't right](/hire/not-right)
