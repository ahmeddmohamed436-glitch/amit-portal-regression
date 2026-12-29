# Notes from exploring the portal

**Pages:** `/`, `/services`, `/services/<service>`, `/book`, `/book/confirmation`, `/centres`. Any other path answers with status 404 and "Page not found".

**Breakpoint:** one, `@media (min-width: 880px)` in `public/css/portal.css`. At 880 px and wider the links are visible. At 879 px and narrower they are behind the Menu button, which uses `aria-expanded`.

**Dynamic content:** today's date in the top bar of every page (`data-testid="today-date"`).

**`GET /api/centres`:** status 200 and a JSON array of five centres. `waitMinutes` is not shown for a closed centre.

```json
{
  "id": "centre-01",
  "name": "Central Service Centre",
  "district": "Downtown",
  "openingHours": "Sun to Thu, 09:00 to 15:00",
  "waitMinutes": 25,
  "status": "open"
}
```

Other methods on this address answer with status 405.

**States of the service centres page**

| State | What the page shows |
|---|---|
| Loading | "Loading service centres…" |
| Loaded | One list item per centre |
| Empty list | "No service centres are listed at the moment." |
| Failed request | "We could not load the service centres. Check your connection and try again." in an alert, with a **Try again** button |

**Booking form:** six required answers and an optional phone number. Sending an empty form shows an error summary with six links. A complete form leads to a reference such as `AP-F92570`. Nothing is saved.
