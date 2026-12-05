-- Manual ordering of questions inside a question bank (drag to reorder).
-- position is nullable: questions never reordered (or added later) have
-- NULL and sort after ordered ones, by created_at.
ALTER TABLE public.omr_questions ADD COLUMN IF NOT EXISTS position integer;

CREATE INDEX IF NOT EXISTS omr_questions_bank_position_idx
  ON public.omr_questions(bank_id, position);

-- Save a whole new order in one call: position = index in p_ids.
-- SECURITY INVOKER, so the existing RLS policies still limit it to the
-- caller's own questions.
CREATE OR REPLACE FUNCTION public.reorder_omr_questions(p_ids uuid[])
RETURNS void
LANGUAGE sql
SECURITY INVOKER
SET search_path = public
AS $$
  UPDATE public.omr_questions q
     SET position = o.ord - 1
    FROM unnest(p_ids) WITH ORDINALITY AS o(id, ord)
   WHERE q.id = o.id
     AND q.user_id = auth.uid();
$$;

GRANT EXECUTE ON FUNCTION public.reorder_omr_questions(uuid[]) TO authenticated;
