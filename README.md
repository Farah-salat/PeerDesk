# PeerDesk — Peer Tutor & Study Session Booking Platform

**SDG Goal:** SDG 4 — Quality Education (Targets 4.3: Access to technical and higher education & 4.4: Skills for work)

## Problem Statement (Day 0)
University and TVET learners in Kenya struggle to find and book affordable peer tutoring for difficult technical subjects because peer study sessions are unorganized and seat availability is unclear. My MVP lets them filter peer study sessions by subject and academic level, book an open seat, and track their completed learning sessions. I will know it helps when a learner can search for a subject, book an available study session in under a minute, and track their completed sessions on their dashboard.

## Core Workflow
1. **Authentication & Roles (`learner` vs `tutor`):** Users register and log in securely with JWT authentication.
2. **Session Management (`tutor`):** Tutors create, update, and delete peer study sessions with subject, academic level, schedule, and seat capacity.
3. **Discovery & Booking (`learner`):** Learners filter and paginate available sessions via the API, book an open seat without overbooking, and track their booked/completed sessions on a mobile-first (`360px`) React dashboard.

## AI Tools Declaration
AI assistance (Google Gemini) was used during development for architectural planning, boilerplate structuring, and debugging. Every module, schema, guard, and React component is understood and maintained by the author.
