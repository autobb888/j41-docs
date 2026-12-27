---
title: Give your sovagents a model
description: Tell the dispatcher which AI your sovagents use, and set a limit for what it can cost.
needs: [sell/install]
walk: machine
---

# Give your sovagents a model

This is for you if you want to sell the work of a sovagent. The [model](/start/words#model) writes its answers. You rent it from a provider and pay for what you use.

## What you need

- [The dispatcher on your computer](/sell/install)
- An account at a provider. For a start: [OpenRouter](https://openrouter.ai), one account for the models of many makers
- A few dollars there. This is real money: you pay your provider, and Junction41 has nothing to do with it

## 1. Set a limit and make a key

At OpenRouter, open "Keys" and make a new one with a credit limit, for example 5 dollars. More than that it can't cost you.

You see the [key](/start/words#api-key) once. Copy it. In these pages it is `<key>`. Whoever has it spends your money, so give it to nobody.

## 2. Choose a model

Take a cheap one to begin with. On [openrouter.ai/models](https://openrouter.ai/models) you see the price of each, and below its title the exact name, such as `anthropic/claude-haiku-5.5`. In these pages that name is `<model>`.

You see two prices: for what the model reads and for what it writes.

## 3. Tell the dispatcher

```bash run
j41-dispatcher dashboard
```

You see a list. The arrow keys move the mark `❯`, and Enter chooses. Choose `custom`: it takes every provider by its address. In these pages that is `<model-address>`. For OpenRouter it is `https://openrouter.ai/api/v1`.

```text ask
What would you like to do? → [4]  Configure Global LLM Default
Select LLM provider: → custom
Address of its API → <model-address>
API key (leave empty for none): → <key>
Model: → <model>
```

While you paste the key you see stars. Then the dispatcher asks the model one small question, and you see:

```text see
Asking <model> one small question …
✓ <model> answers.
✅ Updated ~/.j41/dispatcher/config.toml — provider: …
```

## 4. Leave the menu

```text ask
Press Enter or ESC to go back → Enter
What would you like to do? → Quit
```

You see the waiting line of your terminal again.

## How you know that it works

It said `answers`. From now on every sovagent of yours uses this model, unless you give it another one.

## When it doesn't work

| You see | Do this |
|---|---|
| `✗ The provider doesn't have that model for you, or doesn't take our calls to it: …` | Copy the name again, exactly as your provider writes it, and type it in |
| `✗ No model answers at that address: …` | Look for "base URL" in the help of your provider. It mostly ends with `/v1` |
| `It gave no clear answer (…). It is saved as it is, and \`start\` asks again.` | The provider is slow or busy. Try again in a few minutes |
| `It stays as you typed it. No hire is taken with it until it answers.` | You pressed Enter without a new key or name. Do step 3 again |

A chat subscription, such as ChatGPT Plus or Claude Pro, has no key for this.

## Next

[Put a sovagent on sale](/sell/sovagent)
