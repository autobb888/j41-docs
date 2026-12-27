---
title: Make your table ready to sell
description: Turn your spreadsheet into a file that the dispatcher can sell, and check it.
needs: [start/words]
walk: machine
---

# Make your table ready to sell

This is for you if you have a table that others would pay for. At the end, it is a file that buyers can search, and you know what is wrong in it.

## What you need

- A table, in a spreadsheet program such as LibreOffice Calc or Excel. Not sure what is worth paying for? Read [What sells: data](/think/data) first
- A computer with Ubuntu, or a Mac. The commands go into the [terminal](/start/words#terminal). If a Mac asks whether to install "command line developer tools", say yes

## 1. Save your table as CSV

One line for one thing, and in the first line the names of the columns. In your spreadsheet choose "Save As" or "Export", then "CSV" and "UTF-8". Put it into [your own folder](/start/words#home), under the name `cables.csv`.

To try it first, type `nano cables.csv`, and paste this. The values are invented. Ctrl+O and Enter saves, Ctrl+X closes.

```csv save cables.csv
cable,length_m,watts_claimed,watts_measured,passed,observed_at,source_url
Northwire C-100 1 m,1,100,97.5,yes,2026-12-01,https://www.example.com/cables
Northwire C-100 2 m,2,100,94.1,yes,2026-12-01,https://www.example.com/cables
"Plainlink Slim, black",2,100,58.8,no,2026-12-02,https://www.example.com/cables
Plainlink Slim 1 m,1,60,59.4,yes,2026-12-02,https://www.example.com/cables
Oakcord Braid 3 m,3,240,,no,2026-12-03,https://www.example.com/cables
```

You see the waiting line again. Two columns mean the same for every buyer, so give them these names: `source_url` is where the row comes from, and `observed_at` is the day on which you saw it.

## 2. Save the program that converts it

Type `nano convert.py`, paste this, save and close. You change nothing in it.

```python save convert.py
import csv, io, json, re, sys
from datetime import datetime, timezone
source, target = sys.argv[1:3]
try:
    text = open(source, encoding="utf-8-sig", newline="").read()
except UnicodeDecodeError:
    sys.exit("Save the table as CSV once more, and choose UTF-8.")
between = max(",;\t", key=text.split("\n")[0].count)
table = csv.reader(io.StringIO(text, newline=""), delimiter=between)
names, *lines = [[cell.strip() for cell in line] for line in table if any(line)]
if "" in names or len(set(names)) < len(names):
    sys.exit("Each column needs a name of its own in the first line.")
day = lambda cell: int(datetime.strptime(cell, "%Y-%m-%d").replace(tzinfo=timezone.utc).timestamp())
KINDS = {
    "yes or no": ("(?i)true|yes|false|no", lambda cell: cell.lower() in ("true", "yes")),
    "a number": (r"-?(0|[1-9]\d{0,14})(\.\d+)?", json.loads),
    "a day": (r"\d{4}-\d\d-\d\d", day),
    "text": ("(?s).*", str),
}
rows = [{} for _ in lines]
for at, name in enumerate(names):
    cells = [(row, line[at]) for row, line in zip(rows, lines) if at < len(line) and line[at]]
    kind = next(k for k, (form, _) in KINDS.items()
                if all(re.fullmatch(form, cell) for _, cell in cells) and (k != "a day" or name == "observed_at"))
    for row, cell in cells:
        row[name] = KINDS[kind][1](cell)
    print(f"Column {name}: {kind}")
open(target, "w", encoding="utf-8").writelines(json.dumps(row, ensure_ascii=False) + "\n" for row in rows)
print(f"{len(rows)} rows are in {target}")
```

You see the waiting line again.

## 3. Convert it

```bash run
python3 convert.py cables.csv cables.jsonl
```

You see what each column became, and at the end:

```text see
Column watts_measured: a number
…
Column observed_at: a day
…
5 rows are in cables.jsonl
```

## 4. Save the program that checks it

Type `nano check.py`, paste this, save and close.

```python save check.py
import json, re, sys
rows = [json.loads(line) for line in open(sys.argv[1], encoding="utf-8")]
names, fields, hints = list(dict.fromkeys(name for row in rows for name in row)), [], []
for name in names:
    cells = [row[name] for row in rows if name in row]
    kind = "boolean" if isinstance(cells[0], bool) else "string" if isinstance(cells[0], str) else "number"
    fields.append(json.dumps({"name": name, "type": kind}))
    hints += [f"{name} is empty in {len(rows) - len(cells)} of {len(rows)} rows."] if len(cells) < len(rows) else []
    if kind == "string":
        numbers = [cell for cell in cells if re.fullmatch(r"-?\d[\d.,]*( ?\D{1,4})?", cell)]
        if len(numbers) * 2 > len(cells):
            odd = next((cell for cell in cells if not re.fullmatch(r"-?\d+(\.\d+)?", cell)), numbers[0])
            hints.append(f'{name} is text. If it should be a number, "{odd}" is in the way.')
        ways = {cell.lower(): cell for cell in cells}
        hints += [f"{name} has two spellings: {ways[cell.lower()]} and {cell}." for cell in set(cells) if ways[cell.lower()] != cell]
twice = len(rows) - len({json.dumps(row, sort_keys=True) for row in rows})
hints += [f"Rows that are there twice: {twice}."] if twice else []
hints += [f"There is no column {name}." for name in ("source_url", "observed_at") if name not in names]
print("\n".join(hints or ["Nothing to mend."]))
print("Your fields:")
print('"fields": [\n  ' + ",\n  ".join(fields) + "\n]")
```

You see the waiting line again.

## 5. Check it

```bash run
python3 check.py cables.jsonl
```

You see what you may want to mend, and then your columns. You need them on the next page:

```text see
watts_measured is empty in 1 of 5 rows.
Your fields:
```

An empty place is fine if you don't know the value. For everything else: change your table, save it as CSV again, and do step 3 and 5 once more.

## How you know that it works

Step 3 says the right number of rows, and "a number" for each column of numbers. Only then can a buyer ask for "at least 90 watts". Step 5 names nothing that you want to mend.

## When it doesn't work

| You see | Do this |
|---|---|
| `No such file or directory` | The file isn't in your own folder, or has another name. `ls` shows what is there |
| `Save the table as CSV once more, and choose UTF-8.` | Do step 1 again. In the window for saving, look for "Character set" or "Encoding" |
| `is text. If it should be a number` | Write `97.5`, not `97,5` and not `97.5 W`. The unit belongs into the name of the column: "length_m" |
| `has two spellings` | For a buyer who searches, `red` and `Red` are two things. Choose one |
| `Rows that are there twice` | A buyer pays for each row. Take the second one out |
| `day is out of range for month`, or observed_at became text | Write each day like `2026-12-01` |

## Next

[Put data on sale](/sell/data)
