use std::fs;
use std::path::Path;

use pulldown_cmark::{Options, Parser, html};

use crate::domain::{
    career::CareerData, post::BlogPost, profile::Profile, project::ProjectsData,
};
use crate::state::AppState;

pub fn load_site_content(content_dir: &Path) -> Result<AppState, String> {
    let profile_raw = fs::read_to_string(content_dir.join("profile.toml"))
        .map_err(|e| format!("failed to read profile.toml: {e}"))?;
    let profile: Profile =
        toml::from_str(&profile_raw).map_err(|e| format!("invalid profile.toml: {e}"))?;

    let career_raw = fs::read_to_string(content_dir.join("career.toml"))
        .map_err(|e| format!("failed to read career.toml: {e}"))?;
    let career: CareerData =
        toml::from_str(&career_raw).map_err(|e| format!("invalid career.toml: {e}"))?;

    let projects_raw = fs::read_to_string(content_dir.join("projects.toml"))
        .map_err(|e| format!("failed to read projects.toml: {e}"))?;
    let projects: ProjectsData =
        toml::from_str(&projects_raw).map_err(|e| format!("invalid projects.toml: {e}"))?;

    let posts = load_posts(&content_dir.join("posts"))?;

    Ok(AppState {
        profile,
        milestones: career.milestones,
        projects: projects.projects,
        posts,
    })
}

fn load_posts(posts_dir: &Path) -> Result<Vec<BlogPost>, String> {
    if !posts_dir.exists() {
        return Ok(Vec::new());
    }

    let mut posts = Vec::new();
    let entries = fs::read_dir(posts_dir).map_err(|e| format!("failed to read posts dir: {e}"))?;

    for entry in entries {
        let path = entry.map_err(|e| format!("dir entry error: {e}"))?.path();
        if path.extension().and_then(|ext| ext.to_str()) != Some("md") {
            continue;
        }
        let slug = path
            .file_stem()
            .and_then(|s| s.to_str())
            .ok_or_else(|| format!("invalid post filename: {}", path.display()))?
            .to_string();

        let raw = fs::read_to_string(&path)
            .map_err(|e| format!("failed to read {}: {e}", path.display()))?;
        posts.push(parse_markdown_post(slug, &raw));
    }

    posts.sort_by(|a, b| b.date.cmp(&a.date));
    Ok(posts)
}

fn parse_markdown_post(slug: String, raw: &str) -> BlogPost {
    let mut title = slug.clone();
    let mut date = String::new();
    let mut summary = String::new();
    let mut tags = Vec::new();
    let mut body = raw;

    if let Some(rest) = raw.strip_prefix("---\n").or_else(|| raw.strip_prefix("---\r\n")) {
        if let Some(end_idx) = rest.find("\n---") {
            let frontmatter = &rest[..end_idx];
            body = rest[end_idx + 4..].trim_start_matches(['\r', '\n']);

            for line in frontmatter.lines() {
                if let Some((key, value)) = line.split_once(':') {
                    let val = value.trim();
                    match key.trim() {
                        "title" => title = val.to_string(),
                        "date" => date = val.to_string(),
                        "summary" => summary = val.to_string(),
                        "tags" => {
                            tags = val
                                .split(',')
                                .map(|t| t.trim().to_string())
                                .filter(|t| !t.is_empty())
                                .collect();
                        }
                        _ => {}
                    }
                }
            }
        }
    }

    let mut options = Options::empty();
    options.insert(Options::ENABLE_TABLES);
    options.insert(Options::ENABLE_STRIKETHROUGH);
    let parser = Parser::new_ext(body, options);
    let mut html_content = String::new();
    html::push_html(&mut html_content, parser);

    BlogPost {
        slug,
        title,
        date,
        summary,
        tags,
        html_content,
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn loads_workspace_content_successfully() {
        let state = load_site_content(Path::new("content")).expect("content should load cleanly");
        assert_eq!(state.profile.name, "Gan Rui En");
        assert_eq!(
            state.profile.internship_status,
            "Open for SWE Internship · Aug 2027 – Sep 2028"
        );
        assert_eq!(state.milestones.len(), 3);
        assert_eq!(state.milestones[0].institution, "SMK Paloh");
        assert_eq!(state.milestones[1].institution, "UTM SPACE");
        assert_eq!(state.projects.len(), 4);
        assert!(!state.posts.is_empty());
        assert!(state.posts[0].html_content.contains("<h1>"));
    }
}
