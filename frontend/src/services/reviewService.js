import api from "./api";

const reviewService = {
  // Fetch all reviews
  async getReviews() {
    const response = await api.get("/reviews/");
    return response.data;
  },

  // Submit new code for review
  async createReview(reviewData) {
    const response = await api.post("/reviews/", reviewData);
    return response.data;
  },

  // Start a code review
  async startReview(reviewId) {
    const response = await api.post(`/reviews/${reviewId}/start/`);
    return response.data;
  },

  // Fetch individual review details
  async getReview(reviewId) {
    const response = await api.get(`/reviews/${reviewId}/`);
    return response.data;
  },
};

export default reviewService;
