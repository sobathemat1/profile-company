-- SobatHemat.id — Supabase Storage Bucket for CMS Media (WebP images)

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'media',
  'media',
  true,
  5242880, -- 5 MB
  array['image/webp', 'image/png', 'image/jpeg', 'image/svg+xml']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Public read access for media bucket
create policy "media_public_read"
on storage.objects for select
using (bucket_id = 'media');

-- Active staff (Admin & Editor) can upload, update, and delete media
create policy "media_staff_insert"
on storage.objects for insert
with check (bucket_id = 'media' and public.is_active_staff());

create policy "media_staff_update"
on storage.objects for update
using (bucket_id = 'media' and public.is_active_staff())
with check (bucket_id = 'media' and public.is_active_staff());

create policy "media_staff_delete"
on storage.objects for delete
using (bucket_id = 'media' and public.is_active_staff());
