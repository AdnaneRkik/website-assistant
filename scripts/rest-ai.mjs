// Calls Workers AI from Node, for building the index and running the evaluation.
// Set CF_ACCOUNT and CF_TOKEN (a token with Workers AI permission). Do not commit them.
export function restAi() {
  const { CF_ACCOUNT, CF_TOKEN } = process.env;
  if (!CF_ACCOUNT || !CF_TOKEN) throw new Error("Set CF_ACCOUNT and CF_TOKEN first.");
  return {
    async run(model, input) {
      const r = await fetch(`https://api.cloudflare.com/client/v4/accounts/${CF_ACCOUNT}/ai/run/${model}`, { method: "POST", headers: { Authorization: `Bearer ${CF_TOKEN}` }, body: JSON.stringify(input), signal: AbortSignal.timeout(40000) });
      if (input.stream && r.ok) return r.body;
      const j = await r.json();
      if (!j.success) throw new Error(JSON.stringify(j.errors));
      return j.result;
    },
    async toMarkdown(files) {
      const form = new FormData(); files.forEach((f) => form.append("files", f.blob, f.name));
      const r = await fetch(`https://api.cloudflare.com/client/v4/accounts/${CF_ACCOUNT}/ai/tomarkdown`, { method: "POST", headers: { Authorization: `Bearer ${CF_TOKEN}` }, body: form, signal: AbortSignal.timeout(20000) }), j = await r.json();
      if (!j.success) throw new Error(JSON.stringify(j.errors));
      return j.result;
    },
  };
}
