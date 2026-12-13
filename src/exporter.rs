use std::fs;
use std::path::Path;

use askama::Template;

use crate::state::AppState;
use crate::views::{
    BlogListTemplate, BlogPostTemplate, CvTemplate, HomeTemplate, ProjectDetailTemplate,
};

pub fn export_static(state: &AppState, out_dir: &Path) -> Result<(), String> {
    if out_dir.exists() {
        fs::remove_dir_all(out_dir).map_err(|e| format!("failed to clean dist: {e}"))?;
    }
    write_page(out_dir.join("index.html"), HomeTemplate {
        profile: &state.profile, projects: &state.projects, milestones: &state.milestones,
    })?;
    write_page(out_dir.join("cv/index.html"), CvTemplate {
        profile: &state.profile, milestones: &state.milestones,
    })?;
    write_page(out_dir.join("blog/index.html"), BlogListTemplate {
        profile: &state.profile, posts: &state.posts,
    })?;
    for project in &state.projects {
        write_page(out_dir.join(format!("projects/{}/index.html", project.slug)), ProjectDetailTemplate {
            profile: &state.profile, project,
        })?;
    }
    for post in &state.posts {
        write_page(out_dir.join(format!("blog/{}/index.html", post.slug)), BlogPostTemplate {
            profile: &state.profile, post,
        })?;
    }
    copy_dir_recursive(Path::new("static"), &out_dir.join("static"))?;
    let pdf = Path::new("static/Resume_GANRUIEN.pdf");
    if pdf.exists() {
        fs::copy(pdf, out_dir.join("resume.pdf")).map_err(|e| format!("copy pdf failed: {e}"))?;
    }
    Ok(())
}

fn write_page<T: Template>(path: std::path::PathBuf, tpl: T) -> Result<(), String> {
    if let Some(parent) = path.parent() {
        fs::create_dir_all(parent).map_err(|e| format!("mkdir failed: {e}"))?;
    }
    let html = tpl.render().map_err(|e| format!("render failed: {e}"))?;
    fs::write(path, html).map_err(|e| format!("write failed: {e}"))
}

fn copy_dir_recursive(src: &Path, dst: &Path) -> Result<(), String> {
    fs::create_dir_all(dst).map_err(|e| format!("mkdir failed: {e}"))?;
    for entry in fs::read_dir(src).map_err(|e| format!("read_dir failed: {e}"))? {
        let entry = entry.map_err(|e| format!("entry error: {e}"))?;
        let target = dst.join(entry.file_name());
        if entry.path().is_dir() {
            copy_dir_recursive(&entry.path(), &target)?;
        } else {
            fs::copy(entry.path(), target).map_err(|e| format!("copy failed: {e}"))?;
        }
    }
    Ok(())
}
