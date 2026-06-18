This is the prompt I would use if I were designing this in Figma using AI. It is detailed enough that the AI understands not only the UI but also the functionality, navigation, user experience, and the entire system.

---

# MASTER FIGMA AI PROMPT

Design a modern, minimal, clean web application UI for a coding learning platform. The attached wireframes define the layout and page structure. Preserve the layout, spacing, and navigation shown in the wireframes while enhancing them into a polished, professional interface suitable for students and programmers.

The design should be responsive, modern, elegant, and productivity-focused. Use a consistent design system, spacing, typography, colors, cards, and components throughout every page.

The application consists of two major roles:

* Student/User
* Administrator

Follow the navigation exactly as described below.

---

# APPLICATION FLOW

### Login

User enters Email/Username and Password.

Upon successful login

→ Navigate to Home Page.

Forgot Password opens password recovery.

Create Account redirects to Registration Page.

---

### Registration

The registration page should contain all required information to uniquely identify a user while avoiding unnecessary information.

## Required Fields

Personal Information

* First Name
* Last Name
* Username (Unique)
* Email Address (Unique)
* Password
* Confirm Password

Academic Information

* College Name
* Department
* Year of Study
* Section (Optional)
* Register Number / Roll Number (Unique)

Profile Information

* Profile Picture (Optional)
* Bio (Optional)

Preferences

Preferred Programming Language

Dropdown

* Java
* Python
* C
* C++
* JavaScript

Difficulty Preference

* Beginner
* Intermediate
* Advanced

Accept Terms & Conditions

Register Button

After successful registration

Display

"Account Created Successfully"

Redirect user to Login Page.

---

# User Identifiers

The following fields are permanent identifiers and cannot be edited later.

Display them as disabled on the Edit Profile page.

* Username
* Email
* Register Number
* College
* Department

These should have a lock icon indicating they are immutable.

---

# HOME PAGE

Contains

Today's Concept

Display a large card.

Example

Strings

Clicking it navigates to

Today's Study Material Page.

Today's Challenges

Display challenge cards.

Challenge 1

Challenge 2

Challenge 3

Clicking any challenge opens the Coding Question Page.

Navigation menu should contain

Study Materials

Challenges

Analysis

Profile

Logout

---

# STUDY MATERIAL PAGE

Shows today's learning material.

Each topic contains

* Topic Title
* Estimated Reading Time
* Difficulty
* Description
* Code Examples
* Syntax Highlighting
* Visual Diagrams where applicable
* Important Notes
* Common Mistakes
* Key Takeaways

Provide Previous Day and Next Day navigation.

Date Selector

Allows viewing study materials from previous dates.

---

# CHALLENGES PAGE

Display all challenges for a selected day.

Include Date Picker

Allows users to browse challenges from previous dates.

Each challenge card shows

Title

Difficulty

Estimated Time

Topics Covered

Completion Status

---

# QUESTION PAGE

Split screen layout.

Left Side

Problem Statement

Contains

Problem Title

Difficulty Badge

Problem Description

Input Format

Output Format

Constraints

Sample Input

Sample Output

Explanation

Hints (Optional)

Topics

Right Side

Code Editor

Language Selector

Supported Languages

Java

Python

C

C++

JavaScript

Buttons

Run Code

Submit

Reset

Theme Toggle

Font Size

Editor Settings

Below Editor

Tabs

Sample Case

Case 1

Case 2

Case 3

Custom Input

Output Section

Input

Expected Output

Actual Output

Execution Time

Memory Usage

Verdict

Accepted

Wrong Answer

Compilation Error

Runtime Error

Time Limit Exceeded

Submission History

---

# PROFILE PAGE

Profile Header

Profile Picture

Full Name

Username

Current Level

Current Streak

Total XP

Global Rank

Member Since

Programming Badge

About Me

Bio

Academic Information

College

Department

Year

Register Number

Programming Preferences

Preferred Language

Difficulty Preference

Statistics Summary

Problems Solved

Acceptance Rate

Longest Streak

Total Submissions

Current Rating

Achievements

Recent Activity

Recent Submissions

Badges Earned

Edit Profile Button

---

# EDIT PROFILE

Editable Fields

First Name

Last Name

Password

Profile Picture

Bio

Preferred Programming Language

Difficulty Preference

Year

Section

Non Editable (Locked)

Username

Email

College

Department

Register Number

Provide

Save Changes

Cancel

---

# ANALYSIS PAGE

The analysis page should function like a complete learning dashboard.

Provide a Date Range Selector

Examples

Today

Last 7 Days

Last Month

Custom

Example

January 3 2026

