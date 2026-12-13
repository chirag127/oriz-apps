// The desktop shell only hosts the bundled web app. No plugins and no updater
// (store and release channels ship updates).
pub fn run() {
    tauri::Builder::default()
        .run(tauri::generate_context!())
        .expect("error while running Oriz");
}
