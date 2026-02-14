use rusqlite::{Connection, Result};
use std::path::PathBuf;
use std::sync::Mutex;

pub struct Database {
    pub conn: Mutex<Connection>,
}

impl Database {
    pub fn new(app_dir: PathBuf) -> Result<Self> {
        std::fs::create_dir_all(&app_dir).ok();
        let db_path = app_dir.join("silver_journal.db");
        let conn = Connection::open(db_path)?;
        conn.execute_batch("PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON;")?;
        let db = Database { conn: Mutex::new(conn) };
        db.initialize()?;
        Ok(db)
    }

    fn initialize(&self) -> Result<()> {
        let conn = self.conn.lock().unwrap();

        conn.execute_batch("
            CREATE TABLE IF NOT EXISTS meta (
                key   TEXT PRIMARY KEY,
                value TEXT
            );
        ")?;

        let version: i32 = conn
            .query_row("SELECT value FROM meta WHERE key = 'schema_version'", [], |r| r.get::<_, String>(0))
            .map(|v| v.parse().unwrap_or(0))
            .unwrap_or(0);

        if version < 1 {
            conn.execute_batch("
                CREATE TABLE IF NOT EXISTS cameras (
                    id         INTEGER PRIMARY KEY AUTOINCREMENT,
                    name       TEXT NOT NULL,
                    type       TEXT DEFAULT '',
                    notes      TEXT DEFAULT '',
                    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
                );

                CREATE TABLE IF NOT EXISTS lenses (
                    id           INTEGER PRIMARY KEY AUTOINCREMENT,
                    name         TEXT NOT NULL,
                    focal_length TEXT DEFAULT '',
                    max_aperture TEXT DEFAULT '',
                    notes        TEXT DEFAULT '',
                    created_at   DATETIME DEFAULT CURRENT_TIMESTAMP
                );

                CREATE TABLE IF NOT EXISTS film_stocks (
                    id           INTEGER PRIMARY KEY AUTOINCREMENT,
                    name         TEXT NOT NULL,
                    manufacturer TEXT DEFAULT '',
                    iso          INTEGER,
                    type         TEXT DEFAULT '',
                    format       TEXT DEFAULT '',
                    notes        TEXT DEFAULT '',
                    created_at   DATETIME DEFAULT CURRENT_TIMESTAMP
                );

                CREATE TABLE IF NOT EXISTS developers (
                    id             INTEGER PRIMARY KEY AUTOINCREMENT,
                    name           TEXT NOT NULL,
                    manufacturer   TEXT DEFAULT '',
                    type           TEXT DEFAULT '',
                    stock_dilution TEXT DEFAULT '',
                    notes          TEXT DEFAULT '',
                    created_at     DATETIME DEFAULT CURRENT_TIMESTAMP
                );

                CREATE TABLE IF NOT EXISTS dev_sessions (
                    id               INTEGER PRIMARY KEY AUTOINCREMENT,
                    date             DATE NOT NULL,
                    film_stock_id    INTEGER REFERENCES film_stocks(id),
                    camera_id        INTEGER REFERENCES cameras(id),
                    lens_id          INTEGER REFERENCES lenses(id),
                    developer_id     INTEGER REFERENCES developers(id),
                    roll_number      TEXT DEFAULT '',
                    roll_title       TEXT DEFAULT '',
                    dilution         TEXT DEFAULT '',
                    target_time      TEXT DEFAULT '',
                    target_temp      REAL,
                    target_iso       INTEGER,
                    push_pull        TEXT DEFAULT '',
                    agitation        TEXT DEFAULT '',
                    prewash          TEXT DEFAULT '',
                    actual_time      TEXT DEFAULT '',
                    actual_temp      REAL,
                    temp_notes       TEXT DEFAULT '',
                    stop_bath        TEXT DEFAULT '',
                    fixer            TEXT DEFAULT '',
                    wash_method      TEXT DEFAULT '',
                    wetting_agent    TEXT DEFAULT '',
                    rating           INTEGER,
                    contrast         TEXT DEFAULT '',
                    grain            TEXT DEFAULT '',
                    shadow_detail    TEXT DEFAULT '',
                    highlight_detail TEXT DEFAULT '',
                    sharpness        TEXT DEFAULT '',
                    tonality         TEXT DEFAULT '',
                    overall_notes    TEXT DEFAULT '',
                    next_time        TEXT DEFAULT '',
                    created_at       DATETIME DEFAULT CURRENT_TIMESTAMP,
                    updated_at       DATETIME DEFAULT CURRENT_TIMESTAMP
                );

                CREATE TABLE IF NOT EXISTS tags (
                    id   INTEGER PRIMARY KEY AUTOINCREMENT,
                    name TEXT NOT NULL UNIQUE
                );

                CREATE TABLE IF NOT EXISTS session_tags (
                    session_id INTEGER REFERENCES dev_sessions(id) ON DELETE CASCADE,
                    tag_id     INTEGER REFERENCES tags(id) ON DELETE CASCADE,
                    PRIMARY KEY (session_id, tag_id)
                );

                CREATE INDEX IF NOT EXISTS idx_sessions_film ON dev_sessions(film_stock_id);
                CREATE INDEX IF NOT EXISTS idx_sessions_dev ON dev_sessions(developer_id);
                CREATE INDEX IF NOT EXISTS idx_sessions_camera ON dev_sessions(camera_id);
                CREATE INDEX IF NOT EXISTS idx_sessions_date ON dev_sessions(date);
                CREATE INDEX IF NOT EXISTS idx_sessions_rating ON dev_sessions(rating);
                CREATE INDEX IF NOT EXISTS idx_film_name ON film_stocks(name);
                CREATE INDEX IF NOT EXISTS idx_dev_name ON developers(name);

                INSERT OR REPLACE INTO meta (key, value) VALUES ('schema_version', '1');
            ")?;
        }

        Ok(())
    }
}
