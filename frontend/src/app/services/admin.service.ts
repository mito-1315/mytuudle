import { adminApi } from './api';

export const adminService = {
  // ── Admin Auth ─────────────────────────────────────────────────────────────
  async adminLogin(credentials: any) {
    const { data } = await adminApi.post('/login', credentials);
    return data;
  },

  async adminLogout() {
    const { data } = await adminApi.post('/logout');
    return data;
  },

  // ── Admin Users Management ──────────────────────────────────────────────────
  async listUsers(params: any = {}) {
    const { data } = await adminApi.get('/users', { params });
    return data;
  },

  async getUser(id: string) {
    const { data } = await adminApi.get(`/users/${id}`);
    return data;
  },

  async updateUserStatus(id: string, status: 'active' | 'inactive' | 'banned') {
    const { data } = await adminApi.patch(`/users/${id}/status`, { status });
    return data;
  },

  async deleteUser(id: string) {
    const { data } = await adminApi.delete(`/users/${id}`);
    return data;
  },

  async resetUserPassword(id: string, newPassword?: string) {
    const { data } = await adminApi.post(`/users/${id}/reset-password`, { newPassword });
    return data;
  },

  async getUserAnalytics(id: string) {
    const { data } = await adminApi.get(`/users/${id}/analytics`);
    return data;
  },

  async getUserHistory(id: string) {
    const { data } = await adminApi.get(`/users/${id}/history`);
    return data;
  },

  async getUserSubmissions(id: string) {
    const { data } = await adminApi.get(`/users/${id}/submissions`);
    return data;
  },

  // ── Admin Problems Management ───────────────────────────────────────────────
  async listProblems(params: any = {}) {
    const { data } = await adminApi.get('/problems', { params });
    return data;
  },

  async getProblem(id: string) {
    const { data } = await adminApi.get(`/problems/${id}`);
    return data;
  },

  async createProblem(problemData: any) {
    const { data } = await adminApi.post('/problems', problemData);
    return data;
  },

  async updateProblem(id: string, problemData: any) {
    const { data } = await adminApi.patch(`/problems/${id}`, problemData);
    return data;
  },

  async deleteProblem(id: string) {
    const { data } = await adminApi.delete(`/problems/${id}`);
    return data;
  },

  async publishProblem(id: string) {
    const { data } = await adminApi.patch(`/problems/${id}/publish`);
    return data;
  },

  async archiveProblem(id: string) {
    const { data } = await adminApi.patch(`/problems/${id}/archive`);
    return data;
  },

  // ── Admin Study Materials Management ────────────────────────────────────────
  async listMaterials(params: any = {}) {
    const { data } = await adminApi.get('/study-materials', { params });
    return data;
  },

  async getMaterial(id: string) {
    const { data } = await adminApi.get(`/study-materials/${id}`);
    return data;
  },

  async createMaterial(materialData: any) {
    const { data } = await adminApi.post('/study-materials', materialData);
    return data;
  },

  async updateMaterial(id: string, materialData: any) {
    const { data } = await adminApi.patch(`/study-materials/${id}`, materialData);
    return data;
  },

  async deleteMaterial(id: string) {
    const { data } = await adminApi.delete(`/study-materials/${id}`);
    return data;
  },

  async publishMaterial(id: string) {
    const { data } = await adminApi.patch(`/study-materials/${id}/publish`);
    return data;
  },

  async scheduleMaterial(id: string, date: string) {
    const { data } = await adminApi.patch(`/study-materials/${id}/schedule`, { date });
    return data;
  },

  // ── Admin Scheduler ─────────────────────────────────────────────────────────
  async getTodayScheduler() {
    const { data } = await adminApi.get('/scheduler/today');
    return data;
  },

  async assignConcept(studyMaterialId: string, date?: string) {
    const { data } = await adminApi.post('/scheduler/concept', { studyMaterialId, date });
    return data;
  },

  async assignChallenges(problemIds: string[], date?: string) {
    const { data } = await adminApi.post('/scheduler/challenges', { problemIds, date });
    return data;
  },

  async scheduleItem(type: 'concept' | 'challenge', targetId: string, date: string) {
    const { data } = await adminApi.post('/scheduler/schedule', { type, targetId, date });
    return data;
  },

  async getCalendar() {
    const { data } = await adminApi.get('/scheduler/calendar');
    return data;
  },

  // ── Admin Analytics ──────────────────────────────────────────────────────────
  async getOverview() {
    const { data } = await adminApi.get('/analytics/overview');
    return data;
  },

  async getDau() {
    const { data } = await adminApi.get('/analytics/dau');
    return data;
  },

  async getGrowth() {
    const { data } = await adminApi.get('/analytics/growth');
    return data;
  },

  async getProblemStats() {
    const { data } = await adminApi.get('/analytics/problems');
    return data;
  },

  async getSubmissionStats() {
    const { data } = await adminApi.get('/analytics/submissions');
    return data;
  },
};
