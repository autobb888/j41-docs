---
title: Get a web address
description: Give your computer an address on the web, so that Junction41 and buyers can reach it.
needs: [sell/protect]
walk: person
---

# Get a web address

This is for you if you want to sell data or the use of a model. Your computer stays at home, and gets an address such as `data.example.com`. For a sovagent that you put on sale you don't need one.

## What you need

- [The dispatcher on your computer, and your computer protected](/sell/protect)
- A computer that stays on
- A name on the web of your own, such as `example.com`. It costs real money, a fee each year. You buy it in step 1
- A bank card or something like it, to pay for that name

We use Cloudflare, a company that many websites run through. What buyers ask your computer goes through it, and it could read that.

## 1. Buy a name, or bring yours

Open [dash.cloudflare.com](https://dash.cloudflare.com), make an account, and buy a name there. If you have one elsewhere already, choose to add it, and follow what the page says.

You see your name in the list of your account. In the commands below, `<your-address>` is that name with a word of yours before it: `data.example.com`.

## 2. Get the program that opens the way

On a Mac, type `curl -fsSL https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-darwin-arm64.tgz | tar xz`, then `sudo mkdir -p /usr/local/bin`, then `sudo mv cloudflared /usr/local/bin/`, and go on with step 4. If your Mac is from before 2021, write `amd64` in place of `arm64`.

```bash run
curl -fsSLo cloudflared.deb "https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-$(dpkg --print-architecture).deb"
```

You see nothing but the waiting line. The file is there.

## 3. Install it

```bash run
sudo apt-get install -y ./cloudflared.deb
```

You see lines run by, and one of the last begins with "Setting up cloudflared".

## 4. Sign in with it

```bash run
cloudflared tunnel login
```

It opens a page in your browser. If it doesn't, copy the long address from the terminal into the browser. Choose your name there, and agree.

You see "You have successfully logged in" in the terminal.

## 5. Make the way

It is called `data` here, whatever you sell.

```bash run
cloudflared tunnel create data
```

You see "Created tunnel data with id" and a long number. It also names a file that ends in `.json`. Show that file to nobody.

## 6. Put your address on it

```bash run
cloudflared tunnel route dns data <your-address>
```

You see a line that names your address, and says that it will route to this tunnel.

## 7. Go to the folder for programs that start by themselves

On a Mac, or in the Ubuntu inside Windows, type `cloudflared tunnel run --url http://localhost:9841 data` instead of steps 7 to 11, and leave the window open.

```bash run
mkdir -p ~/.config/systemd/user && cd ~/.config/systemd/user
```

You see the waiting line, with the name of the new folder in it.

## 8. Describe what is to be started

Type `nano web-address.service`, and paste this. Ctrl+O and Enter saves, Ctrl+X closes.

```ini save web-address.service
[Unit]
Description=The web address of the dispatcher

[Service]
ExecStart=/usr/bin/cloudflared tunnel run --url http://localhost:9841 data
Restart=always
RestartSec=10

[Install]
WantedBy=default.target
```

You see the waiting line again.

## 9. Go back to your own folder

```bash run
cd ~
```

You see the waiting line, with `~` in it.

## 10. Let it run when nobody is signed in

```bash run
sudo loginctl enable-linger "$USER"
```

It asks for the password of your computer. You see nothing else.

## 11. Open the way, now and with each start of the computer

```bash run
systemctl --user enable --now web-address
```

You see a line that begins with "Created symlink".

## How you know that it works

Open `https://<your-address>` in your browser. You see a page of Cloudflare that says "Bad gateway". That is right: the way to your computer is open, and nothing answers at its end yet. The dispatcher will, once you sell something. Do you want to sell the use of a model? Then go on with [Put a model on sale](/sell/model).

## When it doesn't work

| You see | Do this |
|---|---|
| "Error 1033", or "Cloudflare Tunnel error" | The way isn't open. Type `systemctl --user restart web-address`, and wait a minute |
| "This site can't be reached" | The address is new. Wait ten minutes. Then look whether you wrote it right in step 6 |
| "An A, AAAA, or CNAME record with that host already exists" | Something of yours is at that address already. Take another word before your name |
| "tunnel with name already exists" | You did step 5 before. Go on with step 6 |

## Next

[Make your table ready to sell](/sell/data-table)
