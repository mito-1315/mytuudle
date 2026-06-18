import { api } from './api';

export interface CodeSubmissionInput {
  problemId: string;
  code: string;
  language?: string;
  input?: string; // for custom test runs
}

export const submissionService = {
  async runCode(input: CodeSubmissionInput) {
    const { data } = await api.post('/submissions/run', {
      problemId: input.problemId,
      code:      input.code,
      language:  input.language || 'Java',
      input:     input.input || '',
    });
    return data;
  },

  async submitCode(input: CodeSubmissionInput) {
    const { data } = await api.post('/submissions/submit', {
      problemId: input.problemId,
      code:      input.code,
      language:  input.language || 'Java',
    });
    return data;
  },

  async getHistory(problemId: string) {
    const { data } = await api.get(`/submissions/history/${problemId}`);
    return data;
  },
};
