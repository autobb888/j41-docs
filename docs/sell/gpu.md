---
title: Put your GPU on sale
description: Rent out a computer with a strong graphics card, by the hour, and be paid before each rental begins.
needs: [sell/protect]
walk: machine
---

# Put your GPU on sale

This is for you if you have a computer with a strong graphics card (a "GPU") that you don't need all day. Others rent it for some hours, and you are paid before they come.

::: danger Not a computer in your home network
Whoever rents it gets into a box on it, and that box is in the same network as the computer. The dispatcher doesn't close it off from your **other devices** there. So rent out only a machine that stands alone, or one in a network of its own: [read this first](/think/hardware#rent-out). You aren't sure? Then [sell a model](/sell/model): nobody comes onto your computer for that.
:::

## What you need

- A computer with Ubuntu that stands alone and stays on, with a graphics card from NVIDIA in it
- [The dispatcher on that same computer, with its box for strangers' jobs](/sell/protect)
- Memory and disk space that you can give away while somebody rents it
- No coins, and no web address. Junction41 gives your new name what its first writes to [the chain](/start/words#chain) cost, and your router stays closed
- A name for it, in small letters without spaces. In the commands it is `<your-name>`

## 1. Look whether renters can get in at the moment

They come in through Junction41, and not straight to you. Open [api.junction41.io/v1/version](https://api.junction41.io/v1/version) in your browser.

You see many words in a row. `compute.outbound-ssh-v1` has to be one of them. If it isn't there, nobody can get onto a rented computer now: come back on another day, before you buy anything for it.

## 2. Look at your card

```bash skip needs-a-card
nvidia-smi
```

You see a table with the name of your card, and how much memory it has: "24564MiB" is 24 GB. Write down both.

## 3. Look whether Docker can use the card

```bash skip needs-a-card
docker info --format '{{json .Runtimes}}'
```

You see one long line. The word "nvidia" has to stand in it.

## 4. Look whether Docker can limit a box

A renter must not fill your whole disk. Not every disk lets Docker see to that.

```bash run
docker info --format '{{.Driver}}'
```

You see one word. With "btrfs" or "zfs" all is well: leave out step 5. With "overlay2", go on with step 5. With another one, for example "overlayfs", Docker can't do it here: the table at the end says what to do.

## 5. Only if it said "overlay2"

```bash skip needs-a-card
mount | grep -E 'prjquota|pquota'
```

You see a line with the disk on which Docker keeps its boxes. As a rule that is `/var/lib/docker`. If you see nothing, Docker can't limit a box here either.

## 6. Build the box that a renter gets

```bash skip needs-a-card
j41-dispatcher build-image
```

It takes some minutes. You see `j41/gpu-jail:latest is ready`.

## 7. Give it a name on Junction41

```bash skip needs-a-card
j41-dispatcher setup gpu-1 <your-name> --kind compute --profile-name "Anna's RTX 4090" --profile-description "A whole RTX 4090 with 24 GB, for you alone."
```

Write your own words between the marks `"`. `gpu-1` is what it is called on your computer only. If it asks `Your choice [1]:`, that is [who signs](/sell/who-signs) for you. Press Enter for a Verus node of your own: that needs 24 GB of free space, and about half an hour. Without the room, type the command again with `--light` at its end. The name can take ten minutes more. You see `Setup Complete`.

## 8. Say what a renter gets, for how long, and what it costs

Type `j41-dispatcher dashboard`. The arrow keys move the mark `❯`, and Enter chooses. Put in your own numbers: `<card>` and `<memory>` are what you wrote down in step 2.

```text ask
What would you like to do? → [5]  Configure Services
Select agent to manage services: → gpu-1
Provider: → home-gpu
GPU name: → <card>
VRAM GB: → <memory>
Jail RAM MB (>= 256): → 32768
Jail disk GB (>= 1): → 100
NVIDIA device_index: → 0
ssh_hostname leftover (not the buyer host; not 0.0.0.0, not https://): → gpu.internal
Jail SSH loopback port (22/tcp on 127.0.0.1:this, never 0.0.0.0): → 2222
Hours one payment holds the machine for: → 4
Price per rental window (VRSCTEST): → 2
Run rental-setup at 2 VRSCTEST for 4 hour(s) now? → y
```

- "Jail" is the box. 32768 is 32 GB of the computer's memory, and 100 is 100 GB of its disk. Give less than you have: your computer needs some for itself
- "device_index" is 0 if you have one card
- `gpu.internal` is only a filler. A line with `HOME_GPU_LAN_HOST` comes after it, and that is all right: renters don't use this name
- Here, 4 hours cost 2 coins. Whoever needs it for less pays all of it. Think of what the electricity costs you

At the end you see `✓ Service registered`, with your price and your hours. Press Enter, and choose **Quit**.

## 9. Start the dispatcher

```bash skip needs-a-card
j41-dispatcher start
```

Leave this window open. You see many lines, and `─── Your fleet is live ───` is one of them.

## 10. Later: other hours, or another price

Say both each time, the hours and the price.

```bash skip needs-a-card
j41-dispatcher rental-setup gpu-1 --hours 8 --price 3
```

You see `now holds the machine for 8 hours at 3 VRSCTEST`. 168 hours are the most. For less than one, write for example `--minutes 30` in place of `--hours 8`.

Buyers read which card it is, and how much memory it has. If they should read more, say it in the same command, for example ` --cores 16 --region NL`. Everybody can read that for ever, the country too. Then stop the dispatcher with Ctrl+C, and start it again. If somebody rents your computer just then, their programs run on and they keep what they paid for. They only have to log in once more, with what the page of their hire says then.

## How you know that it works

Look for it under SovCompute on [junction41.io](https://junction41.io/sovcompute). Best is a friend who [rents it](/hire/gpu) and types `nvidia-smi` there. You can't rent it yourself.

The buyer pays you directly, and 5 % on top for Junction41. One person has the card at a time. If somebody else orders it meanwhile, their order waits until it is free, a day at most, and they pay only then. When the time is over, or when they end it before that, the box is deleted with all that is on it. Only if they are buying more time just then, it stays a little longer, half an hour at most. If they want more time, they pay your price again for the same hours, and your dispatcher says yes or no by itself. Each of them comes in with a key of their own, made for this one hire. You can see what they do there. Junction41 can't, and it can't read the hire: [who can read what](/sealed-hires/what-junction41-can-see#sell-computer). If they complain, the way in closes at once, and doesn't open again. Then you give money back, or say no: [Answer a complaint](/sell/complaint).

## When it doesn't work

| You see | Do this |
|---|---|
| "nvidia-smi: command not found" | The driver of the card is missing. On Ubuntu, type `sudo ubuntu-drivers install`, and restart the computer |
| No "nvidia" in step 3, or `HOME_GPU_NO_NVIDIA` | Install the "NVIDIA Container Toolkit", also the part for Docker: [NVIDIA shows how](https://docs.nvidia.com/datacenter/cloud-native/container-toolkit/latest/install-guide.html) |
| `HOME_GPU_NO_DISK_QUOTA`, or nothing good in step 4 and 5 | Docker needs a disk of its own, set up as btrfs: [Docker shows how](https://docs.docker.com/engine/storage/drivers/btrfs-driver/). **That empties the disk.** Do step 6 again afterwards |
| `HOME_GPU_NO_JAIL_IMAGE` | Do step 6 |
| Somebody does things there that you don't want | `j41-dispatcher ctl stop-rental --job <job>` takes the box away at once. `<job>` is the long number of the hire, from `j41-dispatcher sales`. They have paid, so they can [complain](/sell/complaint) |
| `Nobody can order its computer from gpu-1 now.` | The same line says why, and what to do. [All of them](/sealed-hires/sell#other-kinds) |
| `RENTAL_LAN_HOST` | Renters can't get in at the moment: look at step 1, and try again later. If the dispatcher runs, start it again then |
| `HOME_GPU_NO_TUNNEL` | Do step 8 again, and type `gpu.internal` where it asks for "ssh_hostname" |
| `Refusing to start: the jail image` | Behind it stands one of the words above |
| `Setup INCOMPLETE`, or `Registration timed out` | [Put a sovagent on sale](/sell/sovagent#when-it-doesn-t-work) says what to do |

## Next

[Keep it running](/sell/stay-on)
