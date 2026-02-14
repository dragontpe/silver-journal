mod commands;
mod db;

use db::Database;
use tauri::Manager;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .setup(|app| {
            let app_dir = dirs::data_dir()
                .unwrap_or_else(|| std::path::PathBuf::from("."))
                .join("com.silverjournal.app");

            let database = Database::new(app_dir)
                .expect("Failed to initialize database");

            app.manage(database);

            if cfg!(debug_assertions) {
                app.handle().plugin(
                    tauri_plugin_log::Builder::default()
                        .level(log::LevelFilter::Info)
                        .build(),
                )?;
            }
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            commands::create_camera,
            commands::get_cameras,
            commands::update_camera,
            commands::delete_camera,
            commands::create_lens,
            commands::get_lenses,
            commands::update_lens,
            commands::delete_lens,
            commands::create_film_stock,
            commands::get_film_stocks,
            commands::update_film_stock,
            commands::delete_film_stock,
            commands::create_developer,
            commands::get_developers,
            commands::update_developer,
            commands::delete_developer,
            commands::create_session,
            commands::get_sessions,
            commands::get_session_by_id,
            commands::update_session,
            commands::delete_session,
            commands::search_sessions,
            commands::get_tags,
            commands::create_tag,
            commands::add_tag_to_session,
            commands::remove_tag_from_session,
            commands::get_last_session_for_combo,
            commands::get_session_stats,
            commands::get_film_developer_combos,
            commands::get_ratings_by_film,
            commands::get_ratings_by_developer,
            commands::get_monthly_counts,
            commands::get_top_sessions,
            commands::export_database,
            commands::import_database,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
