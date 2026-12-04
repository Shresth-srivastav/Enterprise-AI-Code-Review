import api from "./api";

const projectService = {
  async getProjects() {
    const response = await api.get("/projects/");
    return response.data;
  },

  async createProject(projectData) {
    const response = await api.post("/projects/", projectData);
    return response.data;
  },

  async getProject(projectId) {
    const response = await api.get(`/projects/${projectId}/`);
    return response.data;
  },
};

export default projectService;