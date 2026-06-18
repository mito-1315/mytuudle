import { api } from './api';

export interface ProblemFilters {
  difficulty?: string;
  status?: string;
  topic?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export const problemService = {
  async getProblems(filters: ProblemFilters = {}) {
    const { data } = await api.get('/problems', { params: filters });
    return data;
  },

  async getProblem(id: string) {
    const { data } = await api.get(`/problems/${id}`);
    return data;
  },

  async getDraft(problemId: string) {
    const { data } = await api.get(`/problems/${problemId}/draft`);
    return data;
  },

  async saveDraft(problemId: string, draftCode: string) {
    const { data } = await api.post(`/problems/${problemId}/draft`, { draftCode });
    return data;
  },
};
