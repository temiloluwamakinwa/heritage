-- One story per recording. If the reply to a save is lost, the app's retry now
-- finds the first copy instead of creating a second one. Typed stories have no
-- audio_path; NULLs do not collide, so they are unaffected.
create unique index if not exists stories_audio_path_key on public.stories (audio_path);
