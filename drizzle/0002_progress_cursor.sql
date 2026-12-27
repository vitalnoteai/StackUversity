ALTER TABLE progress ADD COLUMN seq INTEGER NOT NULL DEFAULT 0;
UPDATE progress SET seq=rowid WHERE item NOT LIKE 'ops.%';
CREATE INDEX progress_after ON progress(owner,seq);
