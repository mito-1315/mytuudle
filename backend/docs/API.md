# MyTuudle API Documentation

This document lists the user-facing and admin API endpoints exposed by the MyTuudle Express backend service.

---

## Authentication APIs (`/api/auth`)

### 1. Register Student
- **Route**: `POST /api/auth/register`
- **Rate Limit**: 10 requests / 15 minutes
- **Request Body**:
  ```json
  {
    "firstName": "John",
    "lastName": "Doe",
    "username": "johndoe",
    "email": "johndoe@college.edu",
    "password": "securepassword",
    "registerNumber": "REG12345",
    "college": "Engineering College",
    "department": "CSE",
    "year": 3,
    "section": "A"
  }
  ```
- **Response** (201 Created):
  ```json
  {
    "success": true,
    "message": "User registered successfully",
    "data": {
      "accessToken": "ey...",
      "user": {
        "id": "uuid",
        "name": "John Doe",
        "username": "johndoe",
        "email": "johndoe@college.edu"
      }
    }
  }
  ```

### 2. Login Student
- **Route**: `POST /api/auth/login`
- **Rate Limit**: 10 requests / 15 minutes
- **Request Body**:
  ```json
  {
    "emailOrUsername": "johndoe",
    "password": "securepassword"
  }
  ```
- **Response** (200 OK):
  ```json
  {
    "success": true,
    "data": {
      "accessToken": "ey...",
      "user": { ... }
    }
  }
  ```

### 3. Logout Student
- **Route**: `POST /api/auth/logout`
- **Headers**: `Authorization: Bearer <accessToken>`
- **Response** (200 OK):
  ```json
  {
    "success": true,
    "message": "Logged out successfully"
  }
  ```

---

## Student User APIs (`/api/users`) — Protected

### 1. Get My Profile
- **Route**: `GET /api/users`
- **Headers**: `Authorization: Bearer <accessToken>`
- **Response** (200 OK):
  ```json
  {
    "success": true,
    "data": {
      "user": {
        "id": "uuid",
        "firstName": "John",
        "lastName": "Doe",
        "name": "John Doe",
        "username": "johndoe",
        "email": "johndoe@college.edu",
        "college": "PSG College of Technology",
        "department": "CSE",
        "year": 3,
        "section": "A",
        "streak": 5,
        "xp": 350,
        "level": "Beginner",
        "problemsSolved": 12,
        "rating": 1245
      }
    }
  }
  ```

### 2. Update Profile
- **Route**: `PATCH /api/users`
- **Headers**: `Authorization: Bearer <accessToken>`
- **Request Body**:
  ```json
  {
    "firstName": "Johnny",
    "bio": "Competitive Java Programmer",
    "year": 4,
    "section": "B"
  }
  ```
- **Response** (200 OK):
  ```json
  {
    "success": true,
    "data": {
      "user": { ... }
    }
  }
  ```

### 3. Upload Avatar
- **Route**: `POST /api/users/avatar`
- **Headers**: `Authorization: Bearer <accessToken>`, `Content-Type: multipart/form-data`
- **Request Body**: `avatar` file input
- **Response** (200 OK):
  ```json
  {
    "success": true,
    "message": "Avatar uploaded",
    "data": {
      "pfpLink": "http://..."
    }
  }
  ```

---

## Daily Schedule & Concepts (`/api/home`, `/api/study-materials`, `/api/challenges`) — Protected

### 1. Today's Plan (Concept + Challenges)
- **Route**: `GET /api/home/daily`
- **Response** (200 OK):
  ```json
  {
    "success": true,
    "data": {
      "concept": {
        "id": "uuid-material",
        "title": "Arrays & Strings",
        "difficulty": "Beginner"
      },
      "challenges": [
        {
          "id": "uuid-problem-1",
          "title": "Two Sum",
          "difficulty": "Easy"
        }
      ]
    }
  }
  ```

