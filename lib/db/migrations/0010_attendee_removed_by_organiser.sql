-- 2026-12-08 pilot fixes. ADDITIVE ONLY: the live (older) code keeps working against this.
-- Set when the organiser removes someone. Unlike a self-withdrawal, the attendee cannot clear
-- it (no visitor UPDATE grant, and rls.sql's self-edit policy refuses rows where it is set).
-- Rollback: ALTER TABLE event_attendees DROP COLUMN removed_by_organiser_at (after re-applying the old rls.sql).
ALTER TABLE event_attendees ADD COLUMN IF NOT EXISTS removed_by_organiser_at timestamptz;
