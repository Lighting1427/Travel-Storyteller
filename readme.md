# 🏛️ Travel Storyteller: AI-Powered Local Guide

**Travel Storyteller** คือแอปพลิเคชันเว็บที่เปลี่ยนสมาร์ทโฟนของคุณให้เป็นไกด์นำเที่ยวส่วนตัวที่ชาญฉลาด โดยใช้พลังของ AI ในการดึงข้อมูลประวัติศาสตร์และเรื่องราวที่น่าสนใจรอบตัวคุณมาเล่าให้ฟังแบบสดๆ พร้อมเสียงบรรยายภาษาไทย

## ✨ คุณสมบัติหลัก
- **📍 Real-time Location**: ระบุตำแหน่งของคุณผ่าน GPS และค้นหาสถานที่สำคัญรอบตัวในรัศมี 5 กม.
- **🏰 Historical Insight**: ค้นหาข้อมูลเชิงลึกของสถานที่ประวัติศาสตร์ วัด แหล่งท่องเที่ยว และธรรมชาติ
- **🎙️ AI Storytelling**: เล่าเรื่องราวแบบพอดแคสต์ประวัติศาสตร์ โดยใช้ **Typhoon LLM** (v2.5) เพื่อความสละสลวยและความถูกต้องของภาษาไทย
- **🌐 Web Context Augmentation**: รวมข้อมูลสดจากอินเทอร์เน็ตผ่าน **Tavily Search** เพื่อให้เรื่องเล่ามีข้อมูลที่ทันสมัยและแม่นยำ
- **🔊 Thai TTS**: ระบบอ่านออกเสียงภาษาไทยที่ฟังดูเป็นธรรมชาติผ่าน **Vachanatts**
- **📱 Premium Mobile-First Design**: หน้าจอแบบ Glassmorphism ที่สวยงาม ใช้งานง่ายบนมือถือ

---

## 🛠️ การติดตั้งและเริ่มต้นใช้งาน

### 1. การตั้งค่า Backend (Python FastAPI)
1. เข้าไปที่โฟลเดอร์ `backend`
2. สร้าง Virtual Environment:
   ```bash
   python -m venv venv
   source venv/bin/activate  # สำหรับ Windows: venv\Scripts\activate
   ```
3. ติดตั้ง Dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. สร้างไฟล์ `.env` ใน root directory (หรือในโฟลเดอร์โปรเจกต์) และระบุ API Keys:
   ```env
   GEOAPIFY_API_KEY=your_key_here
   TYPHOON_API_KEY=your_key_here
   TAVILY_API_KEY=your_key_here
   ```
5. รันเซิร์ฟเวอร์ Backend:
   ```bash
   python -m uvicorn main:app --port 8000 --reload
   ```

### 2. การตั้งค่า Frontend (React Vite)
1. เข้าไปที่โฟลเดอร์ `frontend`
2. ติดตั้ง Node Modules:
   ```bash
   npm install
   ```
3. รันเซิร์ฟเวอร์ Frontend:
   ```bash
   npm run dev
   ```
4. เข้าใช้งานผ่านเบราว์เซอร์ที่ `http://localhost:5173`

---

## 🚀 เทคโนโลยีที่ใช้
- **Frontend**: React, Vite, TailwindCSS, Lucide-React
- **Backend**: FastAPI (Python)
- **AI / API**:
  - **Typhoon AI (Llama 3 Based)**: การประมวลผลภาษาไทยและสร้างเรื่องเล่า
  - **Tavily AI**: การค้นหาข้อมูลเชิงลึกบนโลกอินเทอร์เน็ต
  - **Geoapify**: ข้อมูลสถานที่และพิกัด (Places API)
  - **Vachanatts**: การแปลงข้อความเป็นเสียงภาษาไทย (TTS)

## 📝 วิธีใช้งาน
1. **อนุญาตการเข้าถึง GPS**: เพื่อให้แอปค้นหาสถานที่รอบตัวคุณได้
2. **เลือกสถานที่**: คลิกที่สถานที่ในลิสต์เพื่อดูรายละเอียดเบื้องต้น
3. **กดปุ่ม Play**: เพื่อให้ AI เริ่มรวบรวมข้อมูลและเล่าเรื่องราวให้คุณฟัง
4. **ระบุความต้องการพิเศษ**: คุณสามารถพิมพ์บอก AI ได้ว่าอยากฟังเรื่องแนวไหน (เช่น "เล่าเรื่องผีของวัดนี้" หรือ "บอกพิกัดของกินใกล้ๆ")

---
*โปรเจกต์นี้สร้างขึ้นเพื่อเป็นส่วนหนึ่งของการพัฒนา AI Application ที่ตอบโจทย์การท่องเที่ยวเชิงวัฒนธรรมในประเทศไทย*
