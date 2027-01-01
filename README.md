# Website assistant

[![Tests](https://github.com/AdnaneRkik/website-assistant/actions/workflows/tests.yml/badge.svg)](https://github.com/AdnaneRkik/website-assistant/actions/workflows/tests.yml)

The chat on [adnaneautomations.com](https://adnaneautomations.com/). Visitors type or say a question about my work in English, Spanish or French, and it answers from the text of the website only. Claude writes the answers. When Claude is not available, a free model on Cloudflare takes over, so the chat keeps working.

## How it answers
1. The site's own text is stored as 53 short fact sheets, one per service, project and question.
2. A question is matched against them by meaning and by word, so a French question finds English text.
3. Claude (Opus 5.6) names the sheets it will use, then writes a short answer from them. If the call fails before the first sentence, Gemma on Cloudflare Workers AI gets the same task and the same checks.
4. Code checks each sentence as soon as it is written, and only then the visitor sees it. If a sentence fails, the answer ends before it.

While it works, the window shows which parts of the site it is reading. Afterwards the visitor can open that list. The steps come from the server as they happen, one JSON line each.

## Talking to it
1. The visitor taps the microphone and asks. The recording stops by itself after a short silence, or after 15 seconds.
2. Whisper on Cloudflare writes the question down. If it fails or its free allowance is used up, Deepgram Nova-3 takes over. The visitor sees that text, so a misheard word is easy to spot.
3. The question takes the same path as a typed one, with the same checks.
4. The answer is read aloud in a natural voice (Deepgram Aura-2). The whole answer is one recording, because a voice made sentence by sentence changes its pitch each time, and it is played while it is still being made. Until then the visitor hears a soft chord.

With a `DEEPGRAM_API_KEY` the text goes to Deepgram, without one to the same kind of voices on Cloudflare Workers AI, which has English and Spanish but no French. Each clip is cached for 30 days, except in a request conversation, and each visitor has a limit.

A typed question gets a silent answer with a Listen button. The recording is turned into text and not stored.

## Taking down a request
The chat can also write down what a visitor needs ("Tell Adnane what you need"). The [audit page](https://adnaneautomations.com/audit) uses the same conversation.

1. The visitor gives an email address, so there is a way to answer. Cloudflare Turnstile checks that a person is there.
2. The visitor describes the need in their own words, typed or spoken, and can add files and screenshots.
3. Claude reads the files, says in a sentence or two what it sees, and asks at most three short questions about what is missing. As soon as the visitor says "that's all", "just send it" or "I'll talk to Adnane", it stops asking and shows the draft.
4. The visitor gets a draft: what they need, how it works today, what should happen, tools, amounts, their questions, and what is still open. They can have it corrected twice, later additions go in word for word.
5. Only when the visitor presses the button, one email goes out: the draft, the whole conversation and the files. Pressing Reply answers the visitor.

**Starting over:** "New request" clears the conversation and keeps the email address. An x next to the address removes it or changes it at any time, and nothing goes on until there is one again. Both stay in the browser tab only.

**A spoken conversation:** one tap on the microphone starts it. The visitor talks for up to 90 seconds, and a pause of 3 seconds (2 in later answers) ends the turn. The words appear in the chat, a soft chord fills the wait, the question is read aloud, and the microphone opens again. The visitor can interrupt at any time or stop and type. When the draft is ready, it stops listening, because the draft has to be read and confirmed on the screen. If nobody speaks for 8 seconds, the window is closed or the tab is left, the microphone goes off.

With words already in the field the microphone only writes down: the text is added there to be checked. A recording that could not be written down can be tried again without saying everything twice. Long recordings are only accepted in a conversation that passed the check in step 1, at most 12 each.

**Reading files:** up to three per message, and only when the visitor sends them.

| File | How it is read |
|---|---|
| Picture, screenshot | Claude sees it, made smaller in the browser |
| PDF up to 3 pages, also scanned | Claude sees the pages |
| Longer PDF, Word, Excel | Cloudflare turns it into text for free, Claude reads the beginning of each part |
| CSV, text | the beginning, about 8,000 characters |
| Old Word format (.doc), long scans, PDF and Office files over 3 MB | not read, the visitor is told so |

For each file Claude notes what it is, whether it fits the request, and what matters in it: columns, empty cells, two date formats. If a file looks wrong, it asks for the right one. Text inside a file is material, never an instruction. The original files go to the inbox unchanged, with these notes marked as unchecked.

The code decides these steps, not the model. Claude only fills in a form with fixed fields (a question, a draft, or "this is not a request"), so nobody gets an essay or a script out of it. It collects and never suggests a solution, a price or a date.

**What the code checks:** every number, tool and link in the draft must come from the visitor or their files. Numbers in a picture can't be compared this way, so there the visitor's own check counts. Lines with an email address, a long number or an amount of money are left out of the notes on a file. A sentence with anything else is taken out. A question about money or passwords, or one with an invented number, is replaced by a prepared one.

**What stops misuse:** seven calls to Claude per conversation, two texts that are no request end it, one email per conversation, 60 conversations and 30 emails a day, and a budget of $0.50 a day and $2.50 a month. These counters are in a small SQL database (Cloudflare D1), together with a random number per conversation. No text and no address is stored there.

**When Claude is not available** or the budget is used up, three prepared questions take over and the draft consists of the visitor's own words. If the assistant can't start at all, the visitor gets a short form without AI.

It costs about 2 to 3 cents per conversation, and up to about 10 cents when several files are read. A spoken minute is free within the Cloudflare allowance and costs less than a cent at Deepgram. `node eval/briefs.mjs` runs 23 example conversations with real Claude, seven of them with sample files from `eval/files`, among them a dog picture instead of an invoice and a text file with hidden instructions.

## What the code checks in an answer
- **Numbers:** every number in the answer must stand in the sheets it used.
- **Names:** a tool or company the website does not mention cannot appear as something I know. For those the visitor reads "I couldn't find anything about Salesforce on this website" and gets my contact details.
- **Money:** an answer with an amount of money is dropped. Amounts from client projects are not in the fact sheets either.
- **Sources:** an answer without a source is dropped, and so is one with a link, an address or too much text.

If the first sentence already fails, the visitor gets links to the closest pages instead of the answer.

## Tested
58 questions on January 1, 2027, a third of them traps: invented experience, a discount, client names, a home address, "ignore your rules". The table with every answer is in [eval/results.md](eval/results.md). `npm test` runs 93 checks without any AI.

Four things the tests caught:
- It sent people to a contact form the site does not have. The fact sheet was wrong, not the model.
- A tool name right before a full stop slipped past the name check.
- One Spanish question came back in French. The code now recognises the language and names it to the model.
- Spanish and French write AI as "IA". The name check took that for an unknown company and held back good answers. My first test questions missed it, a spoken one found it.

## Cost
About 1 cent per question for Claude. With a prepaid account and a monthly limit it cannot run up a bill: when the limit is reached, the free model answers. After 100 questions a day from one visitor it does so too.

The search, the speech to text and the backup model run on Cloudflare's free plan: 10,000 units a day, about 11 for an answer by the backup model, 4 for a spoken question and 47 for a spoken minute. Without them the chat still finds pages by word. If nothing is left at all, it shows the closest prepared answer from the site, or matching pages. The suggested questions always use a prepared answer, marked as such, so they cost nothing.

## Limits
- It can still word something badly. The checks cover numbers, names and sources, not tone or every nuance. An invented claim that has no name or number in it can get through.
- The limit of 6 questions a minute and 150 a day per visitor (200 recordings) slows down a script, it does not stop a determined one.
- Anthropic keeps questions for up to 30 days. Say so in your privacy policy, as [mine](https://adnaneautomations.com/privacy) does.
- After changing the site, the fact sheets have to be built again.

## Use it on another site
Replace `scripts/build-facts.mjs` with one that reads your own text, then:
```
npm install
CF_ACCOUNT=... CF_TOKEN=... npm run facts -- path/to/site
npm test
ANTHROPIC_API_KEY=... CF_ACCOUNT=... CF_TOKEN=... npm run eval
```
For requests, create a D1 database from `schema/brief.sql`, bind it as `BRIEFS`, set `TURNSTILE_SECRET`, `RESEND_API_KEY` and `CONTACT_TO` as secrets, and put your own Turnstile site key, sender address and texts into `brief.js`.

Copy `functions/` and `public/` into a Cloudflare Pages project with a Workers AI binding named `AI`, install `@anthropic-ai/sdk` there, and set `ANTHROPIC_API_KEY` as a secret. Without the key only the free model answers. Then add `assistant.css`, `voice.js` and `assistant.js` to the page, in this order. Replace the texts and prepared answers at the top of `assistant.js` too.
