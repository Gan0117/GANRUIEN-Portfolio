use serde::Deserialize;

#[derive(Debug, Clone, Deserialize)]
pub struct CareerData {
    pub milestones: Vec<CareerMilestone>,
}

#[derive(Debug, Clone, Deserialize)]
pub struct CareerMilestone {
    pub year: String,
    pub period: String,
    pub title: String,
    pub institution: String,
    pub category: String,
    pub summary: String,
    pub highlights: Vec<String>,
}
