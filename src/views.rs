use askama::Template;

use crate::domain::{
    career::CareerMilestone, post::BlogPost, profile::Profile, project::Project,
};

#[derive(Template)]
#[template(path = "home.html")]
pub struct HomeTemplate<'a> {
    pub profile: &'a Profile,
    pub projects: &'a [Project],
    pub milestones: &'a [CareerMilestone],
}

#[derive(Template)]
#[template(path = "project_detail.html")]
pub struct ProjectDetailTemplate<'a> {
    pub profile: &'a Profile,
    pub project: &'a Project,
}

#[derive(Template)]
#[template(path = "cv.html")]
pub struct CvTemplate<'a> {
    pub profile: &'a Profile,
    pub milestones: &'a [CareerMilestone],
}

#[derive(Template)]
#[template(path = "blog_list.html")]
pub struct BlogListTemplate<'a> {
    pub profile: &'a Profile,
    pub posts: &'a [BlogPost],
}

#[derive(Template)]
#[template(path = "blog_post.html")]
pub struct BlogPostTemplate<'a> {
    pub profile: &'a Profile,
    pub post: &'a BlogPost,
}
