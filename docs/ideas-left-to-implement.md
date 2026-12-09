# Product decisions and ideas left to implement

Recorded 2026-12-09. Product direction, not implemented functionality.

## 1. Applications that learn from previous submissions

User-observed pain point: Jobright's browser application tool does not sufficiently reuse learning from previous submissions to save time. This is a product hypothesis to validate against the current tool, not an independently verified competitor claim.

Build a browser-assisted application workflow that gets faster as a user applies. Retain user-approved answers, corrections, question intent, field mappings and submission outcomes. Retrieve relevant prior answers for semantically equivalent questions, distinguish reusable facts from employer-specific answers, and ask only when confidence is insufficient or information has changed. Never treat an AI-generated answer as a verified user fact. Keep provenance, edit/delete controls, and explicit confirmation for sensitive, legal, eligibility or employer-specific answers. Do not automatically infer protected characteristics or fabricate experience. Avoid storing unnecessary sensitive data. Keep submission approval and respect ATS restrictions.

MVP: reusable answer bank, correction feedback, semantic question matching, review before submission. No model fine-tuning required initially; evaluate retrieval first.

Measure median active time per application, repeated-question reuse rate, correction rate, manual interventions and completion rate. Compare early versus later applications while controlling for form complexity.

## 2. Relationship-first networking through chat

Extend the job application agent into a conversational networking assistant. User can text a chatbot to identify relevant people they already know, recall relationship context, draft personalized outreach, plan follow-ups and track responses. Warm contacts first; cold outreach remains available when relevant, but lower return is a hypothesis to measure rather than assume universally.

Initial personal use cases:
- Former S&P Global colleagues and other people the user knows within the company.
- School career advisor, an existing resource the user believes is underutilized.
- Other former coworkers, mentors, classmates and professional contacts.

Example: “I found a role at S&P Global. Who do I already know there who could help me understand the team?” Or “Help me reconnect with my career advisor about new-grad opportunities.”

MVP: user-provided contact list and relationship notes, chat-based contact retrieval and outreach drafting, user-approved sending where supported, follow-up tracking. Later evaluate authorized email/calendar/contact integrations and LinkedIn-supported workflows; do not assume LinkedIn permits automated messaging or scraping. No mass messaging, invented relationships or automatic sending without user authorization. Respect opt-outs and avoid repetitive outreach.

Measure time to identify a relevant contact, time to draft/send, reply rate, meaningful conversations and referrals, segmented by warm versus cold outreach.

## Product principle

Reduce manual application AND networking effort. The two workflows should share job and company context, but relationship data and application answers must remain private and user-controlled. Validate existing products, official integration contracts and real workflows before designing infrastructure. Ship the smallest useful version and measure before expanding.

## Status

Backlog only. No implementation, integrations, or competitor verification performed. Current discovery work remains the immediate priority. Branch: feat/discovery-database.

## Application automation reference

User-designated source: https://github.com/devmicah/ApplyOnce. Inspect its README, implementation, tests and license before designing the adaptive browser application workflow. Verify existing capabilities and gaps, especially prior-answer reuse and feedback, before building custom components. Repository contents have not yet been verified; this is a designated reference, not a decision to copy code or adopt its stack.
