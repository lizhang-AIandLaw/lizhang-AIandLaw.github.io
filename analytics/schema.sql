-- A visit is a page view. No visitor or browser identifier is persisted.
CREATE TABLE IF NOT EXISTS totals (
  country TEXT NOT NULL,
  page TEXT NOT NULL,
  kind TEXT NOT NULL,
  views INTEGER NOT NULL,
  first_seen INTEGER NOT NULL,
  last_seen INTEGER NOT NULL,
  PRIMARY KEY (country, page, kind)
) WITHOUT ROWID;

CREATE TABLE IF NOT EXISTS hourly (
  hour INTEGER NOT NULL,
  kind TEXT NOT NULL,
  views INTEGER NOT NULL,
  PRIMARY KEY (hour, kind)
) WITHOUT ROWID;

CREATE TABLE IF NOT EXISTS recent (
  id INTEGER PRIMARY KEY,
  seen INTEGER NOT NULL,
  country TEXT NOT NULL,
  page TEXT NOT NULL,
  kind TEXT NOT NULL
);
