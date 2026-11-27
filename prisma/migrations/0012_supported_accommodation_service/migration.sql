-- Safe Nest provides one service: supported accommodation. Both referral forms only offer a
-- published Service, so an organisation without one cannot receive a single referral. This
-- migration guarantees that service exists and is published for every organisation.
--
-- Idempotent and purely additive: it never deletes or edits any other service, referral or client.
-- An existing service is recognised by its slug or by its title, so a service staff already created
-- by hand under a different slug is published rather than duplicated.
-- scripts/migrate-local.mjs re-runs it on any deploy where an organisation lacks the service.

-- 1. Publish an existing supported-accommodation service that was left as a draft.
UPDATE "Service"
SET "published" = 1,
    "updatedAt" = CAST(strftime('%s', 'now') AS INTEGER) * 1000
WHERE "published" = 0
  AND ("slug" = 'supported-accommodation' OR lower(trim("title")) = 'supported accommodation')
  AND NOT EXISTS (
    SELECT 1 FROM "Service" AS other
    WHERE other."organisationId" = "Service"."organisationId"
      AND other."published" = 1
      AND (other."slug" = 'supported-accommodation' OR lower(trim(other."title")) = 'supported accommodation')
  );

-- 2. Create it for any organisation that has no supported-accommodation service at all.
INSERT INTO "Service" (
  "id", "organisationId", "title", "slug", "summary", "content", "audience",
  "referralRoutes", "eligibility", "supportModel", "displayOrder", "published", "createdAt", "updatedAt"
)
SELECT
  'svc' || lower(hex(randomblob(11))),
  o."id",
  'Supported accommodation',
  'supported-accommodation',
  'A safe, settled home with practical support around you.',
  'Supported accommodation gives you a stable place to live while you work towards the goals that matter to you. The home is part of the support, but it is not the whole story: we also help with routines, tenancy skills, wellbeing, and the next move.',
  'Adults who need a safe, stable home and practical support while building or rebuilding independence.',
  'Referrals can come from local authorities, housing teams, health and care partners, voluntary organisations, or from you directly.',
  'We will talk with you about safety, housing need, support needs, accessibility, and availability before making an offer.',
  'Person-led support with a named worker, agreed goals, planned reviews, and clear boundaries around privacy and safeguarding.',
  0,
  1,
  CAST(strftime('%s', 'now') AS INTEGER) * 1000,
  CAST(strftime('%s', 'now') AS INTEGER) * 1000
FROM "Organisation" AS o
WHERE NOT EXISTS (
  SELECT 1 FROM "Service" AS s
  WHERE s."organisationId" = o."id"
    AND (s."slug" = 'supported-accommodation' OR lower(trim(s."title")) = 'supported accommodation')
);
