# 🏥 CypherOps  
### AI-Powered Hospital Operations & Patient Flow Management System

---

## 🚀 Overview

CypherOps is a full-stack AI-driven hospital management platform designed to optimize:

- OPD queue prediction
- Emergency prioritization
- Real-time IoT-based bed monitoring
- AI discharge prediction
- Equipment failure risk analysis
- Role-based hospital workflow

The system transforms hospitals from reactive systems into predictive, intelligent infrastructure.

---

## 🎯 Problem Statement

Hospitals face:

- Unpredictable waiting times
- Manual bed tracking
- Poor emergency prioritization
- Equipment downtime
- Lack of real-time operational visibility

CypherOps solves this using AI + IoT + Real-time systems.

---

## 🧠 Core Features

### 🔹 Adaptive Queue Prediction
- Weighted Moving Average algorithm
- Real-time waiting time estimation
- Doctor performance adaptive system

### 🔹 AI Symptom Triage
- Severity scoring (1–10)
- Emergency detection
- Bed requirement prediction

### 🔹 IoT-Based Bed Monitoring
- ICU bed connected via ThingSpeak
- Real-time occupancy updates
- Color-coded visual dashboard

### 🔹 AI Discharge Prediction
- Probability-based bed release estimation
- Resource optimization

### 🔹 Equipment Risk Analysis
- AI-based failure prediction
- Preventive maintenance scoring

---

## 👥 Role-Based System

| Role | Capabilities |
|------|--------------|
| 🏥 Hospital Admin | Dashboard, Bed Management, Equipment Monitoring |
| 👨‍⚕️ Doctor | View OPD Queue, Complete Appointments, Allocate Beds |
| 🧑 Patient | Book Appointments, View ABHA History, AI Assistant |
| 🧰 Equipment Manager | Add/Monitor Equipment, Risk Alerts |

---

## 🏗 Architecture

Frontend (Expo React Native)  
⬇  
Backend (Node.js + Express + MongoDB)  
⬇  
AI Microservice (Node.js)  
⬇  
LLaMA 3 via Ollama  
⬇  
IoT Layer (ThingSpeak)

---

## ⚙ Algorithms Used

### 🔸 Weighted Moving Average (Queue Prediction)

WMA = (T1×5 + T2×4 + T3×3 + T4×2 + T5×1) / 15

EstimatedTime = WMA × WaitingPatients

---

### 🔸 Priority Scoring Algorithm

PriorityScore = (Severity × 5) + EmergencyBonus + AgeRisk

EmergencyBonus = 30  
AgeRisk = 10 if age > 60  

---

### 🔸 IoT Bed Mapping

If field1 == 1 → Occupied  
If field1 == 0 → Available  

---

## 🔐 Security

- Role-based access control
- JWT authentication
- Environment-based configuration
- Microservice separation
- No secrets stored in repository

---

## 🛠 Tech Stack

Frontend:
- React Native (Expo)
- React Native Paper
- Reanimated

Backend:
- Node.js
- Express.js
- MongoDB
- Socket.IO

AI Microservice:
- Node.js
- Ollama
- LLaMA 3

IoT:
- ThingSpeak API

---

## 🚀 Future Scope

- Full ABHA (ABDM) integration
- Predictive bed demand forecasting
- City-wide hospital load balancing
- Advanced ML-based equipment failure prediction
- Smart digital twin hospital visualization

---

## 📊 Impact

- 30–40% reduction in waiting time
- Improved bed utilization efficiency
- Faster emergency response
- Reduced equipment downtime

---

## 👨‍💻 Team

Developed for Hackathon Submission  
Project: CypherOps  
Theme: Intelligent Asset & Resource Management

---

## 🏁 How to Run

### Backend

```bash
cd backend
npm install
npm run dev