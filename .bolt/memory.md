# Project memory

## Product intent & audience

- Project named "Streamlit Dashboard"; described as a web app dashboard.
- Framework in use is Vite + React (despite the Streamlit reference in the title/summary) — treat the actual stack as Vite/React.
- User is likely a solo developer/builder, relatively new to Git/GitHub workflows.

## Brand personality & voice

- User communicates in Roman Urdu/Hindi; respond in the same language/style.
- Tone: helpful, step-by-step, practical.

## Visual design & UX direction

- No design specifics inferred yet.
- Per `.bolt/prompt`: aim for beautiful, production-worthy, non-cookie-cutter UI.

## Decisions, constraints & rationale

- Stack: Vite + React, JSX, Tailwind CSS, React hooks, Lucide React icons.
- Use `@/` path alias (maps to `src/`) for imports; avoid deep relative paths.
- Avoid adding extra UI/theme/icon packages unless necessary.
- GitHub publishing via Bolt's built-in GitHub integration (not manual git CLI).
- New Bolt-created repos are private by default; user may need to switch to public manually.

## Open questions & assumptions

- Reconcile "Streamlit Dashboard" title with Vite/React stack — is Streamlit actually used, or just a label?
- No domain, target users, or feature scope defined yet.
- No specific dashboard content/metrics known yet.