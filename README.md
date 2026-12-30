# AI Marketing Agency Workflow

**V0 Beta · v0.1.0-beta**

Build and operate your own AI-assisted marketing and creative agency with a structured, practical workflow, independent of any particular AI provider.

Start with one assistant and a human decision maker. Add specialist agents when they make the work better. Use the methodology in a normal chat, with manual handoffs, or in a compatible multi-agent environment.

This is a supervised operating method and a set of reusable playbooks, quality standards and record templates. It is not a hosted app, autonomous worker runtime, connection to social accounts, scheduler, or promise of commercial success. You decide the goals, the scope, the tools, the permissions and the budget.

## What you can do

- Research prospects and markets, qualify relevant opportunities, prepare truthful commercial communication and manage client work.
- Create photographic campaigns, film and motion concepts, creative assets, social content and editorial sequences.
- Review websites, digital experiences and technical integrations.
- Coordinate specialist handoffs, independent quality review, human approval, distribution and measurement.
- Track tasks, versions, rights, actual costs, outcomes, and recovery without inventing agent work or external actions.
- Plan measurable campaigns, compare useful outcomes and actual resource use, and apply learning across strategy periods without automatic publishing or spending.

## Start in any compatible AI chat

Copy this prompt into your preferred assistant, together with the repository or its files:

> I would like to build or operate my own AI-assisted marketing and creative agency using the AI Marketing Agency Workflow. Read README.md, AGENTS.md, WORKFLOWS.md and GETTING-STARTED.md. Assume Boss and guide me through onboarding in my language. Learn my goals, existing resources, brand, audience and actual capabilities. Start with one useful, supervised, no-spend task. Use only relevant specialist playbooks and quality gates. Preserve truthful evidence and my private project state. Do not send, publish, spend, change accounts or claim unverified execution.

No coding, paid subscription, specific model, connected account, or creation of eight separate agents is required to begin. If the assistant cannot access the repository, give it the relevant files. Use your own private workspace for actual client and project information. Follow [Getting started](GETTING-STARTED.md).

## Eight optional roles

| Role | Responsibility |
|---|---|
| Boss | Priorities, handoffs, governance, resource decisions and review coordination |
| Lead Intelligence & Qualification | Evidence-led research and commercial qualification |
| AI Photography & Image Director | Still-image direction, references, rights and actual visual review |
| AI Film & Motion Director | Moving-image direction, narrative, audiovisual craft and continuity |
| Social Media Creative & Editorial Director | Audience, story, campaigns, copy, sequence and creative quality |
| Social Media Operations & Community Manager | Calendar, destination checks, authorized distribution and community |
| Business Development & Sales Agent | Commercial preparation, client communication evidence, engagement and settlement |
| Technology & Automation Lead | Technical feasibility, business integrations and reliability |

A role description is not an entitlement to a tool or permission to act. A single assistant can facilitate the workflow, but role-playing another reviewer is not independent review.

## Playbook index

| Goal | Start |
|---|---|
| Set up, delegate, recover, supervise, control costs | [Governance](playbooks/governance.md) |
| Research prospects, prepare contact, manage engagement and settlement | [Commercial](playbooks/commercial.md) |
| Plan, create, evaluate still images | [Photography](playbooks/photography.md) |
| Plan, produce, edit and evaluate moving image | [Film and motion](playbooks/film.md) |
| Campaigns, channel content, distribution, community, measurement | [Editorial and operations](playbooks/editorial-and-operations.md) |
| Website and digital experience | [Website](playbooks/website.md) |
| Tool adoption, technical integrations, reliability and release | [Technology](playbooks/technology.md) |
| Review quality | [Gate routing](quality/README.md), [visual gates](quality/visual-gates.md), [destination gates](quality/destination-gates.md) |
| Simulate decision logic without contacting anyone | [Reference checks](reference/README.md) |

Use [AGENTS.md](AGENTS.md), [WORKFLOWS.md](WORKFLOWS.md), [AGENCY-PROFILE.md](AGENCY-PROFILE.md), [RECORDS.md](RECORDS.md), [blank templates](templates/RECORD-TEMPLATES.md) and [the synthetic pilot](examples/supervised-pilot.md) to start or resume. [The manifest](manifest.json) is a discovery index, not executable permissions or a guaranteed import format for any runtime.

## Beta status and validation

This beta is a portable, provider-neutral methodology with seven playbooks, 203 canonical creative and diagnostic questions across 23 gate groups, blank records, a synthetic example and optional pure reference checks for selected commercial rules and campaign learning. It does not include live account connections, private operating records, migration tools, production deployment, media assets, a workflow scheduler, or actual AI employees.

Offline checks: Node.js 20+ (no package installation or paid provider calls required).

```sh
node --test reference/*.test.mjs
```

These tests verify bounded reference logic and package consistency. They are not independent end-to-end live AI, business, legal, or platform validation. See [release notes](RELEASE-NOTES.md) for limitations and [privacy](PRIVACY.md) before contributing.

**License:** [MIT](LICENSE), covering the methodology, templates and reference code in this repository. Third-party services, assets and rights are not included. See [contribution guidance](CONTRIBUTING.md).
