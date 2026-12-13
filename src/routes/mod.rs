use std::sync::Arc;

use askama::Template;
use axum::{
    Router,
    extract::{Path, State},
    http::StatusCode,
    response::{Html, IntoResponse, Response},
    routing::get,
};
use tower_http::{
    compression::CompressionLayer,
    services::{ServeDir, ServeFile},
};

use crate::state::AppState;
use crate::views::{
    BlogListTemplate, BlogPostTemplate, CvTemplate, HomeTemplate, ProjectDetailTemplate,
};

pub fn build_router(state: Arc<AppState>) -> Router {
    Router::new()
        .route("/", get(home))
        .route("/projects/{slug}", get(project_detail))
        .route("/cv", get(cv))
        .route("/blog", get(blog_list))
        .route("/blog/{slug}", get(blog_post))
        .route("/health", get(health))
        .route_service("/resume.pdf", ServeFile::new("static/Resume_GANRUIEN.pdf"))
        .nest_service("/static", ServeDir::new("static"))
        .layer(CompressionLayer::new())
        .with_state(state)
}

fn render_html<T: Template>(tpl: T) -> Response {
    match tpl.render() {
        Ok(html) => Html(html).into_response(),
        Err(err) => {
            tracing::error!("template render error: {err}");
            (StatusCode::INTERNAL_SERVER_ERROR, "Template render error").into_response()
        }
    }
}

async fn home(State(state): State<Arc<AppState>>) -> Response {
    render_html(HomeTemplate {
        profile: &state.profile,
        projects: &state.projects,
        milestones: &state.milestones,
    })
}

async fn project_detail(
    State(state): State<Arc<AppState>>,
    Path(slug): Path<String>,
) -> Response {
    match state.projects.iter().find(|p| p.slug == slug) {
        Some(project) => render_html(ProjectDetailTemplate {
            profile: &state.profile,
            project,
        }),
        None => (StatusCode::NOT_FOUND, "Project not found").into_response(),
    }
}

async fn cv(State(state): State<Arc<AppState>>) -> Response {
    render_html(CvTemplate {
        profile: &state.profile,
        milestones: &state.milestones,
    })
}

async fn blog_list(State(state): State<Arc<AppState>>) -> Response {
    render_html(BlogListTemplate {
        profile: &state.profile,
        posts: &state.posts,
    })
}

async fn blog_post(
    State(state): State<Arc<AppState>>,
    Path(slug): Path<String>,
) -> Response {
    match state.posts.iter().find(|p| p.slug == slug) {
        Some(post) => render_html(BlogPostTemplate {
            profile: &state.profile,
            post,
        }),
        None => (StatusCode::NOT_FOUND, "Post not found").into_response(),
    }
}

async fn health() -> &'static str {
    "ok"
}
