use crate::domain::{
    career::CareerMilestone, post::BlogPost, profile::Profile, project::Project,
};

#[derive(Debug, Clone)]
pub struct AppState {
    pub profile: Profile,
    pub milestones: Vec<CareerMilestone>,
    pub projects: Vec<Project>,
    pub posts: Vec<BlogPost>,
}
