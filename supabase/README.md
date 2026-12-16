# Supabase: estado de seguridad y migraciones

Última revisión: 16 de diciembre de 2026.

## Proyecto conectado

- Proyecto de producción: `xwcykutgtxwgrmrmtgsy`
- Región: `eu-west-2`
- La aplicación debe utilizar el cliente compartido que crea `index.html`. Ningún módulo debe inicializar otro cliente ni contener una URL alternativa.

## Migraciones registradas en producción

La base de datos registra, en este orden, las siguientes migraciones:

1. `20261216133907_secure_household_data_access`
2. `20261216133950_move_household_rls_helper_to_private`
3. `20261216134100_enforce_chat_sender_from_auth`
4. `20261216134347_add_household_fk_indexes`
5. `20261216142313_least_privilege_household_tables`
6. `20261216152533_chat_sender_uses_household_role`

El repositorio incluye ahora el script exacto de la última migración de chat registrada en producción: `20261216152533_chat_sender_uses_household_role.sql`. Se ha versionado para que el historial de código refleje lo que ya está aplicado; **no se ha vuelto a ejecutar**. Los scripts de las cinco migraciones anteriores aún deben recuperarse del historial original antes de intentar reconstruir una secuencia completa. No se deben inventar ni volver a ejecutar migraciones ya aplicadas.

## Reglas de seguridad verificadas

- RLS está habilitado en `app_records`, `household_members`, `households` y `mensajes_internos`.
- Las tablas no conceden privilegios de acceso a `anon`.
- Las lecturas de registros requieren sesión autenticada y pertenencia al hogar.
- Los registros `personal` quedan limitados a su `user_id`; los de alcance `shared` solo se comparten dentro del hogar.
- Las escrituras en `app_records` requieren que `user_id = auth.uid()`.
- El chat requiere pertenencia al hogar; el trigger de base de datos establece el autor a partir de `auth.uid()` y el remitente a partir del rol registrado en `household_members`.
- Las funciones auxiliares sensibles están en el esquema `private`, con `search_path` fijado y permisos limitados.
- No se debe conceder acceso a `anon` para resolver errores de sincronización. Los módulos deben esperar a que exista sesión.

## Migración antigua del ZIP

El archivo `20261216133000_household_data_security.sql` que acompañaba al ZIP no aparece en el historial aplicado de producción. Además, su trigger antiguo identificaba a las personas mediante correos electrónicos codificados, mientras que la versión desplegada utiliza los roles de `household_members`. Por seguridad, no se debe ejecutar ni incorporar como migración aplicada. La versión de producción comprobada es la registrada arriba.

## Advertencia de Authentication (limitación del plan)

El asesor de seguridad de Supabase mantiene una única advertencia: está desactivada la protección frente a contraseñas filtradas (comprobación con Have I Been Pwned).

La organización de este proyecto está en el plan **Free**. La documentación oficial de Supabase indica que esta función solo está disponible en **Pro o superior**. Por tanto, no se puede activar en el plan actual desde el panel ni desde estas herramientas. No se ha iniciado ninguna actualización de plan ni se ha generado ningún coste. Solo tendría sentido valorar un cambio de plan si Genesys y Clara lo aprueban expresamente.

Documentación: https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection
