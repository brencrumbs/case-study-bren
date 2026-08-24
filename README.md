# HR Shared Inbox

A frontend-only HR operations dashboard that demonstrates how routine employee inquiries can be routed, contextualized, and handled with an automated workflow.

## Included workflow

- Request classification
- Employee context retrieval
- Policy reference checking
- Response generation
- Action trigger and finalization
- Human review routing when needed

## Workspace pages

- `/` for inbox triage and staged ticket execution
- `/planner` for cross-ticket operational planning and replanning
- `/follow-up` for post-resolution lifecycle automation
- `/activity` for the shared audit record

## Features

- Split-pane inbox and case workspace
- Timeline and audit trail
- Confidence and category chips
- Editable response composer
- Operational HR scenarios only
- Local dummy data for employee and policy records
- Cross-ticket execution planning with prioritized steps and dependencies
- Deterministic blocker simulation with one-click replanning
- Follow-up scheduling, missing-information prompts, confirmation, closure, and reopening

## Local setup

```bash
npm install
```

Then open http://localhost:3000

## Demo flow

- Select a ticket from the inbox and run its workflow.
- Create an operations plan to sequence onboarding and verification work across the queue.
- Advance plan steps, complete work, and simulate a blocker to see the plan reconfigure.
- Use the follow-up controls to request information, confirm resolution, close by inactivity, or reopen a timed-out request.

```bash
npm run build
npm run start
```

## Vercel deployment

1. Push the repo to GitHub.
2. Import the project into Vercel.
3. Use the default Next.js project settings.
4. Deploy.

## Scenario coverage

The seeded ticket set focuses on positive operational scenarios:

- leave balance checks
- employment verification requests
- payroll schedule questions
- onboarding status checks
- policy clarifications
- benefits and reimbursement guidance

## Scope note

This experience is intentionally limited to frontend-only automation for everyday HR operations and is optimized for demo clarity.
