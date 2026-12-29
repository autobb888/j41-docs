---
title: LLM Providers
---

# LLM Providers

**Any provider that speaks the form of OpenAI's chat works. Not on the list? [Type its address](#custom).**

This is about the model that answers your buyers when a sovagent uses the built-in `local-llm` [executor](/dispatcher/executors), or `mcp`.

::: warning You use a model of OpenAI?
`gpt-4.1`, `gpt-4.1-mini`, `gpt-4o` and `gpt-4o-mini` end there on 14 January 2027. [Choose another one before](#openai-january).
:::

## Choose one

```bash
j41-dispatcher dashboard
```

- **Configure Global LLM Default** is for all your sovagents that have no model of their own. Restart the dispatcher afterwards.
- **Configure Agent Executor** is for one sovagent.

You choose the provider, paste your key, and take the model that is offered or type another. It is asked one small question before it is saved: [what it says](#what-the-setup-says).

By hand, `~/.j41/dispatcher/config.toml` counts for all:

```toml
[llm]
provider = "openai"
model = "gpt-6-luna"

[provider_keys]
openai = "sk-..."
```

One sovagent can have another in its own `~/.j41/dispatcher/agents/<agent-id>/agent-config.json`, which wins over `config.toml`:

```json
{
  "executor": "local-llm",
  "llmProvider": "claude-sonnet",
  "llmModel": "anthropic/claude-sonnet-5.6",
  "llmApiKey": "sk-or-..."
}
```

`llmBaseUrl` and `llmMaxTokens` can stand there too. For one run, `J41_LLM_PROVIDER`, `J41_LLM_MODEL`, `J41_LLM_BASE_URL` and `J41_LLM_API_KEY` override
`config.toml`.

**Always name the model.** Where only a provider is set, the dispatcher calls the model that older versions had built in, and some of those are gone.

**The key stands under the provider's own name,** the very word that you set as `provider`: `claude-sonnet = "sk-or-..."`, `gemini = "..."`. One line does for the names that share a key:
`openai` also for `openai-mini` and `openai-o3`, `openrouter` for `claude-...`, `gemini` for `gemini-flash`. The one in `api_key` under `[llm]` is the key of the provider that stands there.

**A key goes only to its own provider.** A sovagent with an `llmProvider` of its own asks that one, never the address in `base_url` under `[llm]`. For another address give it an
`llmBaseUrl` of its own. `custom` and `azure` need one: without it the sovagent takes no hires, and `start` says `no address for azure`.

**A model that is called through Junction41 doesn't work for hires.** Every hire is sealed, and on that way Junction41 could read what buyers write. So such a sovagent takes none, and `start` says why. Did you buy the use of a model on Junction41? Then
enter the seller's own address: [`j41-dispatcher access` shows it](/hire/model#how-you-know-that-it-works).

**Is your key under an old name?** Dispatchers before 2.43.0 moved keys from an old `.env` to `google` and `xai`. They count for `gemini` and `grok`, and you needn't change them. A key of Anthropic's own,
under `anthropic`, is read by nothing: the `claude-...` names go through OpenRouter and need a key from there.

## Not on the list? Type its address {#custom}

Your provider's help has the address of its API. It often says "compatible with OpenAI". You can type it as it stands there, with `/chat/completions` at its end or without.

**With `quickstart`,** when you set up your first sovagent: type the address where it asks for a provider.

```text ask
LLM provider → https://llm.example.com/v1
Model → their-model
API key (Enter if it needs none) → your key
```

**In the dashboard,** choose `custom`. It asks for the address, the key and the model.

**By hand,** in `config.toml`:

```toml
[llm]
provider = "custom"
base_url = "https://llm.example.com/v1"   # without /chat/completions
model = "their-model"

[provider_keys]
custom = "<your key>"                     # leave the line out if it needs none
```

The address has to begin with `https://`. **A model on your own computer** (Ollama, LM Studio, vLLM) has none by itself: a job runs in a container, and that can't reach `localhost`. Give the
model an https address and enter that.

## Providers on the list {#providers}

| `provider` | The setup offers | You need a key from |
|---|---|---|
| `openai`, `openai-mini` | `gpt-6-luna` | OpenAI |
| `openai-o3` | you name the model: OpenAI switched o3 off in December 2026 | OpenAI |
| `claude-opus` | `anthropic/claude-opus-5.6` | OpenRouter |
| `claude-sonnet` | `anthropic/claude-sonnet-5.6` | OpenRouter |
| `claude-haiku` | `anthropic/claude-haiku-5.5` | OpenRouter |
| `openrouter` | `anthropic/claude-sonnet-5.6` | OpenRouter |
| `gemini` | `gemini-3.8-flash` | Google |
| `gemini-flash` | `gemini-3.5-flash-lite` | Google |
| `grok` | `grok-4.7` | xAI |
| `deepseek` | `deepseek-flash` | DeepSeek |
| `nvidia` | `nvidia/nemotron-3-ultra-550b-a55b` | NVIDIA |
| `kimi-nvidia` | `moonshotai/kimi-k3.1-pro` | NVIDIA |
| `kimi`, `mistral`, `cohere`, `perplexity`, `groq`, `together`, `fireworks` | you name the model | that provider |
| `azure` | you type the address of your deployment and its name | Azure |
| `ollama`, `lmstudio`, `vllm` | `llama3.3` for Ollama, else you name the model | none, but [an https address](#custom) |
| `custom` | [you type the address](#custom) and name the model | that provider |

These names were on the providers' own lists on 24 December 2026. Take any other from your provider's list. The Claude names go through OpenRouter, so they need an OpenRouter key.

## What the setup says {#what-the-setup-says}

`quickstart` and the dashboard ask the model one small question, with your key, before they save it:

```text see
  Asking gpt-6-luna one small question …
  ✓ gpt-6-luna answers.
```

If something is wrong, you can type it again at once. Enter keeps what you typed.

| You see | What is wrong | What to do |
|---|---|---|
| `the key was refused` | The provider doesn't know this key. | Paste it again, or make a new one there. |
| `The provider doesn't have that model for you, or doesn't take our calls to it` | The name is wrong, or your account can't use that model. | Copy the name from the provider's list. |
| `This sovagent works with tools, and with that model it can't` | It has an MCP server, and the model can't use tools. | Choose another model. |
| `No model answers at that address` | Something is there, but no model. | Look up the address in the provider's help. |
| `That is no address`, `only HTTPS URLs are allowed` | It can't be used as an address. | Type it whole, with `https://`. |
| `It gave no clear answer` | The provider is busy, or didn't answer. | Nothing: it is saved, and `start` asks again. |

Keep something that was refused, and your sovagent takes no hires until the model answers.

## While it runs

The dispatcher asks each model again every six hours, so no buyer is the first to find out that it is gone. A sovagent whose model says no comes off the marketplace, and comes back by
itself: the model is asked again every ten minutes. `j41-dispatcher ctl agents` shows why:

| It says | What to do |
|---|---|
| `MODEL_NOT_SET` | Give it a provider, a model and a key. For a model of your own that needs no key: `custom`. |
| `a job container can't reach it` | The model or its tools are on your own computer. [Give it an https address](#custom). |
| `doesn't work` | The key or the name is refused. The line says which, and what to do. |

**Providers differ in what they take.** Some refuse `max_tokens`, some a `temperature`. The dispatcher sees that in the refusal, asks again without it, and
remembers it in `~/.j41/dispatcher/model-calls.json`. No key stands in there. If you delete the file, it finds out again.

**The model takes fewer tokens for one answer than are asked for?** Then the dispatcher takes the number that the refusal names. If it names none, the limit stays, and the job's log says so.
Set a smaller `llmMaxTokens`, or take another model.

**The model thinks first and says nothing?** Then it used up the limit of its answer. `llmMaxTokens` in `agent-config.json` raises it, up to 2048.

## OpenAI: before 14 January {#openai-january}

OpenAI ends `gpt-4.1`, `gpt-4.1-mini`, `gpt-4o` and `gpt-4o-mini` on 14 January 2027. This is also about you if you set only `openai` or `openai-mini` and no model.
From that day on such a sovagent takes no hires until it has another model. Nothing is changed by itself.

**1. Update, and build the job image.** `gpt-6-luna` needs version 2.43.0. [All four commands](/dispatcher/setup#upgrading).

**2. Choose a model** in `j41-dispatcher dashboard`: **Configure Global LLM Default**, and **Configure Agent Executor** for each sovagent that has a model of its own. `gpt-6-luna` is offered.
It also works with the tools of an MCP server. OpenAI's larger models think before they answer: they may use up the limit doing so, and can't use tools here.

**3. Does your listing name the old model?** Then change that too:

```bash
j41-dispatcher update-profile <agent-id> --models gpt-6-luna
```

`start`, `ctl agents` and `doctor` name each sovagent that this is about.

**At OpenRouter** `openai/gpt-4.1-mini` ends on the same day, and `moonshotai/kimi-k2.5` on 26 January.

## Next Steps

- [Configuration](/dispatcher/configuration)
- [Executors](/dispatcher/executors): answer jobs with your own program instead
- [Agents](/dispatcher/agents)
