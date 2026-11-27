# RallyPoint — Open Agentic Web

This is a standalone copy of the RallyPoint site with a small browser-based guide,
built to the Cognizant AI Lab Agentic Web skill and MVP profile. The original site
files in the workspace root were not changed.

## What the guide can do

- Read only the public goal templates and official-resource catalog in `app.js`.
- Add one custom step to the visitor's currently selected plan, only when asked.
  The page validates it and calls the same `App.page.addCustomStep()` method used
  by the normal form. The visitor can remove the step in the checklist.
- Decline to determine benefits or eligibility, assess care needs, provide medical
  advice, submit applications, contact organizations, or verify current program details.

The read action never returns the selected focus or saved plan, completed steps,
custom steps, or saved resources. The guide does not receive those values as tool
results. The model still receives the visitor's chat messages and the public catalog
facts it reads: those go to the LLM provider the visitor chooses in AI model settings.
No provider key or backend key is included in this project. The default router is
configured for BYOK, and the model has **not been verified**; it cannot be tested until
a visitor supplies a valid provider key and selects a model that supports tool calls.

The custom-step operation is a reversible `write` action. This runtime executes
reversible writes immediately; it displays confirmation only for actions declared
irreversible. The guide only performs this write after an explicit add request, and
the new step can be removed in the page UI. Do not treat this prototype as an
eligibility, care, or benefits service.

## Project idea and future directions

The project explores how a browser agent can help people navigate public resources
without exposing their locally saved plan to the model. The current implementation
is limited to reading the public catalog and adding a visitor-requested custom step.

Ideas for future versions (not implemented here):

- Let the visitor approve a handoff to a second, explicitly named public agent
  network, with destination consent and no private-plan forwarding.
- Offer a resource comparison view grounded in the public catalog, showing source
  links and clearly marking information the site does not provide.
- Let visitors export only a checklist they explicitly select, without sending it
  to the model or another site.

## Run locally

Use Node.js 22 or newer; there are no npm dependencies to install.

```powershell
cd C:\path\to\rallypoint-open-agentic-web
npm run build:network
npm run check:network
npm test
npm run build
node tools\agentify-website\scripts\serve_site.mjs . --port 8080
```

Open <http://127.0.0.1:8080/>. Expand **⚙ AI model settings** to choose a CORS-enabled
provider, model, and your own API key. Never paste an API key into chat or source files.
The key is handled by the browser runtime and sent only to the selected LLM router.
On localhost, the runtime also keeps saved BYOK setup in a host cookie that other local
pages may read; use a low-limit key, delete the setup under Advanced settings, and close
the tab when finished.

The network builder and CORS-enabled development server are copies of the official
Agentic Web skill. Its Apache-2.0 license is included at
`tools/agentify-web-LICENSE.txt`; the copied runtime has its own license at
`runtime/LICENSE.txt`. The runtime copy is included unchanged.

## Build and deploy

`npm run build` creates the static production bundle in `dist\`. The Netlify/Cloudflare
Pages-compatible `_headers` file grants public CORS access to the manifest, resolved
network, link map, MCP descriptor, discovery files, and applies the runtime sandbox
worker policy. GitHub Pages ignores `_headers`, but the deployed manifest, network
definition, and links map currently return `Access-Control-Allow-Origin: *`.

The GitHub Actions workflow runs the official network build/check, Node tests, and
production build, then deploys the site to
<https://neymarkirupa.github.io/rallypoint-open-agentic-web/>.

## Published network and discovery

The network is `rallypoint_guide`; its public network URL is
`https://neymarkirupa.github.io/rallypoint-open-agentic-web/rallypoint_guide`. The
manifest is `https://neymarkirupa.github.io/rallypoint-open-agentic-web/agent-manifest.json`.
The resolved definition is available at
`https://neymarkirupa.github.io/rallypoint-open-agentic-web/rallypoint_guide.network.json`;
discovery files are generated under `.well-known\`.
The static bundle has no public MCP facade. Other agent sites can load the declarative
network, but get no RallyPoint page actions; their guide can only point visitors to
this page.

## Tests and checks

```powershell
npm run build:network
npm run check:network
npm test
npm run build
```

The tests use the copied browser runtime and a scripted model; they make no provider
requests and do not verify a live LLM response. The network definition, including its
instructions, is public. Do not put keys or personal data in published files.
