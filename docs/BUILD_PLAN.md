# Build plan

Complete in order. Each task is one branch and one pull request. Stop after each milestone.

## M0 Foundation
| Task | Branch | Commit |
| --- | --- | --- |
| Repository, handoff documents, .gitignore (first commit, on main) | main | `chore: added project documents` |
| Next.js, TypeScript, Tailwind, lint, format, `pnpm check` | chore/app-setup | `chore: added app scaffold` |
| Local Supabase, extensions, env validation, `.env.example` | chore/database-setup | `chore: added local database` |
| CI workflow | chore/ci-setup | `chore: added ci workflow` |

Done when: a fresh clone runs with documented commands and CI passes. Ask the owner to protect `main`.

## M1 Accounts and listings
| Task | Branch | Commit |
| --- | --- | --- |
| Auth, profiles, 18+ confirmation, settings | feat/auth | `feat: implemented accounts` |
| Layout, navigation, accessible form components | feat/ui-base | `feat: implemented base layout` |
| Categories, listings tables and access rules | feat/listing-schema | `feat: implemented listing schema` |
| Postcode and area lookup, coordinate rounding | feat/location | `feat: implemented location lookup` |
| Photo upload and processing | feat/photo-upload | `feat: implemented photo uploads` |
| Post, edit, withdraw, my items | feat/listing-create | `feat: implemented listing creation` |
| Public browse and item page | feat/browse | `feat: implemented public browse` |

Done when: a member posts an item with photos and a visitor sees it; uploaded photos contain no EXIF; others cannot edit it.

## M2 Organisations and wishlists
| Task | Branch | Commit |
| --- | --- | --- |
| Organisation schema, registration form | feat/org-register | `feat: implemented org registration` |
| Wishlist management and public wishlist pages | feat/wishlists | `feat: implemented wishlists` |
| Demo organisations seed | chore/demo-seed | `chore: added demo seed data` |

Done when: demo organisations with wishlists are browsable and labelled "Demo".

## M3 Search
| Task | Branch | Commit |
| --- | --- | --- |
| Radius search, filters, city pages | feat/radius-search | `feat: implemented radius search` |

Done when: radius tests pass at boundaries, no public response contains exact coordinates or addresses.

## M4 Matching, holds and claims
| Task | Branch | Commit |
| --- | --- | --- |
| Notification and outbox tables, state functions, matching | feat/matching | `feat: implemented matching` |
| Claim, decline, early release, timers | feat/hold-claims | `feat: implemented priority holds` |
| Direct offers and "I have this" | feat/direct-offers | `feat: implemented direct offers` |
| Share elsewhere button | feat/share | `feat: implemented share button` |

Done when: every row of the state table is tested; concurrent claims give one winner; running timers twice changes nothing; a visitor cannot fetch a held item or its photos by any route.

## M5 Notifications, requests and handovers
| Task | Branch | Commit |
| --- | --- | --- |
| In-app notification screens, email sender | feat/notifications | `feat: implemented notifications` |
| Public requests and donor selection | feat/requests | `feat: implemented item requests` |
| Handover, messages, address sharing, lapse | feat/handovers | `feat: implemented handovers` |

Done when: the full donor to organisation journey passes end to end, with no duplicate emails.

## M6 Verification and moderation
| Task | Branch | Commit |
| --- | --- | --- |
| Register import script | feat/register-import | `feat: implemented register import` |
| Code verification and admin review | feat/verification | `feat: implemented verification` |
| Admin dashboard, suspend, remove, audit | feat/admin | `feat: implemented admin tools` |
| Reports, blocks, prohibited items, rate limits | feat/safety | `feat: implemented safety controls` |

Done when: an unverified organisation gets no priority by any route; wrong, expired and repeated codes fail; the first admin is created by a documented one-off SQL step.

## M7 Launch readiness
| Task | Branch | Commit |
| --- | --- | --- |
| Privacy, terms, safety pages; export and deletion | feat/privacy | `feat: implemented data controls` |
| Accessibility and mobile fixes | fix/accessibility | `fix: fixed accessibility issues` |
| Health check, backups, release workflow | chore/operations | `chore: added release workflow` |
| README setup and operating guide | docs/guide | `docs: added operating guide` |

## End to end journeys that must pass
1. Match, hold, notify, claim, arrange, complete; wishlist quantity drops
2. Match, nobody claims, hold expires, item public, member requests, completed
3. No match, public at once
4. Direct offer accepted; direct offer declined then normal flow
5. Claim lapses, item public, same organisation cannot reclaim
6. Organisation applies, is verified, then receives its first match
7. Report, admin removes item, audit entry exists
8. Account deletion removes personal data

## Launch gate (owner)
- [ ] All journeys pass on staging
- [ ] Restore from backup tested
- [ ] Legal pages reviewed
- [ ] No demo data in production
- [ ] Someone is assigned to review applications and reports
