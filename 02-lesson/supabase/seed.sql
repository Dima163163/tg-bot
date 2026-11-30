-- Local development only. Never use these credentials in a hosted project.
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, email_change, email_change_token_new, recovery_token
) values (
  '00000000-0000-0000-0000-000000000000',
  '00000000-0000-0000-0000-000000000001', 'authenticated', 'authenticated',
  'operator@example.test', extensions.crypt('local-test-password', extensions.gen_salt('bf')),
  now(), '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', ''
) on conflict (id) do nothing;

insert into auth.identities (id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at)
values (
  '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001',
  '{"sub":"00000000-0000-0000-0000-000000000001","email":"operator@example.test","email_verified":true}',
  'email', '00000000-0000-0000-0000-000000000001', now(), now(), now()
) on conflict (provider_id, provider) do nothing;

insert into public.panel_operators (user_id)
values ('00000000-0000-0000-0000-000000000001')
on conflict (user_id) do nothing;

-- Synthetic conversations for local UI tests. Telegram IDs and update IDs are reserved for these fixtures.
insert into public.clients (user_telegram_id, first_name, last_name, last_message_at)
values
  ('e2e-client-anna', 'E2E Анна', 'Тестова', '2026-01-02 12:00:00'),
  ('e2e-client-boris', 'E2E Борис', 'Тестов', '2026-01-03 12:00:00')
on conflict (user_telegram_id) do nothing;

insert into public.messages (telegram_update_id, client_id, created_at, author, body, messenger_user_id, messenger_type)
select fixture.update_id, clients.id, fixture.created_at::timestamptz, fixture.author, fixture.body,
       fixture.telegram_id, fixture.messenger_type
from (values
  (900000000000001::bigint, 'e2e-client-anna', '2026-01-02 11:00:00+00', 'anna_test', 'E2E Анна: здравствуйте', 'telegram'),
  (900000000000002::bigint, 'e2e-client-anna', '2026-01-02 12:00:00+00', 'bot', 'E2E Анна: ответ бота', 'telegram_bot'),
  (900000000000003::bigint, 'e2e-client-boris', '2026-01-03 11:00:00+00', 'boris_test', 'E2E Борис: вопрос', 'telegram'),
  (900000000000004::bigint, 'e2e-client-boris', '2026-01-03 12:00:00+00', 'bot', 'E2E Борис: ответ бота', 'telegram_bot')
) as fixture(update_id, telegram_id, created_at, author, body, messenger_type)
join public.clients on clients.user_telegram_id = fixture.telegram_id
on conflict (telegram_update_id) do nothing;
