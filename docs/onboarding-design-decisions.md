# Onboarding page: design and engineering decisions

> **Superseded:** this describes the first onboarding page. It has since been replaced by the design-reference port in `src/components/career/onboarding-form.tsx` (upload-first, `fieldset` groups, redirect to `/workflow`). Kept as a record of the earlier decisions.

Source (first version): `src/app/onboarding/page.tsx`. Each decision is one sentence, tied to a frontend or UX principle.

## Structure and flow

- **One page instead of a multi-step wizard.** The four questions are short and serve one goal, so a single screen avoids step-navigation cost and keeps the whole task visible. This is a judgment call, not a proven rule; a wizard can win when questions are long or branch.
- **Resume card above the questions.** Once the import is real, showing finished work first frames the page as "confirm," not "create," which is the idea behind the endowed progress effect (Nunes and Drèze, 2006: people given a head start on a goal persist more). The effect only holds when the head start is genuine, and today the card is static placeholder content (see Known gaps).
- **Roles are suggested, not typed from scratch.** Offering choices the user can recognise is easier than making them recall titles (recognition over recall, Nielsen heuristic 6).
- **Pills toggle off as well as on.** Clicking a selected pill undoes the choice, which is the cheap "undo" that user control and freedom asks for (Nielsen heuristic 3).
- **A short "Add another role" option.** Suggestions can be wrong or incomplete, so users can customize the list (flexibility and efficiency of use, Nielsen heuristic 7).
- **Two-column grid that collapses to one column on small screens.** `grid-cols-1 sm:grid-cols-2` is mobile-first responsive layout, so the form stays readable at any width.
- **Form capped at `max-w-3xl` and centered.** A bounded width keeps line length and eye travel comfortable (readability).
- **A divider before the call to action.** Separating the inputs from the action groups related things visually (Gestalt proximity and separation).
- **One primary action, "Start my search".** A single dominant action per screen makes the next step obvious (visual hierarchy, single primary CTA).
- **The CTA is full width with large padding and text.** A big target is faster and easier to hit (Fitts's Law).
- **"Edit profile" is a quiet text button, not a filled one.** Secondary actions should look secondary so they don't compete with the primary CTA (visual hierarchy).
- **First-person copy ("I'll handle the search").** Telling the user what will happen after the click reduces uncertainty before a consequential action (communicating system behavior, Nielsen heuristic 1).

## Inputs and state

- **Sponsorship has no default and is `required`.** It is a hard eligibility constraint, so a pre-selected answer could silently produce wrong results, and high-stakes inputs should be explicit (defaults bias behavior).
- **Low-stakes fields have defaults (location, work arrangement, level, roles).** Pre-filled, editable values reduce effort when a wrong guess is cheap (NN/g, "The Power of Defaults"). That advice assumes the default is the most common value; ours are placeholders (see Known gaps).
- **Submit is disabled until sponsorship is answered and each multi-select has a value.** Preventing an invalid submission is better than reporting it afterward (error prevention, Nielsen heuristic 5).
- **Multi-select uses pill toggles; single-choice uses radios.** The control type tells the user the rule: many can be chosen versus only one (affordance and matching control to data type).
- **Selected pills are filled while unselected pills are outlined.** State is shown by shape and contrast, not by color alone (WCAG 1.4.1 Use of Color).
- **The resume status pairs a check icon with the words "Successfully imported."** Text plus an icon carries meaning without relying on green (WCAG 1.4.1).
- **A new custom role is added to the list and selected immediately.** Typing a role signals intent to include it, so requiring a second click would be redundant effort (minimize steps).
- **Custom roles are trimmed and de-duplicated before being added.** Normalizing input at the boundary prevents blank and repeated entries (input validation).
- **The custom-role input appears only after "Add another role" is clicked.** Hiding a rarely used control keeps the default view uncluttered (progressive disclosure).
- **Enter in the custom-role input adds the role and calls `preventDefault()`.** Keyboard users get a fast path, and Enter does not accidentally submit the whole form.
- **The custom-role input uses `autoFocus` after the click that reveals it.** Moving focus to the new control saves a step because the user just asked for it (focus management). MDN warns that autofocus can disorient screen-reader users, mainly on page load; here focus moves in response to the user's own click, which is my reasoning and not a rule from MDN, so test it with a screen reader.
- **Non-submit buttons have `type="button"`.** Buttons inside a form default to `submit`, so this prevents accidental form submission (HTML form semantics).

## State and code structure

- **Controlled inputs backed by `useState`.** React state is the single source of truth, and the submit payload is built from it, so the UI and the data cannot drift apart (unidirectional data flow).
- **One `toggleSelection` helper for three lists.** Sharing the logic avoids three copies of the same code that could diverge (DRY).
- **State updates use the functional form (`setter(previous => ...)`).** React's docs say an updater function is what you need when several updates to the same state queue before the next render; our single click per update does not strictly require it, so this is a safe habit, not a bug fix (React state semantics).
- **`SelectionPill` is its own component.** One reusable piece keeps look and behavior identical everywhere (consistency, Nielsen heuristic 4).
- **`handleSubmit` calls `preventDefault()` and builds a typed object.** The page handles the submit in JS without a full page reload, and the payload is already shaped for later persistence (SPA form handling).
- **The page is a client component (`"use client"`).** It uses `useState` and event handlers, which only exist in the browser (React Server vs Client Components).
- **Semantic color names (`bg-background`, `text-foreground`, `border-border`, `text-muted-foreground`) instead of hard-coded colors.** The intent is design tokens, where one change restyles the page. In practice only `background` and `foreground` are defined in `tailwind.config.ts`; `border`, `muted-foreground` and `ring` are not, so those classes currently produce no CSS and fall back to Tailwind defaults (to be fixed when we add scoped tokens).
- **Apostrophes are written as `&apos;`.** The project's lint rule `react/no-unescaped-entities` fails the production build otherwise (build-time quality gate).

## Accessibility

- **Semantic elements: `main`, `form`, `header`.** Real elements convey structure to assistive technology instead of generic `div`s (WCAG 1.3.1 Info and Relationships). Only `main` is a landmark, on purpose, because MDN says landmarks should be used sparingly to avoid screen-reader noise.
- **Question blocks are `role="group"` labelled by their `h2` (`aria-labelledby`).** MDN describes `group` as the role for related controls that should not appear in a page summary, so each pill set is announced with its question without becoming a landmark (WCAG 1.3.1).
- **One `h1` with `h2` section headings.** A clean heading outline lets assistive technology users scan the page structure (WCAG 1.3.1).
- **The sponsorship question is a `fieldset` with a `legend`.** The legend gives the radios a shared group name, so the options keep their question as context (WCAG 1.3.1, technique H71: describing groups of form controls with `fieldset` and `legend`).
- **Pills expose `aria-pressed`.** A toggle button must tell assistive technology whether it is on or off (WCAG 4.1.2 Name, Role, Value).
- **Visible focus rings on inputs and pills (`focus-visible`).** Keyboard users must always see where focus is (WCAG 2.4.7 Focus Visible).
- **`aria-label` on the location and custom-role inputs.** These inputs have no `<label>`, so an accessible name is the minimum needed for a screen reader (WCAG 4.1.2).

## Known gaps (not decisions)

- The resume card is static placeholder content: nothing is uploaded or parsed yet, and "Edit profile" does nothing. Showing "Successfully imported" before a real import is invented progress, which undermines the endowed progress principle above.
- Defaults such as "New York City", "Intern", and "New grad" are placeholders, not the most common values for real users, so they could cost non-matching users an edit.- Suggested roles are a hard-coded list, not inferred from a resume.
- Submit only calls `console.log`; preferences are not persisted and no search starts.
- The location field is free text with no autocomplete or validation.
- The disabled "Start my search" button does not say which field is missing.
- The text inputs rely on `aria-label`, so sighted users lose a persistent label once they type; a visible `<label>` would be better.
- There are no loading, error, or success states for submission yet.

## Verification

Checked against sources: Nielsen's 10 heuristics numbering and wording (NN/g); WCAG 1.4.1, 1.3.1, 2.4.7, 4.1.2 and technique H71 (W3C); Fitts's Law (NN/g, Laws of UX); endowed progress (Nunes and Drèze, 2006); progressive disclosure and defaults (NN/g); `type="submit"` as the default for buttons in a form (MDN); `aria-pressed` for toggle buttons (MDN); `autofocus` accessibility concerns, `region` and `group` roles (MDN); updater functions (React docs).

Not checked against external sources, and treated as engineering convention: Gestalt proximity wording for the divider, DRY, design tokens, SPA form handling, and the `"use client"` explanation.
