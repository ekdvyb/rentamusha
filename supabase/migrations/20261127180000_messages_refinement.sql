-- Messaging refinements: faster unread checks and complete Realtime payloads.
-- Also allow the agent role used by the admin role tool.

create index if not exists messages_unread_idx
  on public.messages (conversation_id, sender_id, read_at);

alter table public.messages replica identity full;
alter table public.conversations replica identity full;

do $$
begin
  alter type public.user_role add value if not exists 'agent';
exception
  when duplicate_object then null;
end $$;
