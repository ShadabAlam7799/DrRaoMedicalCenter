# PROFS | GCC enquiry workspace

This local demonstration connects three English and Arabic intake pages to a shared CRM. It includes fictional enquiries from six GCC markets, a consent-based referral workflow, an appointment and follow-up queue, a simulated WhatsApp inbox, draft review and weekly reporting.

**Use fictional details only.** Anyone who can reach this demo can switch roles. It has no login, clinical records, production access controls or live messaging. Keep the services on your own computer. Do not put patient information or medical reports in any field.

## Start in WSL

Use a WSL distribution with Docker Engine running and the Docker Compose v2 plugin with support for `up --wait`. No separate Node, Python, database, GPU driver or model installation is needed. The first build needs internet access for container images and dependencies. Afterwards, the core workflow works offline.

1. Extract the ZIP. In a WSL terminal, open the directory that contains the extracted `profs-ai-platform` folder. For faster builds, keep it under your Linux home directory.
2. Run the launcher. It checks Docker, builds the app, waits for both services to become healthy and runs a read-only smoke test.

```bash
cd profs-ai-platform
bash start.sh
```

3. Open [http://localhost:3000](http://localhost:3000) in your Windows browser. The administrator view opens automatically. The first start creates over 400 fictional records. Press the avatar to try another role.

You can run without any API key. To present with fully offline behaviour even if your shell exports a key, run `LLM_PROVIDER=offline bash start.sh`.

### Use Docker Compose directly

From the folder containing `compose.yaml`, the equivalent commands are

```bash
docker compose build
docker compose up -d --wait
docker compose exec -T app python -m tests.smoke
```

| Page | Default local address |
| --- | --- |
| Overview | [localhost:3000](http://localhost:3000) |
| CRM | [localhost:3000/crm](http://localhost:3000/crm) |
| Dr Rao Medical Center | [localhost:3000/dr-rao](http://localhost:3000/dr-rao) |
| Bangalore Stem Cell Foundation, Arabic | [localhost:3000/bscf?lang=ar](http://localhost:3000/bscf?lang=ar) |
| CellDNA India | [localhost:3000/celldna](http://localhost:3000/celldna) |
| Owner assignments | [localhost:3000/owner-assignments](http://localhost:3000/owner-assignments) |
| AI connection | [localhost:3000/settings](http://localhost:3000/settings) |
| Reports | [localhost:3000/reports](http://localhost:3000/reports) |
| API health | [localhost:8000/api/health](http://localhost:8000/api/health) |
| FastAPI docs | [localhost:8000/docs](http://localhost:8000/docs) |

The application serves both the compiled React frontend and API on one process. Ports 3000 and 8000 both connect to it through loopback. The optional Swagger documentation UI loads assets from a CDN. The demo itself bundles its fonts, icons, scripts and styles locally.

## Configure enquiry owners

In the Administrator view, open **Settings → Owner assignments**. Find the enquiry type and brand, enter a person or desk name and select **Save changes**. Each of the 15 combinations needs a name. **Discard** undoes unsaved edits. **Restore defaults** fills in the original names for review before saving.

The rules persist in PostgreSQL. New enquiries use the originating brand’s rule. Accepted referrals use the receiving brand’s rule at acceptance. Saving rules leaves existing records untouched. Owner names are labels in the demo. They do not create accounts, change access or send notifications.

## Enable DeepSeek

In WSL, create the local settings file once. Keep it in the same directory as `compose.yaml`.

```bash
test -f .env || cp .env.example .env
chmod 600 .env
nano .env
```

Keep `LLM_PROVIDER=deepseek`. Paste your own key after `DEEPSEEK_API_KEY=` in the editor. Leave `LLM_MODEL` blank to use `deepseek-flash`. Save with Ctrl+O, Enter and Ctrl+X. Never share the file or paste the key in chat. The server reads settings at container startup. After any change, run

```bash
docker compose up -d --force-recreate --wait app
```

Reload **AI connection** and press **Test connection**. A live response shows the selected provider and **OK**. “Configured” means settings are present. “Local rules” or “Offline” indicates fallback. Requests to a hosted provider may incur charges. The app makes no model requests at startup.

### Switch to a different provider

Set one row of the following table in `.env`, clear any unused keys, and recreate the app as above. The API base is fixed for the named providers. To use a different endpoint choose `custom`.

| LLM_PROVIDER | Key variable | LLM_MODEL | LLM_BASE_URL |
| --- | --- | --- | --- |
| deepseek | DEEPSEEK_API_KEY | Optional, defaults to deepseek-flash | Leave blank |
| openai | LLM_API_KEY | Your Chat Completions model ID | Leave blank |
| anthropic | LLM_API_KEY | Your Messages API model ID | Leave blank |
| custom | LLM_API_KEY | Your compatible model ID | Provider base URL, including the version if needed |
| offline | Leave both empty | Leave blank | Leave blank |

For example, use the following for a compatible Gemini model. Add the correct model ID and key locally.

```dotenv
LLM_PROVIDER=custom
LLM_BASE_URL=https://generativelanguage.googleapis.com/v1beta/openai
LLM_MODEL=
LLM_API_KEY=
DEEPSEEK_API_KEY=
```

For a separately running Ollama server on the Docker host, use `LLM_PROVIDER=custom`, `LLM_BASE_URL=http://host.docker.internal:11434/v1` and the name of an installed model. Leave both keys blank. The server must be reachable from the app container on the Docker network. A service bound exclusively to the host loopback may be unreachable. This project does not install Ollama or reserve GPU memory.

Custom endpoints use a non-streaming POST to `<base>/chat/completions` with a bearer token if supplied. They must accept a system message, user message, model and max_tokens, and return `choices[0].message.content`. Use HTTPS for remote providers. A service requiring a different protocol or authentication scheme needs an adapter in `backend/assistant.py`. The native Anthropic branch illustrates this extension.

### What leaves the laptop

- The visitor assistant submits a question to select an approved FAQ response. Staff can request a label suggestion for a fictional message. The app never includes the full CRM record or chat history in those prompts.
- Content generation sends a preset topic, brand and language. The test button sends a short connection check.
- Free text can contain identifying information. The simple local keyword checks do not guarantee redaction. Only use invented data, including in the visitor assistant.
- With a missing key, network error, invalid model response or rate limit, the workflow continues with labelled local rules, fixed FAQ responses and bilingual templates. When reusing a shell, remember that exported environment variables can override `.env`.

Provider references are available in the [DeepSeek API guide](https://api-docs.deepseek.com/), [Anthropic Messages documentation](https://platform.claude.com/docs/en/api/messages/create), [Gemini compatibility guide](https://ai.google.dev/gemini-api/docs/openai) and [Ollama documentation](https://docs.ollama.com/api/openai-compatibility).

## Rehearse the management demonstration

1. **Start on Overview.** Choose All brands and Last 7 days. Note the enquiry count. Open Brand sites and choose CellDNA India.
2. **Create a referral case.** Click Fill example, select **Consultation** in **Enquiry type** and choose a **Source channel**. Confirm the contact checkbox and submit. Note the ENQ number. Return to Enquiries and search for that number. The dashboard refreshes when it regains focus and every 12 seconds.
3. **Show refusal.** Open the enquiry and record refusal for Dr Rao Medical Center. Switch roles using the avatar. The Dr Rao view cannot retrieve the record. Switch back to Administrator.
4. **Show permission.** Simulate the visitor changing their decision. Open the original enquiry, choose Dr Rao and grant permission. Switch to Dr Rao and open Referrals. Select the same ID and accept the handoff. The receiving team sees limited details. Original notes, campaign and chat remain hidden from that team.
5. **Record an outcome.** Mark qualified, choose a future time in IST and book the consultation. Simulate attendance. Switch to Administrator, reopen the ID, record an illustrative INR payment and close as Completed. Activity shows the sequence.
6. **Show the other two routes.** Submit a specialist consultation from Dr Rao and an Arabic research enquiry from the Foundation. A consultation goes to a coordinator. Research and partnership requests go to their respective desks. Choose Clinical question to demonstrate human review.
7. **Test contact withdrawal.** From WhatsApp choose Simulate message, fill the example and submit with permission. Save a team reply. Open Details and withdraw contact and sharing permission. The conversation becomes read-only, pending outreach stops and a privacy task appears in Notifications.
8. **Show the weekly report.** In Reports choose Last 7 days and export Excel or PDF. The CellDNA case counts once by its original website. Simulated revenue belongs to Dr Rao. Change the spend in the local calculator to illustrate cost per qualified lead.
9. **Try assisted drafting.** Generate English or Arabic copy in Content studio. Reject one version and approve another. Only approved text can be scheduled. Scheduling is simulated for the next day. The app does not publish content.

## Behaviour and limits

- New records receive one ID. A retry with the same submission ticket returns the same receipt. Different submissions by one person can have distinct IDs. Concurrent edits use version checks. Refresh the record on a conflict.
- Demonstration hours are Monday to Friday, 09:00–18:00 IST. First replies are due after two staffed hours. The app checks deadlines every 30 seconds while running and on startup. Overdue tasks appear in the local inbox. A contact action sets a 24-hour follow-up. Staff can set another date. No external notification service is connected.
- Referrals retain the originating site and source. The demo allows one accepted transfer per enquiry. A grant exposes limited fields to the chosen team for acceptance. Withdrawal closes the enquiry and revokes the recipient’s view. Stored history remains for the simulation.
- Reports group outcomes by the original enquiry date in Bengaluru time. A qualified lead requires coordinator confirmation. A conversion requires a recorded simulated payment following attendance. Spend is temporary. The SEO examples are static. No live payment, analytics, search, scheduling, WhatsApp or clinical system is connected.
- The role switcher and X-Demo-Role header simulate staff permissions. They are not authentication. The local database uses a demonstration password and a Docker volume. No production encryption, identity management, backup policy or clinical governance is provided. Never expose this application publicly.
- The AI cannot modify records, grant permission, make clinical decisions, book appointments or publish content.

## Stop, restart and troubleshoot

```bash
docker compose ps
docker compose logs --tail=80 app db
docker compose stop
docker compose start
```

To remove containers while keeping the local database, use `docker compose down`. Start again with `docker compose up -d --wait`. For a fresh rehearsal without deleting existing records, use a separate project after stopping this one, for example `docker compose -p profs-rehearsal up --build -d --wait`. Use the same project flag to manage that rehearsal.

| Symptom | Action |
| --- | --- |
| Docker daemon unavailable | Start Docker Engine in your WSL distribution. Confirm that `docker info` works in the same terminal. |
| Unknown compose command or wait flag | Check `docker compose version`. Use the Compose v2 plugin, or run `docker compose up -d --build` and wait for healthy services before running the smoke test. |
| Port already allocated | Set APP_PORT or API_PORT in `.env` to a free, distinct port. Run `bash start.sh` again. |
| Browser cannot connect | Check container health with `docker compose ps` and try `curl http://127.0.0.1:3000/api/health` from WSL. Use the assigned port if changed. |
| Model falls back | Check the provider name, key variable, model access, credits and endpoint. Recreate app after changes. The custom base URL must omit /chat/completions. |
| No new enquiries visible | Clear filters, switch to Administrator and check the date range. Use the original ENQ number in Enquiries. |

## Technical notes and tests

The Docker build uses Node 22 for React, Tailwind CSS, Recharts and Vite. Python 3.12 runs FastAPI, a small in-process deadline scanner and direct parameterised PostgreSQL queries via psycopg. A separate PostgreSQL 16 service persists data. This two-service design keeps the demo small. It requires neither Redis nor a worker container.

```bash
docker compose exec -T app python -m tests.smoke
docker compose exec -T app python -m unittest discover -s tests -v
```

The smoke test reads the packaged app, API, exports and role restriction. The automated tests cover owner assignments, workflow rules, data visibility, duplicate receipts, conflicting edits, approval gates, reports, reminders and model adapters. Database tests use a disposable PostgreSQL schema. Provider requests in the tests are mocked. These checks do not send real messages or use model credits.

For frontend development, start the Compose stack first. Inside `frontend`, run `npm ci` and `npm run dev`. The dev server proxies API requests to port 8000. After editing source, rebuild with `bash start.sh` from the project folder.
