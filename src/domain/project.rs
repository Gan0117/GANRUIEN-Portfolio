use serde::Deserialize;

#[derive(Debug, Clone, Deserialize)]
pub struct ProjectsData {
    pub projects: Vec<Project>,
}

#[derive(Debug, Clone, Deserialize)]
pub struct Project {
    pub slug: String,
    pub name: String,
    pub award: String,
    pub date: String,
    pub role: String,
    pub summary: String,
    pub stack: Vec<String>,
    pub repo_url: String,
    pub cover_image: String,
    #[serde(default)]
    pub gallery: Vec<String>,
    #[serde(default)]
    pub featured: bool,
}
