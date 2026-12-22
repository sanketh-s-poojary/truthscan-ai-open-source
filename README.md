# TruthScan AI

TruthScan is a small AI-assisted media literacy tool that helps users examine headlines, pasted articles and URLs for potential credibility issues. It displays an estimated credibility score, an explanation, potential red flags, source and bias indicators, and links to independent fact-checking websites.

**Limitations:** AI estimates can be wrong. URL mode examines the URL itself; it does not retrieve or fact-check the article. The fact-check links are search shortcuts, not evidence of completed verification. Always consult independent evidence before drawing conclusions.

## Stack

- HTML, CSS and vanilla JavaScript
- Groq chat completions API via a Vercel serverless function
- GPT-OSS 20B by default (configurable using `GROQ_MODEL`)

## Run locally

1. Clone this repository.
2. Install Node.js 22 or newer and the Vercel CLI (`npm install -g vercel`).
3. Copy `.env.example` to `.env.local` and set your own `GROQ_API_KEY`.
4. Run `vercel dev` and open the detector at the local URL it prints.

## Deploy

Import the repository into Vercel. Set the `GROQ_API_KEY` environment variable for the desired environments and redeploy. Optionally set `GROQ_MODEL` to a Groq model available to your account. Before enabling an internet-facing deployment, configure a per-IP rate limit for `/api/analyze` in Vercel Firewall and monitor Groq usage. The endpoint does not implement user authentication or distributed rate limiting itself.

Never include live API keys in source files, frontend bundles or Git commits. Submitted text or URLs are sent to Groq for analysis; avoid submitting private information.

## Tests

Run `node --test tests/analyze.test.mjs`. Tests use a mock AI provider, so no key or paid API calls are needed.

## Contributing

Bug reports, documentation improvements and pull requests are welcome. Please explain the problem and include reproduction steps or tests when applicable.

## License

MIT. See [LICENSE](LICENSE).
