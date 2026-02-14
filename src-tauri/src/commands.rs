use crate::db::Database;
use rusqlite::params;
use serde::{Deserialize, Serialize};
use tauri::State;

// ─── Shared types ──────────────────────────────────────────────

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct Camera {
    pub id: Option<i64>,
    pub name: String,
    #[serde(default)] pub r#type: String,
    #[serde(default)] pub notes: String,
    #[serde(default)] pub created_at: String,
    #[serde(default)] pub session_count: Option<i64>,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct Lens {
    pub id: Option<i64>,
    pub name: String,
    #[serde(default)] pub focal_length: String,
    #[serde(default)] pub max_aperture: String,
    #[serde(default)] pub notes: String,
    #[serde(default)] pub created_at: String,
    #[serde(default)] pub session_count: Option<i64>,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct FilmStock {
    pub id: Option<i64>,
    pub name: String,
    #[serde(default)] pub manufacturer: String,
    pub iso: Option<i64>,
    #[serde(default)] pub r#type: String,
    #[serde(default)] pub format: String,
    #[serde(default)] pub notes: String,
    #[serde(default)] pub created_at: String,
    #[serde(default)] pub session_count: Option<i64>,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct Developer {
    pub id: Option<i64>,
    pub name: String,
    #[serde(default)] pub manufacturer: String,
    #[serde(default)] pub r#type: String,
    #[serde(default)] pub stock_dilution: String,
    #[serde(default)] pub notes: String,
    #[serde(default)] pub created_at: String,
    #[serde(default)] pub session_count: Option<i64>,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct Tag {
    pub id: Option<i64>,
    pub name: String,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct DevSession {
    pub id: Option<i64>,
    pub date: String,
    pub film_stock_id: Option<i64>,
    pub camera_id: Option<i64>,
    pub lens_id: Option<i64>,
    pub developer_id: Option<i64>,
    #[serde(default)] pub roll_number: String,
    #[serde(default)] pub roll_title: String,
    #[serde(default)] pub dilution: String,
    #[serde(default)] pub target_time: String,
    pub target_temp: Option<f64>,
    pub target_iso: Option<i64>,
    #[serde(default)] pub push_pull: String,
    #[serde(default)] pub agitation: String,
    #[serde(default)] pub prewash: String,
    #[serde(default)] pub actual_time: String,
    pub actual_temp: Option<f64>,
    #[serde(default)] pub temp_notes: String,
    #[serde(default)] pub stop_bath: String,
    #[serde(default)] pub fixer: String,
    #[serde(default)] pub wash_method: String,
    #[serde(default)] pub wetting_agent: String,
    pub rating: Option<i64>,
    #[serde(default)] pub contrast: String,
    #[serde(default)] pub grain: String,
    #[serde(default)] pub shadow_detail: String,
    #[serde(default)] pub highlight_detail: String,
    #[serde(default)] pub sharpness: String,
    #[serde(default)] pub tonality: String,
    #[serde(default)] pub overall_notes: String,
    #[serde(default)] pub next_time: String,
    #[serde(default)] pub created_at: String,
    #[serde(default)] pub updated_at: String,
    #[serde(default)] pub film_stock_name: Option<String>,
    #[serde(default)] pub developer_name: Option<String>,
    #[serde(default)] pub camera_name: Option<String>,
    #[serde(default)] pub lens_name: Option<String>,
    #[serde(default)] pub tags: Option<Vec<Tag>>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct SessionFilters {
    pub film_stock_id: Option<i64>,
    pub developer_id: Option<i64>,
    pub camera_id: Option<i64>,
    pub dilution: Option<String>,
    pub push_pull: Option<String>,
    pub min_rating: Option<i64>,
    pub date_from: Option<String>,
    pub date_to: Option<String>,
    pub tag_id: Option<i64>,
    pub search: Option<String>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct SessionStats {
    pub total_sessions: i64,
    pub total_rolls: i64,
    pub avg_rating: Option<f64>,
    pub most_used_film: String,
    pub most_used_developer: String,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct ComboStats {
    pub film_stock_name: String,
    pub developer_name: String,
    pub count: i64,
    pub avg_rating: Option<f64>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct RatingAggregate {
    pub name: String,
    pub count: i64,
    pub avg_rating: Option<f64>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct MonthCount {
    pub month: String,
    pub count: i64,
}

// ─── Camera commands ───────────────────────────────────────────

#[tauri::command]
pub fn create_camera(db: State<'_, Database>, data: Camera) -> Result<i64, String> {
    let conn = db.conn.lock().unwrap();
    conn.execute(
        "INSERT INTO cameras (name, type, notes) VALUES (?1, ?2, ?3)",
        params![data.name, data.r#type, data.notes],
    ).map_err(|e| e.to_string())?;
    Ok(conn.last_insert_rowid())
}

#[tauri::command]
pub fn get_cameras(db: State<'_, Database>) -> Result<Vec<Camera>, String> {
    let conn = db.conn.lock().unwrap();
    let mut stmt = conn.prepare(
        "SELECT c.id, c.name, c.type, c.notes, c.created_at,
                (SELECT COUNT(*) FROM dev_sessions WHERE camera_id = c.id) as session_count
         FROM cameras c ORDER BY c.name"
    ).map_err(|e| e.to_string())?;
    let rows = stmt.query_map([], |row| {
        Ok(Camera {
            id: row.get(0)?,
            name: row.get(1)?,
            r#type: row.get::<_, Option<String>>(2)?.unwrap_or_default(),
            notes: row.get::<_, Option<String>>(3)?.unwrap_or_default(),
            created_at: row.get::<_, Option<String>>(4)?.unwrap_or_default(),
            session_count: row.get(5)?,
        })
    }).map_err(|e| e.to_string())?;
    rows.collect::<Result<Vec<_>, _>>().map_err(|e| e.to_string())
}

#[tauri::command]
pub fn update_camera(db: State<'_, Database>, data: Camera) -> Result<(), String> {
    let conn = db.conn.lock().unwrap();
    conn.execute(
        "UPDATE cameras SET name=?1, type=?2, notes=?3 WHERE id=?4",
        params![data.name, data.r#type, data.notes, data.id],
    ).map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
pub fn delete_camera(db: State<'_, Database>, id: i64) -> Result<(), String> {
    let conn = db.conn.lock().unwrap();
    conn.execute("UPDATE dev_sessions SET camera_id = NULL WHERE camera_id = ?1", params![id])
        .map_err(|e| e.to_string())?;
    conn.execute("DELETE FROM cameras WHERE id = ?1", params![id])
        .map_err(|e| e.to_string())?;
    Ok(())
}

// ─── Lens commands ─────────────────────────────────────────────

#[tauri::command]
pub fn create_lens(db: State<'_, Database>, data: Lens) -> Result<i64, String> {
    let conn = db.conn.lock().unwrap();
    conn.execute(
        "INSERT INTO lenses (name, focal_length, max_aperture, notes) VALUES (?1, ?2, ?3, ?4)",
        params![data.name, data.focal_length, data.max_aperture, data.notes],
    ).map_err(|e| e.to_string())?;
    Ok(conn.last_insert_rowid())
}

#[tauri::command]
pub fn get_lenses(db: State<'_, Database>) -> Result<Vec<Lens>, String> {
    let conn = db.conn.lock().unwrap();
    let mut stmt = conn.prepare(
        "SELECT l.id, l.name, l.focal_length, l.max_aperture, l.notes, l.created_at,
                (SELECT COUNT(*) FROM dev_sessions WHERE lens_id = l.id) as session_count
         FROM lenses l ORDER BY l.name"
    ).map_err(|e| e.to_string())?;
    let rows = stmt.query_map([], |row| {
        Ok(Lens {
            id: row.get(0)?,
            name: row.get(1)?,
            focal_length: row.get::<_, Option<String>>(2)?.unwrap_or_default(),
            max_aperture: row.get::<_, Option<String>>(3)?.unwrap_or_default(),
            notes: row.get::<_, Option<String>>(4)?.unwrap_or_default(),
            created_at: row.get::<_, Option<String>>(5)?.unwrap_or_default(),
            session_count: row.get(6)?,
        })
    }).map_err(|e| e.to_string())?;
    rows.collect::<Result<Vec<_>, _>>().map_err(|e| e.to_string())
}

#[tauri::command]
pub fn update_lens(db: State<'_, Database>, data: Lens) -> Result<(), String> {
    let conn = db.conn.lock().unwrap();
    conn.execute(
        "UPDATE lenses SET name=?1, focal_length=?2, max_aperture=?3, notes=?4 WHERE id=?5",
        params![data.name, data.focal_length, data.max_aperture, data.notes, data.id],
    ).map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
pub fn delete_lens(db: State<'_, Database>, id: i64) -> Result<(), String> {
    let conn = db.conn.lock().unwrap();
    conn.execute("UPDATE dev_sessions SET lens_id = NULL WHERE lens_id = ?1", params![id])
        .map_err(|e| e.to_string())?;
    conn.execute("DELETE FROM lenses WHERE id = ?1", params![id])
        .map_err(|e| e.to_string())?;
    Ok(())
}

// ─── Film Stock commands ───────────────────────────────────────

#[tauri::command]
pub fn create_film_stock(db: State<'_, Database>, data: FilmStock) -> Result<i64, String> {
    let conn = db.conn.lock().unwrap();
    conn.execute(
        "INSERT INTO film_stocks (name, manufacturer, iso, type, format, notes) VALUES (?1, ?2, ?3, ?4, ?5, ?6)",
        params![data.name, data.manufacturer, data.iso, data.r#type, data.format, data.notes],
    ).map_err(|e| e.to_string())?;
    Ok(conn.last_insert_rowid())
}

#[tauri::command]
pub fn get_film_stocks(db: State<'_, Database>) -> Result<Vec<FilmStock>, String> {
    let conn = db.conn.lock().unwrap();
    let mut stmt = conn.prepare(
        "SELECT f.id, f.name, f.manufacturer, f.iso, f.type, f.format, f.notes, f.created_at,
                (SELECT COUNT(*) FROM dev_sessions WHERE film_stock_id = f.id) as session_count
         FROM film_stocks f ORDER BY f.name"
    ).map_err(|e| e.to_string())?;
    let rows = stmt.query_map([], |row| {
        Ok(FilmStock {
            id: row.get(0)?,
            name: row.get(1)?,
            manufacturer: row.get::<_, Option<String>>(2)?.unwrap_or_default(),
            iso: row.get(3)?,
            r#type: row.get::<_, Option<String>>(4)?.unwrap_or_default(),
            format: row.get::<_, Option<String>>(5)?.unwrap_or_default(),
            notes: row.get::<_, Option<String>>(6)?.unwrap_or_default(),
            created_at: row.get::<_, Option<String>>(7)?.unwrap_or_default(),
            session_count: row.get(8)?,
        })
    }).map_err(|e| e.to_string())?;
    rows.collect::<Result<Vec<_>, _>>().map_err(|e| e.to_string())
}

#[tauri::command]
pub fn update_film_stock(db: State<'_, Database>, data: FilmStock) -> Result<(), String> {
    let conn = db.conn.lock().unwrap();
    conn.execute(
        "UPDATE film_stocks SET name=?1, manufacturer=?2, iso=?3, type=?4, format=?5, notes=?6 WHERE id=?7",
        params![data.name, data.manufacturer, data.iso, data.r#type, data.format, data.notes, data.id],
    ).map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
pub fn delete_film_stock(db: State<'_, Database>, id: i64) -> Result<(), String> {
    let conn = db.conn.lock().unwrap();
    conn.execute("UPDATE dev_sessions SET film_stock_id = NULL WHERE film_stock_id = ?1", params![id])
        .map_err(|e| e.to_string())?;
    conn.execute("DELETE FROM film_stocks WHERE id = ?1", params![id])
        .map_err(|e| e.to_string())?;
    Ok(())
}

// ─── Developer commands ────────────────────────────────────────

#[tauri::command]
pub fn create_developer(db: State<'_, Database>, data: Developer) -> Result<i64, String> {
    let conn = db.conn.lock().unwrap();
    conn.execute(
        "INSERT INTO developers (name, manufacturer, type, stock_dilution, notes) VALUES (?1, ?2, ?3, ?4, ?5)",
        params![data.name, data.manufacturer, data.r#type, data.stock_dilution, data.notes],
    ).map_err(|e| e.to_string())?;
    Ok(conn.last_insert_rowid())
}

#[tauri::command]
pub fn get_developers(db: State<'_, Database>) -> Result<Vec<Developer>, String> {
    let conn = db.conn.lock().unwrap();
    let mut stmt = conn.prepare(
        "SELECT d.id, d.name, d.manufacturer, d.type, d.stock_dilution, d.notes, d.created_at,
                (SELECT COUNT(*) FROM dev_sessions WHERE developer_id = d.id) as session_count
         FROM developers d ORDER BY d.name"
    ).map_err(|e| e.to_string())?;
    let rows = stmt.query_map([], |row| {
        Ok(Developer {
            id: row.get(0)?,
            name: row.get(1)?,
            manufacturer: row.get::<_, Option<String>>(2)?.unwrap_or_default(),
            r#type: row.get::<_, Option<String>>(3)?.unwrap_or_default(),
            stock_dilution: row.get::<_, Option<String>>(4)?.unwrap_or_default(),
            notes: row.get::<_, Option<String>>(5)?.unwrap_or_default(),
            created_at: row.get::<_, Option<String>>(6)?.unwrap_or_default(),
            session_count: row.get(7)?,
        })
    }).map_err(|e| e.to_string())?;
    rows.collect::<Result<Vec<_>, _>>().map_err(|e| e.to_string())
}

#[tauri::command]
pub fn update_developer(db: State<'_, Database>, data: Developer) -> Result<(), String> {
    let conn = db.conn.lock().unwrap();
    conn.execute(
        "UPDATE developers SET name=?1, manufacturer=?2, type=?3, stock_dilution=?4, notes=?5 WHERE id=?6",
        params![data.name, data.manufacturer, data.r#type, data.stock_dilution, data.notes, data.id],
    ).map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
pub fn delete_developer(db: State<'_, Database>, id: i64) -> Result<(), String> {
    let conn = db.conn.lock().unwrap();
    conn.execute("UPDATE dev_sessions SET developer_id = NULL WHERE developer_id = ?1", params![id])
        .map_err(|e| e.to_string())?;
    conn.execute("DELETE FROM developers WHERE id = ?1", params![id])
        .map_err(|e| e.to_string())?;
    Ok(())
}

// ─── Session commands ──────────────────────────────────────────

const SESSION_SELECT: &str = "
    SELECT s.id, s.date, s.film_stock_id, s.camera_id, s.lens_id, s.developer_id,
           s.roll_number, s.roll_title, s.dilution, s.target_time, s.target_temp,
           s.target_iso, s.push_pull, s.agitation, s.prewash,
           s.actual_time, s.actual_temp, s.temp_notes, s.stop_bath, s.fixer,
           s.wash_method, s.wetting_agent,
           s.rating, s.contrast, s.grain, s.shadow_detail, s.highlight_detail,
           s.sharpness, s.tonality, s.overall_notes, s.next_time,
           s.created_at, s.updated_at,
           f.name as film_stock_name, d.name as developer_name,
           c.name as camera_name, l.name as lens_name
    FROM dev_sessions s
    LEFT JOIN film_stocks f ON s.film_stock_id = f.id
    LEFT JOIN developers d ON s.developer_id = d.id
    LEFT JOIN cameras c ON s.camera_id = c.id
    LEFT JOIN lenses l ON s.lens_id = l.id
";

fn row_to_session(row: &rusqlite::Row) -> rusqlite::Result<DevSession> {
    Ok(DevSession {
        id: row.get(0)?,
        date: row.get::<_, Option<String>>(1)?.unwrap_or_default(),
        film_stock_id: row.get(2)?,
        camera_id: row.get(3)?,
        lens_id: row.get(4)?,
        developer_id: row.get(5)?,
        roll_number: row.get::<_, Option<String>>(6)?.unwrap_or_default(),
        roll_title: row.get::<_, Option<String>>(7)?.unwrap_or_default(),
        dilution: row.get::<_, Option<String>>(8)?.unwrap_or_default(),
        target_time: row.get::<_, Option<String>>(9)?.unwrap_or_default(),
        target_temp: row.get(10)?,
        target_iso: row.get(11)?,
        push_pull: row.get::<_, Option<String>>(12)?.unwrap_or_default(),
        agitation: row.get::<_, Option<String>>(13)?.unwrap_or_default(),
        prewash: row.get::<_, Option<String>>(14)?.unwrap_or_default(),
        actual_time: row.get::<_, Option<String>>(15)?.unwrap_or_default(),
        actual_temp: row.get(16)?,
        temp_notes: row.get::<_, Option<String>>(17)?.unwrap_or_default(),
        stop_bath: row.get::<_, Option<String>>(18)?.unwrap_or_default(),
        fixer: row.get::<_, Option<String>>(19)?.unwrap_or_default(),
        wash_method: row.get::<_, Option<String>>(20)?.unwrap_or_default(),
        wetting_agent: row.get::<_, Option<String>>(21)?.unwrap_or_default(),
        rating: row.get(22)?,
        contrast: row.get::<_, Option<String>>(23)?.unwrap_or_default(),
        grain: row.get::<_, Option<String>>(24)?.unwrap_or_default(),
        shadow_detail: row.get::<_, Option<String>>(25)?.unwrap_or_default(),
        highlight_detail: row.get::<_, Option<String>>(26)?.unwrap_or_default(),
        sharpness: row.get::<_, Option<String>>(27)?.unwrap_or_default(),
        tonality: row.get::<_, Option<String>>(28)?.unwrap_or_default(),
        overall_notes: row.get::<_, Option<String>>(29)?.unwrap_or_default(),
        next_time: row.get::<_, Option<String>>(30)?.unwrap_or_default(),
        created_at: row.get::<_, Option<String>>(31)?.unwrap_or_default(),
        updated_at: row.get::<_, Option<String>>(32)?.unwrap_or_default(),
        film_stock_name: row.get(33)?,
        developer_name: row.get(34)?,
        camera_name: row.get(35)?,
        lens_name: row.get(36)?,
        tags: None,
    })
}

fn load_tags_for_session(conn: &rusqlite::Connection, session_id: i64) -> Vec<Tag> {
    let mut stmt = conn.prepare(
        "SELECT t.id, t.name FROM tags t
         INNER JOIN session_tags st ON st.tag_id = t.id
         WHERE st.session_id = ?1 ORDER BY t.name"
    ).unwrap();
    stmt.query_map(params![session_id], |row| {
        Ok(Tag { id: row.get(0)?, name: row.get(1)? })
    }).unwrap().filter_map(|r: Result<Tag, _>| r.ok()).collect()
}

#[tauri::command]
pub fn create_session(db: State<'_, Database>, data: DevSession) -> Result<i64, String> {
    let conn = db.conn.lock().unwrap();
    conn.execute(
        "INSERT INTO dev_sessions (date, film_stock_id, camera_id, lens_id, developer_id,
         roll_number, roll_title, dilution, target_time, target_temp, target_iso,
         push_pull, agitation, prewash, actual_time, actual_temp, temp_notes,
         stop_bath, fixer, wash_method, wetting_agent,
         rating, contrast, grain, shadow_detail, highlight_detail, sharpness,
         tonality, overall_notes, next_time)
         VALUES (?1,?2,?3,?4,?5,?6,?7,?8,?9,?10,?11,?12,?13,?14,?15,?16,?17,?18,?19,?20,?21,?22,?23,?24,?25,?26,?27,?28,?29,?30)",
        params![
            data.date, data.film_stock_id, data.camera_id, data.lens_id, data.developer_id,
            data.roll_number, data.roll_title, data.dilution, data.target_time, data.target_temp,
            data.target_iso, data.push_pull, data.agitation, data.prewash,
            data.actual_time, data.actual_temp, data.temp_notes,
            data.stop_bath, data.fixer, data.wash_method, data.wetting_agent,
            data.rating, data.contrast, data.grain, data.shadow_detail, data.highlight_detail,
            data.sharpness, data.tonality, data.overall_notes, data.next_time,
        ],
    ).map_err(|e| e.to_string())?;
    Ok(conn.last_insert_rowid())
}

#[tauri::command]
pub fn get_sessions(db: State<'_, Database>) -> Result<Vec<DevSession>, String> {
    let conn = db.conn.lock().unwrap();
    let sql = format!("{} ORDER BY s.date DESC, s.id DESC", SESSION_SELECT);
    let mut stmt = conn.prepare(&sql).map_err(|e| e.to_string())?;
    let rows = stmt.query_map([], row_to_session).map_err(|e| e.to_string())?;
    let mut sessions: Vec<DevSession> = rows.collect::<Result<Vec<_>, _>>().map_err(|e| e.to_string())?;
    for s in &mut sessions {
        if let Some(id) = s.id {
            s.tags = Some(load_tags_for_session(&conn, id));
        }
    }
    Ok(sessions)
}

#[tauri::command]
pub fn get_session_by_id(db: State<'_, Database>, id: i64) -> Result<DevSession, String> {
    let conn = db.conn.lock().unwrap();
    let sql = format!("{} WHERE s.id = ?1", SESSION_SELECT);
    let mut session: DevSession = conn.query_row(&sql, params![id], row_to_session)
        .map_err(|e| e.to_string())?;
    session.tags = Some(load_tags_for_session(&conn, id));
    Ok(session)
}

#[tauri::command]
pub fn update_session(db: State<'_, Database>, data: DevSession) -> Result<(), String> {
    let conn = db.conn.lock().unwrap();
    conn.execute(
        "UPDATE dev_sessions SET
         date=?1, film_stock_id=?2, camera_id=?3, lens_id=?4, developer_id=?5,
         roll_number=?6, roll_title=?7, dilution=?8, target_time=?9, target_temp=?10,
         target_iso=?11, push_pull=?12, agitation=?13, prewash=?14,
         actual_time=?15, actual_temp=?16, temp_notes=?17,
         stop_bath=?18, fixer=?19, wash_method=?20, wetting_agent=?21,
         rating=?22, contrast=?23, grain=?24, shadow_detail=?25, highlight_detail=?26,
         sharpness=?27, tonality=?28, overall_notes=?29, next_time=?30,
         updated_at=CURRENT_TIMESTAMP
         WHERE id=?31",
        params![
            data.date, data.film_stock_id, data.camera_id, data.lens_id, data.developer_id,
            data.roll_number, data.roll_title, data.dilution, data.target_time, data.target_temp,
            data.target_iso, data.push_pull, data.agitation, data.prewash,
            data.actual_time, data.actual_temp, data.temp_notes,
            data.stop_bath, data.fixer, data.wash_method, data.wetting_agent,
            data.rating, data.contrast, data.grain, data.shadow_detail, data.highlight_detail,
            data.sharpness, data.tonality, data.overall_notes, data.next_time,
            data.id,
        ],
    ).map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
pub fn delete_session(db: State<'_, Database>, id: i64) -> Result<(), String> {
    let conn = db.conn.lock().unwrap();
    conn.execute("DELETE FROM session_tags WHERE session_id = ?1", params![id])
        .map_err(|e| e.to_string())?;
    conn.execute("DELETE FROM dev_sessions WHERE id = ?1", params![id])
        .map_err(|e| e.to_string())?;
    Ok(())
}

// ─── Search ────────────────────────────────────────────────────

#[tauri::command]
pub fn search_sessions(db: State<'_, Database>, filters: SessionFilters) -> Result<Vec<DevSession>, String> {
    let conn = db.conn.lock().unwrap();
    let mut where_clauses: Vec<String> = Vec::new();
    let mut param_values: Vec<Box<dyn rusqlite::types::ToSql>> = Vec::new();
    let mut idx = 1;

    if let Some(fid) = filters.film_stock_id {
        where_clauses.push(format!("s.film_stock_id = ?{}", idx));
        param_values.push(Box::new(fid));
        idx += 1;
    }
    if let Some(did) = filters.developer_id {
        where_clauses.push(format!("s.developer_id = ?{}", idx));
        param_values.push(Box::new(did));
        idx += 1;
    }
    if let Some(cid) = filters.camera_id {
        where_clauses.push(format!("s.camera_id = ?{}", idx));
        param_values.push(Box::new(cid));
        idx += 1;
    }
    if let Some(ref dil) = filters.dilution {
        if !dil.is_empty() {
            where_clauses.push(format!("s.dilution = ?{}", idx));
            param_values.push(Box::new(dil.clone()));
            idx += 1;
        }
    }
    if let Some(ref pp) = filters.push_pull {
        if !pp.is_empty() {
            where_clauses.push(format!("s.push_pull = ?{}", idx));
            param_values.push(Box::new(pp.clone()));
            idx += 1;
        }
    }
    if let Some(mr) = filters.min_rating {
        where_clauses.push(format!("s.rating >= ?{}", idx));
        param_values.push(Box::new(mr));
        idx += 1;
    }
    if let Some(ref df) = filters.date_from {
        if !df.is_empty() {
            where_clauses.push(format!("s.date >= ?{}", idx));
            param_values.push(Box::new(df.clone()));
            idx += 1;
        }
    }
    if let Some(ref dt) = filters.date_to {
        if !dt.is_empty() {
            where_clauses.push(format!("s.date <= ?{}", idx));
            param_values.push(Box::new(dt.clone()));
            idx += 1;
        }
    }
    if let Some(tid) = filters.tag_id {
        where_clauses.push(format!(
            "s.id IN (SELECT session_id FROM session_tags WHERE tag_id = ?{})", idx
        ));
        param_values.push(Box::new(tid));
        idx += 1;
    }
    if let Some(ref q) = filters.search {
        if !q.is_empty() {
            let like = format!("%{}%", q);
            where_clauses.push(format!(
                "(s.roll_number LIKE ?{idx} OR s.roll_title LIKE ?{idx} OR s.overall_notes LIKE ?{idx} OR s.next_time LIKE ?{idx} OR f.name LIKE ?{idx} OR d.name LIKE ?{idx})"
            ));
            param_values.push(Box::new(like));
            // idx += 1; // not needed after last
        }
    }

    let where_sql = if where_clauses.is_empty() {
        String::new()
    } else {
        format!(" WHERE {}", where_clauses.join(" AND "))
    };

    let sql = format!("{}{} ORDER BY s.date DESC, s.id DESC", SESSION_SELECT, where_sql);
    let mut stmt = conn.prepare(&sql).map_err(|e| e.to_string())?;

    let params_refs: Vec<&dyn rusqlite::types::ToSql> = param_values.iter().map(|p| p.as_ref()).collect();
    let rows = stmt.query_map(params_refs.as_slice(), row_to_session).map_err(|e| e.to_string())?;
    let mut sessions: Vec<DevSession> = rows.collect::<Result<Vec<_>, _>>().map_err(|e| e.to_string())?;
    for s in &mut sessions {
        if let Some(id) = s.id {
            s.tags = Some(load_tags_for_session(&conn, id));
        }
    }
    Ok(sessions)
}

// ─── Tags ──────────────────────────────────────────────────────

#[tauri::command]
pub fn get_tags(db: State<'_, Database>) -> Result<Vec<Tag>, String> {
    let conn = db.conn.lock().unwrap();
    let mut stmt = conn.prepare("SELECT id, name FROM tags ORDER BY name")
        .map_err(|e| e.to_string())?;
    let rows = stmt.query_map([], |row| {
        Ok(Tag { id: row.get(0)?, name: row.get(1)? })
    }).map_err(|e| e.to_string())?;
    rows.collect::<Result<Vec<_>, _>>().map_err(|e| e.to_string())
}

#[tauri::command]
pub fn create_tag(db: State<'_, Database>, name: String) -> Result<i64, String> {
    let conn = db.conn.lock().unwrap();
    conn.execute("INSERT OR IGNORE INTO tags (name) VALUES (?1)", params![name])
        .map_err(|e| e.to_string())?;
    let id = conn.query_row("SELECT id FROM tags WHERE name = ?1", params![name], |row| row.get(0))
        .map_err(|e| e.to_string())?;
    Ok(id)
}

#[tauri::command]
pub fn add_tag_to_session(db: State<'_, Database>, session_id: i64, tag_id: i64) -> Result<(), String> {
    let conn = db.conn.lock().unwrap();
    conn.execute("INSERT OR IGNORE INTO session_tags (session_id, tag_id) VALUES (?1, ?2)",
        params![session_id, tag_id]).map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
pub fn remove_tag_from_session(db: State<'_, Database>, session_id: i64, tag_id: i64) -> Result<(), String> {
    let conn = db.conn.lock().unwrap();
    conn.execute("DELETE FROM session_tags WHERE session_id = ?1 AND tag_id = ?2",
        params![session_id, tag_id]).map_err(|e| e.to_string())?;
    Ok(())
}

// ─── Smart prefill ─────────────────────────────────────────────

#[tauri::command]
pub fn get_last_session_for_combo(db: State<'_, Database>, film_stock_id: i64, developer_id: i64) -> Result<Option<DevSession>, String> {
    let conn = db.conn.lock().unwrap();
    let sql = format!("{} WHERE s.film_stock_id = ?1 AND s.developer_id = ?2 ORDER BY s.date DESC, s.id DESC LIMIT 1", SESSION_SELECT);
    let result = conn.query_row(&sql, params![film_stock_id, developer_id], row_to_session);
    match result {
        Ok(mut s) => {
            if let Some(id) = s.id {
                s.tags = Some(load_tags_for_session(&conn, id));
            }
            Ok(Some(s))
        }
        Err(rusqlite::Error::QueryReturnedNoRows) => Ok(None),
        Err(e) => Err(e.to_string()),
    }
}

// ─── Insights ──────────────────────────────────────────────────

#[tauri::command]
pub fn get_session_stats(db: State<'_, Database>) -> Result<SessionStats, String> {
    let conn = db.conn.lock().unwrap();

    let total_sessions: i64 = conn.query_row("SELECT COUNT(*) FROM dev_sessions", [], |r| r.get(0))
        .map_err(|e| e.to_string())?;
    let total_rolls = total_sessions;
    let avg_rating: Option<f64> = conn.query_row(
        "SELECT AVG(CAST(rating AS REAL)) FROM dev_sessions WHERE rating IS NOT NULL", [], |r| r.get(0)
    ).map_err(|e| e.to_string())?;

    let most_used_film: String = conn.query_row(
        "SELECT COALESCE(f.name, '') FROM dev_sessions s
         LEFT JOIN film_stocks f ON s.film_stock_id = f.id
         WHERE s.film_stock_id IS NOT NULL
         GROUP BY s.film_stock_id ORDER BY COUNT(*) DESC LIMIT 1",
        [], |r| r.get(0)
    ).unwrap_or_default();

    let most_used_developer: String = conn.query_row(
        "SELECT COALESCE(d.name, '') FROM dev_sessions s
         LEFT JOIN developers d ON s.developer_id = d.id
         WHERE s.developer_id IS NOT NULL
         GROUP BY s.developer_id ORDER BY COUNT(*) DESC LIMIT 1",
        [], |r| r.get(0)
    ).unwrap_or_default();

    Ok(SessionStats { total_sessions, total_rolls, avg_rating, most_used_film, most_used_developer })
}

#[tauri::command]
pub fn get_film_developer_combos(db: State<'_, Database>) -> Result<Vec<ComboStats>, String> {
    let conn = db.conn.lock().unwrap();
    let mut stmt = conn.prepare(
        "SELECT f.name, d.name, COUNT(*) as cnt, AVG(CAST(s.rating AS REAL))
         FROM dev_sessions s
         JOIN film_stocks f ON s.film_stock_id = f.id
         JOIN developers d ON s.developer_id = d.id
         GROUP BY s.film_stock_id, s.developer_id
         ORDER BY cnt DESC"
    ).map_err(|e| e.to_string())?;
    let rows = stmt.query_map([], |row| {
        Ok(ComboStats {
            film_stock_name: row.get(0)?,
            developer_name: row.get(1)?,
            count: row.get(2)?,
            avg_rating: row.get(3)?,
        })
    }).map_err(|e| e.to_string())?;
    rows.collect::<Result<Vec<_>, _>>().map_err(|e| e.to_string())
}

#[tauri::command]
pub fn get_ratings_by_film(db: State<'_, Database>) -> Result<Vec<RatingAggregate>, String> {
    let conn = db.conn.lock().unwrap();
    let mut stmt = conn.prepare(
        "SELECT f.name, COUNT(*) as cnt, AVG(CAST(s.rating AS REAL))
         FROM dev_sessions s
         JOIN film_stocks f ON s.film_stock_id = f.id
         WHERE s.rating IS NOT NULL
         GROUP BY s.film_stock_id ORDER BY AVG(CAST(s.rating AS REAL)) DESC"
    ).map_err(|e| e.to_string())?;
    let rows = stmt.query_map([], |row| {
        Ok(RatingAggregate { name: row.get(0)?, count: row.get(1)?, avg_rating: row.get(2)? })
    }).map_err(|e| e.to_string())?;
    rows.collect::<Result<Vec<_>, _>>().map_err(|e| e.to_string())
}

#[tauri::command]
pub fn get_ratings_by_developer(db: State<'_, Database>) -> Result<Vec<RatingAggregate>, String> {
    let conn = db.conn.lock().unwrap();
    let mut stmt = conn.prepare(
        "SELECT d.name, COUNT(*) as cnt, AVG(CAST(s.rating AS REAL))
         FROM dev_sessions s
         JOIN developers d ON s.developer_id = d.id
         WHERE s.rating IS NOT NULL
         GROUP BY s.developer_id ORDER BY AVG(CAST(s.rating AS REAL)) DESC"
    ).map_err(|e| e.to_string())?;
    let rows = stmt.query_map([], |row| {
        Ok(RatingAggregate { name: row.get(0)?, count: row.get(1)?, avg_rating: row.get(2)? })
    }).map_err(|e| e.to_string())?;
    rows.collect::<Result<Vec<_>, _>>().map_err(|e| e.to_string())
}

#[tauri::command]
pub fn get_monthly_counts(db: State<'_, Database>) -> Result<Vec<MonthCount>, String> {
    let conn = db.conn.lock().unwrap();
    let mut stmt = conn.prepare(
        "SELECT strftime('%Y-%m', date) as month, COUNT(*) as cnt
         FROM dev_sessions
         GROUP BY month ORDER BY month"
    ).map_err(|e| e.to_string())?;
    let rows = stmt.query_map([], |row| {
        Ok(MonthCount { month: row.get(0)?, count: row.get(1)? })
    }).map_err(|e| e.to_string())?;
    rows.collect::<Result<Vec<_>, _>>().map_err(|e| e.to_string())
}

#[tauri::command]
pub fn get_top_sessions(db: State<'_, Database>, limit: i64) -> Result<Vec<DevSession>, String> {
    let conn = db.conn.lock().unwrap();
    let sql = format!("{} WHERE s.rating IS NOT NULL ORDER BY s.rating DESC, s.date DESC LIMIT ?1", SESSION_SELECT);
    let mut stmt = conn.prepare(&sql).map_err(|e| e.to_string())?;
    let rows = stmt.query_map(params![limit], row_to_session).map_err(|e| e.to_string())?;
    let mut sessions: Vec<DevSession> = rows.collect::<Result<Vec<_>, _>>().map_err(|e| e.to_string())?;
    for s in &mut sessions {
        if let Some(id) = s.id {
            s.tags = Some(load_tags_for_session(&conn, id));
        }
    }
    Ok(sessions)
}

// ─── Export / Import ───────────────────────────────────────────

#[derive(Serialize, Deserialize)]
struct ExportData {
    silver_journal_export: ExportInner,
}

#[derive(Serialize, Deserialize)]
struct ExportInner {
    version: String,
    exported_at: String,
    cameras: Vec<Camera>,
    lenses: Vec<Lens>,
    film_stocks: Vec<FilmStock>,
    developers: Vec<Developer>,
    sessions: Vec<DevSession>,
    tags: Vec<Tag>,
}

fn export_cameras(conn: &rusqlite::Connection) -> Result<Vec<Camera>, String> {
    let mut stmt = conn.prepare("SELECT id, name, type, notes, created_at FROM cameras").map_err(|e| e.to_string())?;
    let rows = stmt.query_map([], |row| Ok(Camera {
        id: row.get(0)?, name: row.get(1)?,
        r#type: row.get::<_, Option<String>>(2)?.unwrap_or_default(),
        notes: row.get::<_, Option<String>>(3)?.unwrap_or_default(),
        created_at: row.get::<_, Option<String>>(4)?.unwrap_or_default(),
        session_count: None,
    })).map_err(|e| e.to_string())?;
    rows.collect::<Result<Vec<_>, _>>().map_err(|e| e.to_string())
}

fn export_lenses(conn: &rusqlite::Connection) -> Result<Vec<Lens>, String> {
    let mut stmt = conn.prepare("SELECT id, name, focal_length, max_aperture, notes, created_at FROM lenses").map_err(|e| e.to_string())?;
    let rows = stmt.query_map([], |row| Ok(Lens {
        id: row.get(0)?, name: row.get(1)?,
        focal_length: row.get::<_, Option<String>>(2)?.unwrap_or_default(),
        max_aperture: row.get::<_, Option<String>>(3)?.unwrap_or_default(),
        notes: row.get::<_, Option<String>>(4)?.unwrap_or_default(),
        created_at: row.get::<_, Option<String>>(5)?.unwrap_or_default(),
        session_count: None,
    })).map_err(|e| e.to_string())?;
    rows.collect::<Result<Vec<_>, _>>().map_err(|e| e.to_string())
}

fn export_film_stocks(conn: &rusqlite::Connection) -> Result<Vec<FilmStock>, String> {
    let mut stmt = conn.prepare("SELECT id, name, manufacturer, iso, type, format, notes, created_at FROM film_stocks").map_err(|e| e.to_string())?;
    let rows = stmt.query_map([], |row| Ok(FilmStock {
        id: row.get(0)?, name: row.get(1)?,
        manufacturer: row.get::<_, Option<String>>(2)?.unwrap_or_default(),
        iso: row.get(3)?,
        r#type: row.get::<_, Option<String>>(4)?.unwrap_or_default(),
        format: row.get::<_, Option<String>>(5)?.unwrap_or_default(),
        notes: row.get::<_, Option<String>>(6)?.unwrap_or_default(),
        created_at: row.get::<_, Option<String>>(7)?.unwrap_or_default(),
        session_count: None,
    })).map_err(|e| e.to_string())?;
    rows.collect::<Result<Vec<_>, _>>().map_err(|e| e.to_string())
}

fn export_developers(conn: &rusqlite::Connection) -> Result<Vec<Developer>, String> {
    let mut stmt = conn.prepare("SELECT id, name, manufacturer, type, stock_dilution, notes, created_at FROM developers").map_err(|e| e.to_string())?;
    let rows = stmt.query_map([], |row| Ok(Developer {
        id: row.get(0)?, name: row.get(1)?,
        manufacturer: row.get::<_, Option<String>>(2)?.unwrap_or_default(),
        r#type: row.get::<_, Option<String>>(3)?.unwrap_or_default(),
        stock_dilution: row.get::<_, Option<String>>(4)?.unwrap_or_default(),
        notes: row.get::<_, Option<String>>(5)?.unwrap_or_default(),
        created_at: row.get::<_, Option<String>>(6)?.unwrap_or_default(),
        session_count: None,
    })).map_err(|e| e.to_string())?;
    rows.collect::<Result<Vec<_>, _>>().map_err(|e| e.to_string())
}

fn export_tags(conn: &rusqlite::Connection) -> Result<Vec<Tag>, String> {
    let mut stmt = conn.prepare("SELECT id, name FROM tags ORDER BY name").map_err(|e| e.to_string())?;
    let rows = stmt.query_map([], |row| Ok(Tag { id: row.get(0)?, name: row.get(1)? })).map_err(|e| e.to_string())?;
    rows.collect::<Result<Vec<_>, _>>().map_err(|e| e.to_string())
}

#[tauri::command]
pub fn export_database(db: State<'_, Database>) -> Result<String, String> {
    let conn = db.conn.lock().unwrap();

    let cameras = export_cameras(&conn)?;
    let lenses = export_lenses(&conn)?;
    let film_stocks = export_film_stocks(&conn)?;
    let developers = export_developers(&conn)?;

    let sessions = {
        let sql = format!("{} ORDER BY s.date DESC", SESSION_SELECT);
        let mut stmt = conn.prepare(&sql).map_err(|e| e.to_string())?;
        let rows = stmt.query_map([], row_to_session).map_err(|e| e.to_string())?;
        let mut sessions: Vec<DevSession> = rows.collect::<Result<Vec<_>, _>>().map_err(|e| e.to_string())?;
        for s in &mut sessions {
            if let Some(id) = s.id {
                s.tags = Some(load_tags_for_session(&conn, id));
            }
        }
        sessions
    };

    let tags = export_tags(&conn)?;

    let export = ExportData {
        silver_journal_export: ExportInner {
            version: "1.0".to_string(),
            exported_at: chrono::Utc::now().to_rfc3339(),
            cameras, lenses, film_stocks, developers, sessions, tags,
        },
    };

    serde_json::to_string_pretty(&export).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn import_database(db: State<'_, Database>, json: String) -> Result<(), String> {
    let data: ExportData = serde_json::from_str(&json).map_err(|e| format!("Invalid JSON: {}", e))?;
    let inner = data.silver_journal_export;
    let conn = db.conn.lock().unwrap();

    conn.execute_batch("
        DELETE FROM session_tags;
        DELETE FROM dev_sessions;
        DELETE FROM tags;
        DELETE FROM cameras;
        DELETE FROM lenses;
        DELETE FROM film_stocks;
        DELETE FROM developers;
    ").map_err(|e| e.to_string())?;

    for c in &inner.cameras {
        conn.execute("INSERT INTO cameras (id, name, type, notes) VALUES (?1,?2,?3,?4)",
            params![c.id, c.name, c.r#type, c.notes]).map_err(|e| e.to_string())?;
    }
    for l in &inner.lenses {
        conn.execute("INSERT INTO lenses (id, name, focal_length, max_aperture, notes) VALUES (?1,?2,?3,?4,?5)",
            params![l.id, l.name, l.focal_length, l.max_aperture, l.notes]).map_err(|e| e.to_string())?;
    }
    for f in &inner.film_stocks {
        conn.execute("INSERT INTO film_stocks (id, name, manufacturer, iso, type, format, notes) VALUES (?1,?2,?3,?4,?5,?6,?7)",
            params![f.id, f.name, f.manufacturer, f.iso, f.r#type, f.format, f.notes]).map_err(|e| e.to_string())?;
    }
    for d in &inner.developers {
        conn.execute("INSERT INTO developers (id, name, manufacturer, type, stock_dilution, notes) VALUES (?1,?2,?3,?4,?5,?6)",
            params![d.id, d.name, d.manufacturer, d.r#type, d.stock_dilution, d.notes]).map_err(|e| e.to_string())?;
    }
    for t in &inner.tags {
        conn.execute("INSERT INTO tags (id, name) VALUES (?1,?2)",
            params![t.id, t.name]).map_err(|e| e.to_string())?;
    }
    for s in &inner.sessions {
        conn.execute(
            "INSERT INTO dev_sessions (id, date, film_stock_id, camera_id, lens_id, developer_id,
             roll_number, roll_title, dilution, target_time, target_temp, target_iso,
             push_pull, agitation, prewash, actual_time, actual_temp, temp_notes,
             stop_bath, fixer, wash_method, wetting_agent,
             rating, contrast, grain, shadow_detail, highlight_detail, sharpness,
             tonality, overall_notes, next_time)
             VALUES (?1,?2,?3,?4,?5,?6,?7,?8,?9,?10,?11,?12,?13,?14,?15,?16,?17,?18,?19,?20,?21,?22,?23,?24,?25,?26,?27,?28,?29,?30)",
            params![
                s.id, s.date, s.film_stock_id, s.camera_id, s.lens_id, s.developer_id,
                s.roll_number, s.roll_title, s.dilution, s.target_time, s.target_temp,
                s.target_iso, s.push_pull, s.agitation, s.prewash,
                s.actual_time, s.actual_temp, s.temp_notes,
                s.stop_bath, s.fixer, s.wash_method, s.wetting_agent,
                s.rating, s.contrast, s.grain, s.shadow_detail, s.highlight_detail,
                s.sharpness, s.tonality, s.overall_notes, s.next_time,
            ],
        ).map_err(|e| e.to_string())?;
        if let (Some(sid), Some(tags)) = (s.id, &s.tags) {
            for t in tags {
                if let Some(tid) = t.id {
                    conn.execute("INSERT OR IGNORE INTO session_tags (session_id, tag_id) VALUES (?1,?2)",
                        params![sid, tid]).ok();
                }
            }
        }
    }

    Ok(())
}
