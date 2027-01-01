# Design: Home Budget

The locked system. Every Hallmark run reads this first and pages share it. Change it on purpose; the file is the rule.

## System
- Genre: modern-minimal
- Shape of the first page: app screen
- Theme: brand (the green the project already had)
- Axes: light/geometric-sans/chromatic-green · posture: Restrained · modes: light and dark

## Tokens
`app/tokens.css` is the source of truth; `tailwind.config.ts` names the same tokens (`text-muted`, `bg-paper-2`, `border-rule`). No Tailwind palette colours in components.
- Green means the main action, the fund and money coming in. Red means late, over budget or delete, always with words.
- Dark mode is the `html.dark` block in `app/tokens.css`. Components never need `dark:` classes.
- Anything showing a dollar amount carries `.num`, `.figure` or `.amt`, so Hide amounts can blur it. Dates use `.date`.
- One family, Figtree, at 400 and 600. Amounts use tabular figures (`.num`).

## Composition
- Hairlines before boxes. The tinted well (`.well`) is for forms only; no cards.
- Lists are ledgers: columns on wide screens, two lines on a phone, and each row opens to its edit form.
- The signature is the timeline (`components/Timeline.tsx`): target dates against the month the fund reaches a project. Its text always says the same thing in words.

## Controls
- Primary: green fill, 6px radius, 40px high (44px on touch). Secondary: outlined, same size.

## Motion
- Still: colour and chevron changes only, off under reduced motion.
