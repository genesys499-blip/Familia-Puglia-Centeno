-- Deriva la identidad del chat de la membresía autenticada del hogar,
-- no de direcciones de correo embebidas en el código o en esta función.
CREATE OR REPLACE FUNCTION private.enforce_chat_sender_from_auth()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
  account_role text;
  actor_id uuid;
BEGIN
  actor_id := (SELECT auth.uid());
  IF actor_id IS NULL THEN
    RAISE EXCEPTION 'Se requiere una sesión autenticada para enviar mensajes'
      USING ERRCODE = '42501';
  END IF;

  IF NOT private.is_household_member(NEW.household_id) THEN
    RAISE EXCEPTION 'La cuenta no pertenece a este hogar'
      USING ERRCODE = '42501';
  END IF;

  SELECT hm.role
    INTO account_role
  FROM public.household_members AS hm
  WHERE hm.household_id = NEW.household_id
    AND hm.user_id = actor_id;

  IF account_role = 'owner' THEN
    NEW.remitente := 'genesys';
  ELSIF account_role = 'member' THEN
    NEW.remitente := 'clara';
  ELSE
    RAISE EXCEPTION 'Perfil no autorizado para el chat familiar'
      USING ERRCODE = '42501';
  END IF;

  NEW.created_by := actor_id;
  RETURN NEW;
END;
$function$;

REVOKE ALL ON FUNCTION private.enforce_chat_sender_from_auth() FROM PUBLIC, anon, authenticated;