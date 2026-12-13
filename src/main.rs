mod content_loader;
mod domain;
mod exporter;
mod routes;
mod state;
mod views;

use std::net::SocketAddr;
use std::path::Path;
use std::sync::Arc;

use tracing_subscriber::{layer::SubscriberExt, util::SubscriberInitExt};

#[tokio::main]
async fn main() {
    tracing_subscriber::registry()
        .with(
            tracing_subscriber::EnvFilter::try_from_default_env()
                .unwrap_or_else(|_| "info".into()),
        )
        .with(tracing_subscriber::fmt::layer())
        .init();

    let state = content_loader::load_site_content(Path::new("content"))
        .expect("failed to load site content from content/");

    if std::env::args().any(|arg| arg == "--export-static") {
        let out_dir = Path::new("dist");
        exporter::export_static(&state, out_dir).expect("static export failed");
        tracing::info!("Static site exported cleanly to {}/", out_dir.display());
        return;
    }

    let app = routes::build_router(Arc::new(state));
    let addr = SocketAddr::from(([127, 0, 0, 1], 3000));
    tracing::info!("Listening on http://{}", addr);

    let listener = tokio::net::TcpListener::bind(addr)
        .await
        .expect("failed to bind TCP listener");

    axum::serve(listener, app)
        .await
        .expect("server error");
}