↓

February 3 2026

Every chart updates according to the selected period.

---

## Overview Cards

Problems Solved

Problems Attempted

Acceptance Rate

Current Rating

Current Streak

Longest Streak

Study Hours

Coding Hours

Average Solve Time

---

## Activity Heatmap

GitHub style contribution heatmap.

Displays coding activity every day.

---

## Performance Trend

Line graph showing

Problems Solved over time

Acceptance Rate

Rating Growth

---

## Difficulty Distribution

Pie Chart

Easy

Medium

Hard

---

## Topic Mastery

Progress bars.

Strings

Arrays

Searching

Sorting

Linked List

Stack

Queue

Trees

BST

Heap

Graph

Dynamic Programming

Greedy

Backtracking

Bit Manipulation

Recursion

Hashing

Each topic displays

Problems Solved

Accuracy

Average Time

Mastery Percentage

---

## Language Statistics

Programming Language Usage

Java

Python

C

C++

JavaScript

---

## Submission Analysis

Accepted

Wrong Answer

Compilation Error

Runtime Error

Time Limit Exceeded

Memory Limit Exceeded

Presentation Error

Show percentages.

---

## Average Solving Time

Easy

Medium

Hard

---

## Learning Consistency

Daily Streak

Weekly Streak

Monthly Activity

Most Active Day

Most Active Hour

---

## Progress Comparison

Compare selected time period against previous period.

Example

Jan 1–31

vs

Feb 1–28

Display

Increase in Problems Solved

Acceptance Improvement

Reduction in Wrong Answers

Time Improvement

Topic Growth

---

## Weak Areas

Automatically detect

Lowest Accuracy Topics

Most Failed Topics

Slowest Solving Topics

Recommend practice questions.

---

## Strengths

Highest Accuracy

Fastest Solving Topics

Most Consistent Topics

---

## Recent Activity

Recent submissions

Recent study materials completed

Recent achievements

---

## Milestones

First Accepted Solution

10 Problems

50 Problems

100 Problems

365 Day Streak

1000 Submissions

Topic Master

Perfect Week

---

## Personal Insights

Generate intelligent insights.

Examples

"You solve Array problems 35% faster than average."

"Graph problems have the lowest acceptance rate."

"You perform best during evening sessions."

"You improved acceptance rate by 18% this month."

---

# ADMIN PANEL

Administrator Dashboard

Overview Cards

Total Users

Active Users

Today's Logins

Total Problems

Study Materials

Submissions Today

Accepted %

Server Status

---

## User Management

Search Users

View Profile

Edit User

Deactivate User

Delete User

Reset Password

Promote to Admin

Export User Data

---

## Problem Management

Create Problem

Edit Problem

Delete Problem

Archive Problem

Difficulty

Tags

Topics

Starter Code

Hidden Test Cases

Sample Test Cases

Time Limit

Memory Limit

Supported Languages

---

## Study Material Management

Create Topic

Upload PDFs

Upload Videos

Markdown Editor

Attach Images

Code Blocks

Publish

Schedule Release

Edit Previous Materials

Delete Materials

---

## Daily Scheduler

Assign

Today's Concept

Today's Challenges

Future Schedule

Calendar View

Auto Publish

---

## Submission Monitoring

Live Submissions

Execution Logs

Compilation Errors

Average Runtime

Failed Test Cases

Language Statistics

---

## Analytics

Total Platform Growth

Daily Active Users

Retention Rate

Problem Completion Rate

Average Acceptance Rate

Popular Topics

Popular Languages

Most Attempted Problems

Least Solved Problems

Difficulty Trends

---

## Notifications

Send Announcement

Maintenance Notice

Contest Announcement

Scheduled Notification

Email Broadcast

---

## Contest Management (Future Ready)

Create Contest

Registration

Start Time

End Time

Leaderboard

Prizes

Freeze Rankings

---

## Roles

Super Admin

Admin

Content Manager

Question Reviewer

---

# DESIGN STYLE

* Minimal, clean, modern interface.
* Rounded cards with subtle shadows.
* Consistent spacing and typography.
* Light and dark mode support.
* Responsive for desktop and laptop.
* Smooth animations and transitions.
* Syntax-highlighted code editor.
* Interactive charts and graphs.
* Accessible color contrast.
* Professional educational platform aesthetic similar to LeetCode, HackerRank, GitHub, and Notion while maintaining a unique identity.

---

This prompt will produce a **complete, production-level UI/UX** for your platform while matching your wireframes and providing all missing screens and functionality, especially for **Create Account**, **Profile**, **Analysis**, and the **Admin Panel**.
