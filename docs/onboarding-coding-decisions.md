# Onboarding page: the five most important lines

> **Superseded:** these five lines are from the first onboarding page. It has since been replaced by the design-reference port in `src/components/career/onboarding-form.tsx`. Kept as a record.

Source (first version): `src/app/onboarding/page.tsx`. Listed in the order they appear in the file.

## 1. The client boundary

```tsx
"use client";
```

**Why:** `useState` and `onClick` only exist in the browser. This line marks where browser-side code begins; without it, Next.js treats the file as a server component and the build fails.

**Alternative:** keep the page a server component and move only the form into a child file marked `"use client"`. That sends less JavaScript to the browser, but for one small page that is all form, the saving is tiny.

## 2. The sponsorship state type

```tsx
const [sponsorship, setSponsorship] = useState<
  "yes" | "no" | ""
>("");
```

**Why:** the type has three states, not two. `""` means "not answered yet", which is what keeps submit blocked. Sponsorship is a hard eligibility filter, so a silent wrong default would produce wrong results.

**Alternative:** `useState<boolean>(false)`. Shorter, but it cannot tell "No" apart from "hasn't answered".

## 3. The toggle update

```tsx
setter((previous) =>
  previous.includes(value)
    ? previous.filter((item) => item !== value)
    : [...previous, value]
);
```

**Why:** it builds a new array instead of changing the old one, because React detects changes by comparing references (`push` would be a bug). One helper serves all three pill lists.

**Alternative:** a `Set<string>`, or one state object keyed by group name. A `Set` makes membership checks cleaner but must be copied on every update and converted back to an array at submit; for 4 to 5 items, the array is simpler.

## 4. `preventDefault()` on submit

```tsx
event.preventDefault();
```

**Why:** the browser's default is to submit the form and reload the page, which would discard all React state. This line stops that so our code decides what happens next.

**Alternative:** a Next.js Server Action (`<form action={...}>`), which submits straight to server code and can work without JavaScript. Worth considering once the persistence step exists.

## 5. The disabled submit condition

```tsx
disabled={
  !sponsorship ||
  !arrangements.length ||
  !levels.length ||
  !roles.length
}
```

**Why:** validity is computed from state on every render instead of being stored separately, so nothing can get out of sync and no extra state or effect is needed. An empty array has `.length` of `0`, so `!roles.length` means "nothing chosen".

**Alternative:** keep the button enabled and show error messages on submit. This would fix a known gap, since the disabled button does not say which field is missing.
