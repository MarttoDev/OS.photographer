-- Background photo shown on hover in /gallery, editable from the admin panel.
-- NULL = no background. ON DELETE SET NULL clears it if the photo is removed.

ALTER TABLE categories ADD COLUMN gallery_photo_id TEXT REFERENCES photos(id) ON DELETE SET NULL;

-- Initial values: the photos the gallery used to hardcode.
UPDATE categories SET gallery_photo_id = (SELECT id FROM photos WHERE storage_key = 'sessions/condy/133.webp') WHERE slug = 'commissions';
UPDATE categories SET gallery_photo_id = (SELECT id FROM photos WHERE storage_key = 'sessions/new-balance/45.webp') WHERE slug = 'fashion';
UPDATE categories SET gallery_photo_id = (SELECT id FROM photos WHERE storage_key = 'sessions/20s/20.webp') WHERE slug = 'playground';
UPDATE categories SET gallery_photo_id = (SELECT id FROM photos WHERE storage_key = 'sessions/editorial/28.webp') WHERE slug = 'editorial';
