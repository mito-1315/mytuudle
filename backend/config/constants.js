'use strict';

module.exports = {
  BCRYPT_ROUNDS: 12,
  LANGUAGE: 'Java',
  DEFAULT_RATING: 1200,

  VERDICTS: {
    ACCEPTED:             'Accepted',
    WRONG_ANSWER:         'Wrong Answer',
    COMPILATION_ERROR:    'Compilation Error',
    RUNTIME_ERROR:        'Runtime Error',
    TIME_LIMIT_EXCEEDED:  'Time Limit Exceeded',
    MEMORY_LIMIT_EXCEEDED:'Memory Limit Exceeded',
    PENDING:              'Pending',
  },

  DIFFICULTIES: ['Easy', 'Medium', 'Hard'],
  VISIBILITY:   ['draft', 'published', 'archived'],
  USER_STATUS:  ['active', 'inactive', 'banned'],

  TOPICS: [
    'Arrays', 'Strings', 'Hashing', 'Sorting', 'Binary Search',
    'Linked List', 'Stack', 'Queue', 'Trees', 'BST', 'Heap', 'Graph',
    'Dynamic Programming', 'Greedy', 'Backtracking', 'Bit Manipulation',
    'Recursion', 'Sliding Window', 'Two Pointers', 'Divide & Conquer',
  ],

  STUDY_TOPICS: [
    'Arrays', 'Strings', 'Hashing & HashMaps', 'Sorting Algorithms',
    'Binary Search', 'Linked List', 'Stack & Queue', 'Trees', 'BST',
    'Heap & Priority Queue', 'Graph Theory', 'Dynamic Programming',
    'Greedy Algorithms', 'Backtracking', 'Bit Manipulation',
  ],

  DEPARTMENTS: ['CSE', 'IT', 'ECE', 'EEE', 'MECH', 'CIVIL', 'AIDS', 'AIML', 'CSBS', 'Other'],
  YEARS:       [1, 2, 3, 4],
};