### 2. Get Study Materials
- **Route**: `GET /api/study-materials`
- **Response** (200 OK):
  ```json
  {
    "success": true,
    "data": {
      "materials": [
        {
          "id": "uuid-material",
          "title": "Binary Tree Traversal",
          "scheduledDate": "2026-06-17"
        }
      ]
    }
  }
  ```

### 3. Get Study Material detail by date
- **Route**: `GET /api/study-materials/date/:date`
- **Response** (200 OK):
  ```json
  {
    "success": true,
    "data": {
      "material": {
        "id": "uuid-material",
        "title": "Arrays",
        "description": "Markdown text description...",
        "codeExample": "class Solution { ... }",
        "links": []
      }
    }
  }
  ```

---

## Code Execution & Submissions (`/api/submissions`) — Protected

### 1. Run Code (Dry Run against Sample Input)
- **Route**: `POST /api/submissions/run`
- **Request Body**:
  ```json
  {
    "problemId": "uuid-problem",
    "code": "public class Solution { ... }",
    "stdin": "5\n1 2 3 4 5"
  }
  ```
- **Response** (200 OK):
  ```json
  {
    "success": true,
    "data": {
      "verdict": "Accepted",
      "stdout": "5",
      "stderr": "",
      "runtimeMs": 42
    }
  }
  ```

### 2. Submit Code (Judge against Hidden Cases)
- **Route**: `POST /api/submissions/submit`
- **Request Body**:
  ```json
  {
    "problemId": "uuid-problem",
    "code": "public class Solution { ... }"
  }
  ```
- **Response** (200 OK):
  ```json
  {
    "success": true,
    "data": {
      "verdict": "Accepted",
      "runtimeMs": 105,
      "passedCases": 12,
      "totalCases": 12,
      "testResults": [
        {
          "id": "tc-id",
          "caseType": "Sample",
          "status": "Passed",
          "input": "...",
          "expected": "...",
          "actual": "...",
          "timeMs": 8
        }
      ]
    }
  }
  ```

---

## Analytics APIs (`/api/analytics`) — Protected

### 1. Get User Dashboard Analytics
- **Route**: `GET /api/analytics/me?range=7d`
- **Response** (200 OK):
  ```json
  {
    "success": true,
    "data": {
      "totalSolved": 18,
      "totalAttempted": 22,
      "totalSubmissions": 45,
      "difficultyBreakdown": { "Easy": 10, "Medium": 6, "Hard": 2 },
      "verdictBreakdown": { "Accepted": 18, "Wrong Answer": 15, "Time Limit Exceeded": 2 },
      "trend": [
        { "date": "2026-06-15", "submissions": 4, "accepted": 2 }
      ]
    }
  }
  ```

### 2. Get Activity Heatmap
- **Route**: `GET /api/analytics/me/heatmap`
- **Response** (200 OK):
  ```json
  {
    "success": true,
    "data": {
      "heatmap": {
        "2026-06-15": 3,
        "2026-06-16": 5
      }
    }
  }
  ```

---

## Admin API Services (`/api/superUserAdmin/*`) — Admin Only

- **POST `/api/superUserAdmin/login`**: Authenticate administrator account.
- **GET `/api/superUserAdmin/users`**: List all registered student details.
- **PATCH `/api/superUserAdmin/users/:id/status`**: Ban/activate a student.
- **POST `/api/superUserAdmin/problems`**: Create a new problem description and configurations.
- **PATCH `/api/superUserAdmin/problems/:id`**: Edit existing problem columns, topics, and test case tables.
- **DELETE `/api/superUserAdmin/problems/:id`**: Delete a problem.
- **POST `/api/superUserAdmin/scheduler/concept`**: Assign daily concept study material.
- **POST `/api/superUserAdmin/scheduler/challenges`**: Assign daily list of problem IDs.
- **GET `/api/superUserAdmin/scheduler/calendar`**: Fetch scheduled assignments calendar mapping.
- **GET `/api/superUserAdmin/analytics/overview`**: Summary dashboard calculations.
