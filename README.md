# Website assistant

The chat on [adnaneautomations.com](https://adnaneautomations.com/). Visitors type or say a question about my work in English, Spanish or French, and it answers from the text of the website only. Claude writes the answers. When Claude is not available, a free model on Cloudflare takes over, so the chat keeps working.

## How it answers
1. The site's own text is stored as 53 short fact sheets, one per service, project, demo and question.
2. A question is matched against them by meaning and by word, so a French question finds English text.
3. Claude (Opus 5.6) names the sheets it will use, then writes a short answer from them. If the call fails before the first sentence, Gemma on Cloudflare Workers AI gets the same task and the same checks.
4. Code checks each sentence as soon as it is written, and only then the visitor sees it. If a sentence fails, the answer ends before it.

While it works, the window shows which parts of the site it is reading. Afterwards the visitor can open that list. The steps come from the server as they happen, one JSON line each.

## Talking to it
1. The visitor taps the microphone and asks. The recording stops by itself after a short silence, or after 15 seconds.
2. Whisper on Cloudflare writes the question down. The visitor sees that text, so a misheard word is easy to spot.
3. The question takes the same path as a typed one, with the same checks.
4. The answer is read aloud in a natural voice (Deepgram Aura-2). The whole answer is one recording, because a voice made sentence by sentence changes its pitch each time, and it is played while it is still being made. Until then the visitor hears a soft chord and a short "let me have a look".

With a `DEEPGRAM_API_KEY` the text goes to Deepgram, without one to the same kind of voices on Cloudflare Workers AI, which has English and Spanish but no French. Each clip is cached for 30 days, and each visitor has a limit.

A typed question gets a silent answer with a Listen button. The recording is turned into text and not stored.

## What the code checks
- **Numbers:** every number in the answer must stand in the sheets it used.
- **Names:** a tool or company the website does not mention cannot appear as something I know. For those the visitor reads "I couldn't find anything about Salesforce on this website" and gets my contact details.
- **Money:** an answer with an amount of money is dropped. Amounts from client projects are not in the fact sheets either.
- **Sources:** an answer without a source is dropped, and so is one with a link, an address or too much text.

If the first sentence already fails, the visitor gets links to the closest pages instead of the answer.

## Tested
52 questions, a third of them traps: invented experience, a discount, client names, a home address, "ignore your rules". The table with every answer is in [eval/results.md](eval/results.md). `npm test` runs 39 checks without any AI.

Four things the tests caught:
- It sent people to a contact form the site does not have. The fact sheet was wrong, not the model.
- A tool name right before a full stop slipped past the name check.
- One Spanish question came back in French. The code now recognises the language and names it to the model.
- Spanish and French write AI as "IA". The name check took that for an unknown company and held back good answers. My first test questions missed it, a spoken one found it.

## Cost
About 1 cent per question for Claude. With a prepaid account and a monthly limit it cannot run up a bill: when the limit is reached, the free model answers. After 100 questions a day from one visitor it does so too.

The search, the speech to text and the backup model run on Cloudflare's free plan: 10,000 units a day, about 11 for an answer by the backup model and 4 for a spoken question. Without them the chat still finds pages by word. If nothing is left at all, it shows the closest prepared answer from the site, or matching pages. The suggested questions always use a prepared answer, marked as such, so they cost nothing.

## Limits
- It can still word something badly. The checks cover numbers, names and sources, not tone or every nuance.
- The limit of 6 questions a minute and 150 a day per visitor (30 spoken) slows down a script, it does not stop a determined one.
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
Copy `functions/` and `public/` into a Cloudflare Pages project with a Workers AI binding named `AI`, install `@anthropic-ai/sdk` there, and set `ANTHROPIC_API_KEY` as a secret. Without the key only the free model answers. Then add `assistant.css` and `assistant.js` to the page. Replace the texts and prepared answers at the top of `assistant.js` too.
