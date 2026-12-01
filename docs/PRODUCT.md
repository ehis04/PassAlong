# Product specification

## Roles
| Role | Can |
| --- | --- |
| Visitor | Browse public items, verified organisations and wishlists |
| Member (signed in, 18+) | Post items, offer to a wishlist, request public items, report |
| Organisation member | Manage the organisation profile and wishlist, claim, decline, accept offers |
| Admin | Verify organisations, moderate, suspend, view audit log |

People in need are served through a verified organisation, which lists needs without naming anyone. There are no individual need profiles in version 1.

## Features in version 1
1. Sign up, sign in (email link and password), profile, account deletion, data export
2. Item posting: 1 to 5 photos, title, description, category, condition, size (small, medium, needs two people), perishable flag, location, handover options (collection, donor drop off)
3. Destination step: normal matching, or direct offer to one organisation
4. Wishlist browsing with an "I have this" button that starts a prefilled direct offer
5. Priority hold, notifications and claims
6. Public browse, search, filters, city pages, radius
7. Requests on public items; donor picks one
8. Handover coordination with in-app messages
9. Organisation registration and verification
10. Admin dashboard
11. Reporting, blocking, prohibited items
12. Email and in-app notifications with preferences
13. "Share elsewhere": copy title, description and link, only once an item is public

## Listing states
`draft`, `offered`, `held`, `public`, `reserved`, `completed`, `withdrawn`, `removed`

| From | Event | To |
| --- | --- | --- |
| draft | publish with direct offer | offered |
| draft | publish, matches found | held |
| draft | publish, no matches | public |
| offered | organisation accepts | reserved |
| offered | declined or expired | held if other matches, else public |
| held | organisation claims | reserved |
| held | hold expires or all decline | public |
| public | donor accepts a request | reserved |
| reserved | handover completed | completed |
| reserved | cancelled or agreement window lapses | public |
| any open state | donor withdraws | withdrawn |
| any | admin removes | removed |

## Rules
| Rule | Default (configurable) |
| --- | --- |
| Hold length | 24 hours; 4 hours if perishable |
| Direct offer response window | 24 hours; 4 hours if perishable |
| Window to agree handover after reservation | 48 hours; 12 hours if perishable |
| Organisations notified per listing | nearest 10 matches |
| Open claims per organisation | 10 |
| New listings per member per day | 10 |
| Open requests per member | 10 |
| Public listing expiry | 30 days, with one tap renewal |

- A match needs: same category, item condition at or above the wishlist minimum, distance within the organisation's range, wishlist entry active and not expired with quantity remaining, organisation verified.
- The first matched organisation to claim wins. Exactly one claim can succeed.
- Held and offered items are invisible to visitors and unrelated members.
- If a reservation lapses, that organisation cannot claim the same item again.
- Declining a direct offer does not tell other organisations it was offered.
- Wishlist quantity decreases when a handover completes.
- Only verified organisations receive priority.

## Handover
- Both sides see a message thread once reserved.
- Either side marks "arranged" with method and time; the other confirms. This stops the lapse timer.
- The exact address is shown to the other side only after the donor chooses to share it.
- Donor or recipient marks complete. Either may cancel with a reason.

## Organisation verification
States: `pending`, `code_sent`, `verified`, `rejected`, `suspended`.
1. Applicant submits name, register (Ireland, England and Wales, Scotland, Northern Ireland, or unregistered), charity number, website, address, their role.
2. System shows the admin the matching register record.
3. Admin finds an official contact independently (organisation website or register), enters it with its source, and sends a code. Applicant supplied contacts are not accepted as proof.
4. Applicant enters the code. It lasts 72 hours with 5 attempts.
5. Admin checks for lookalike names and domains, then approves or rejects with a reason.
6. Re-verification yearly. A change of official domain returns the organisation to `pending`.

Unregistered groups need manual review and a reference from a verified organisation. They get a "Community group" badge, not "Registered charity".

Placeholder organisations are invented, labelled "Demo", and exist only in local and staging.

## Location
- UK and Ireland only.
- UK: postcode lookup. Ireland: choose a town or city area from a seeded list. Both: optional "use my location".
- Public pages show the area name and an approximate position only.
- Radius options: 5, 10, 25, 50, 100 km. Show miles for UK locations.
- Seed city pages: Dublin, Cork, Galway, Limerick, Waterford, Belfast, Derry, London, Birmingham, Manchester, Leeds, Liverpool, Bristol, Glasgow, Edinburgh, Cardiff. Adding a city is a data change.

## Categories
Furniture, Bedding and linen, Clothing, Footwear, Kitchen, Appliances, Electronics, Toiletries (sealed), Non-perishable food, Perishable food, Children and baby, Books and education, Toys, Pet supplies, Tools and DIY, Other.

## Prohibited items
Weapons, medicines, alcohol, tobacco and vapes, live animals, car seats, helmets, recalled goods, opened toiletries, homemade or out of date food, anything illegal to give away. Show the list when posting and require confirmation. Electricals must be declared working.

## Not in version 1
- Automatic posting to or removal from other sites (no supported way found for Trash Nothing)
- Importing listings from other sites (needs permission and a terms check)
- Native mobile apps, payments, delivery booking, photo based matching, individual need profiles

## Pages
`/`, `/browse`, `/items/[id]`, `/cities/[slug]`, `/wishlists`, `/organisations/[slug]`, `/post`, `/my/items`, `/my/requests`, `/my/handovers/[id]`, `/my/notifications`, `/my/settings`, `/org/register`, `/org/dashboard`, `/org/wishlist`, `/org/matches`, `/admin`, `/privacy`, `/terms`, `/safety`, `/prohibited-items`, `/contact`

Every list has empty, loading and error states.
