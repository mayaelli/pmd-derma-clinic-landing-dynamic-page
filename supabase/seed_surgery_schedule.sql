-- ── 1. CREATE TABLE ──────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS surgery_schedule (
  id          UUID         DEFAULT gen_random_uuid() PRIMARY KEY,
  title       TEXT         NOT NULL,
  event_date  DATE         NOT NULL,
  event_time  TEXT         NOT NULL DEFAULT '09:00 AM',
  type        TEXT         NOT NULL DEFAULT 'surgery',
  created_at  TIMESTAMPTZ  DEFAULT NOW()
);

ALTER TABLE surgery_schedule ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read" ON surgery_schedule;
CREATE POLICY "Public read" ON surgery_schedule FOR SELECT USING (true);


-- ── 2. SEED: December 2026 ───────────────────────────────────────────────────
INSERT INTO surgery_schedule (title, event_date, event_time) VALUES

-- Dec 1 (Tue)
  ('Skin Tag Excision — Multiple Sites',          '2026-12-01', '08:30 AM'),
  ('Intralesional Triamcinolone Injection',        '2026-12-01', '10:30 AM'),

-- Dec 2 (Wed)
  ('Cryotherapy — Plantar Wart Ablation',         '2026-12-02', '09:00 AM'),

-- Dec 3 (Thu)
  ('Mole Excision — Compound Nevus',              '2026-12-03', '08:00 AM'),
  ('Sebaceous Cyst Removal — Neck',               '2026-12-03', '10:00 AM'),
  ('Keloid Excision — Post-Ear Piercing',         '2026-12-03', '01:00 PM'),

-- Dec 4 (Fri)
  ('Lipoma Excision — Upper Back',                '2026-12-04', '09:00 AM'),
  ('Punch Excision — Ice Pick Acne Scar',         '2026-12-04', '11:00 AM'),

-- Dec 5 (Sat)
  ('Incision & Drainage — Furuncle',              '2026-12-05', '08:30 AM'),
  ('Dermabrasion — Post-Acne Scar Revision',      '2026-12-05', '10:30 AM'),

-- Dec 8 (Tue)
  ('Full-Thickness Skin Graft — Wound Coverage',  '2026-12-08', '08:00 AM'),
  ('Canthoplasty — Lower Eyelid',                 '2026-12-08', '01:30 PM'),

-- Dec 9 (Wed)
  ('Chemical Peel — TCA Deep Resurfacing',        '2026-12-09', '09:30 AM'),

-- Dec 10 (Thu)
  ('Excision — Dermatofibroma Left Arm',          '2026-12-10', '08:00 AM'),
  ('Cryotherapy — Seborrheic Keratosis',          '2026-12-10', '10:00 AM'),
  ('Intralesional Bleomycin — Wart',              '2026-12-10', '11:30 AM'),

-- Dec 11 (Fri)
  ('Milia Extraction — Periorbital',              '2026-12-11', '09:00 AM'),
  ('Lipoma Excision — Right Forearm',             '2026-12-11', '11:00 AM'),

-- Dec 12 (Sat)
  ('Skin Tag Excision — Axillary',                '2026-12-12', '08:30 AM'),
  ('Keloid Steroid Injection Series',             '2026-12-12', '10:00 AM'),

-- Dec 15 (Tue)
  ('Sebaceous Cyst Removal — Scalp',              '2026-12-15', '08:00 AM'),
  ('Mole Excision — Dysplastic Nevus',            '2026-12-15', '10:00 AM'),
  ('Punch Excision — Rolling Scar',               '2026-12-15', '01:00 PM'),

-- Dec 16 (Wed)
  ('Dermabrasion — Rhinophyma Reduction',         '2026-12-16', '09:00 AM'),

-- Dec 17 (Thu)
  ('Incision & Drainage — Abscess',               '2026-12-17', '08:00 AM'),
  ('Chemical Peel — Glycolic Resurfacing',        '2026-12-17', '10:30 AM'),
  ('Cryotherapy — Actinic Keratosis',             '2026-12-17', '12:00 PM'),

-- Dec 18 (Fri)
  ('Excision — Epidermoid Cyst Right Shoulder',   '2026-12-18', '09:00 AM'),
  ('Intralesional Corticosteroid — Keloid',       '2026-12-18', '11:00 AM'),

-- Dec 19 (Sat)
  ('Lipoma Excision — Posterior Neck',            '2026-12-19', '08:30 AM'),
  ('Skin Tag Removal — Groin Multiple',           '2026-12-19', '10:30 AM'),

-- Dec 22 (Tue)
  ('Full-Thickness Skin Graft — Leg Ulcer',       '2026-12-22', '07:30 AM'),
  ('Mole Excision — Giant Congenital Nevus',      '2026-12-22', '10:00 AM'),
  ('Keloid Excision — Sternal',                   '2026-12-22', '01:30 PM'),

-- Dec 23 (Wed)
  ('Cryotherapy — Condyloma Acuminata',           '2026-12-23', '09:00 AM'),
  ('Punch Excision — Boxcar Scar',                '2026-12-23', '11:00 AM'),

-- Dec 26 (Sat)
  ('Dermabrasion — Traumatic Tattoo Removal',     '2026-12-26', '09:00 AM'),
  ('Sebaceous Cyst Removal — Chest',              '2026-12-26', '11:00 AM'),

-- Dec 29 (Tue)
  ('Excision — Melanocytic Nevus Left Leg',       '2026-12-29', '08:00 AM'),
  ('Incision & Drainage — Pilonidal Cyst',        '2026-12-29', '10:00 AM'),
  ('Chemical Peel — Jessner Solution',            '2026-12-29', '12:00 PM'),

-- Dec 30 (Wed)
  ('Lipoma Excision — Bilateral Flanks',          '2026-12-30', '09:00 AM'),
  ('Cryotherapy — Molluscum Contagiosum',         '2026-12-30', '11:00 AM');


-- ── 3. VERIFY (should return 20 rows) ────────────────────────────────────────
SELECT event_date, COUNT(*) AS procedures
FROM surgery_schedule
WHERE event_date BETWEEN '2026-12-01' AND '2026-12-31'
GROUP BY event_date
ORDER BY event_date;
