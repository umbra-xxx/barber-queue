💈 ระบบจัดการคิวร้านตัดผม (Barber Walk-in Queue)

เว็บแอปจัดการคิวสำหรับร้านตัดผมแบบ Walk-in ลูกค้าไม่ต้องสมัครสมาชิกหรือล็อกอิน แค่สแกน QR Code ก็ดูสถานะคิวของตัวเองได้แบบ Real-time ส่วนร้านค้าจัดการคิวผ่านหน้า Admin บนมือถือหรือแท็บเล็ต

Tech stack: Next.js 14 (App Router) · Tailwind CSS · Firebase Firestore (Real-time onSnapshot) · qrcode.react · Lucide Icons · Deploy บน Vercel


<img width="670" height="420" alt="image" src="https://github.com/user-attachments/assets/f4ed1eec-eb2e-4833-b288-75838b594a4c" />

หน้าจอทั้งหมด
เส้นทาง	ผู้ใช้	หน้าที่
/	ทุกคน	สถานะคิวรวมของร้าน + ปุ่มทางลัด
/admin	พนักงานร้าน	จัดการคิว (ต้องใส่ PIN)
/queue/[id]	ลูกค้า	ดูสถานะคิวของตัวเอง (ไม่ต้องล็อกอิน)
/display	จอทีวี/ไอแพดหน้าร้าน	แสดงเลขคิวปัจจุบันขนาดใหญ่
👨‍🔧 ฝั่งร้านค้า (/admin)
1) หน้ากรอก PIN

เข้า /admin จะเจอหน้ากรอกรหัส PIN 4 หลัก (ตั้งค่าใน NEXT_PUBLIC_ADMIN_PIN) เพื่อกันลูกค้าเผลอเข้ามา

<img width="232" height="182" alt="image" src="https://github.com/user-attachments/assets/cbe49525-1e52-4389-bc9d-07fe00d96c61" />

2) หน้าจัดการคิว
<img width="416" height="515" alt="image" src="https://github.com/user-attachments/assets/ba07569a-e450-4440-aee2-d3af6912a2de" />


ฟีเจอร์

เพิ่มคิวด่วน: กรอกชื่อเล่น เลือกบริการและช่าง ระบบรันเลขคิวอัตโนมัติ (A01, A02, …) โดยไม่ซ้ำแม้เพิ่มพร้อมกัน แล้วเด้ง QR Code ให้ลูกค้าสแกนทันที
คิวที่กำลังให้บริการ: แสดงเลขคิว ชื่อ บริการ และช่าง
เสร็จสิ้น & เรียกคิวถัดไป: ปิดคิวปัจจุบันและเรียกคิวถัดไปในปุ่มเดียว
ข้ามคิว: ข้ามคิวปัจจุบันแล้วเรียกคิวถัดไป (ลูกค้าจะเห็นสถานะสีแดง)
รายการคิวรอ: มีปุ่มเปิด QR Code (ลิงก์จริงตามโดเมนที่ใช้งานอยู่) และปุ่มข้ามคิวรายคน
ล้างคิวประจำวัน: ลบคิวทั้งหมดและเริ่มนับ A01 ใหม่ (มีหน้าต่างยืนยัน)
📱 ฝั่งลูกค้า (/queue/[id])

ลูกค้าสแกน QR Code ที่ร้านแล้วเปิดหน้านี้ ข้อมูลอัปเดตอัตโนมัติ ไม่ต้องรีเฟรช ตัวเลขคิวใหญ่ อ่านง่ายบนมือถือ

<img width="324" height="365" alt="image" src="https://github.com/user-attachments/assets/d583a250-eaed-4ed2-a1f1-142e071d5b18" />

สีสถานะ (Visual Status Indicator)
สีหน้าจอ	สถานะ	ข้อความที่ลูกค้าเห็น
🔵 ฟ้า	รอคิวตามปกติ (มีคิวรอก่อนหน้าตั้งแต่ 2 คิวขึ้นไป)	"รอคิวตามปกติ"
🟡 เหลือง	เหลืออีก 1 คิวจะถึงคิวคุณ	"เตรียมตัว! เหลืออีก 1 คิวจะถึงคิวของคุณ กรุณาเตรียมตัวเข้าร้านได้เลย"
🟢 เขียว	ถึงคิวแล้ว	"ถึงคิวของคุณแล้ว! เชิญเข้ารับบริการ"
⚪ เทา	บริการเสร็จสิ้นแล้ว	"เสร็จสิ้นแล้ว ขอบคุณที่ใช้บริการ"
🔴 แดง	ถูกข้ามคิว	"ข้ามคิวของคุณแล้ว กรุณาติดต่อพนักงานที่ร้าน"
การคำนวณเวลารอโดยประมาณ
เวลารอ = ผลรวมเวลาบริการของคิวที่รออยู่ก่อนหน้า
       + เวลาที่เหลือของคิวที่กำลังให้บริการ (เวลาบริการ - เวลาที่ผ่านไป)
🖥 หน้าแรก (/) และจอหน้าร้าน (/display)

หน้าแรก /: แสดงคิวที่กำลังให้บริการ จำนวนคิวที่รออยู่ และเลขคิวที่รอทั้งหมด (ไม่แสดงชื่อลูกค้าเพื่อความเป็นส่วนตัว) พร้อมปุ่มทางลัดไป /admin และ /display

จอหน้าร้าน /display: เปิดบนทีวีหรือไอแพดหน้าร้าน แสดงเลขคิวปัจจุบันขนาดใหญ่เต็มจอ พร้อมคิวถัดไป

<img width="341" height="251" alt="image" src="https://github.com/user-attachments/assets/a62dda5d-4720-434b-8147-8622c72a2ede" />

โครงสร้างโปรเจกต์
app/
  layout.jsx            ฟอนต์ไทย + metadata
  page.jsx              หน้าแรก
  admin/page.jsx        หน้าร้าน (PIN, เพิ่มคิว, ควบคุมคิว, QR, ล้างคิว)
  queue/[id]/page.jsx   หน้าลูกค้า
  display/page.jsx      จอหน้าร้าน
components/             QRModal, QueueOverview
hooks/useTodayQueues.js Real-time listener ของคิววันนี้
lib/firebase.js         เริ่มต้น Firebase
lib/queue.js            รายการบริการ/ช่าง + ฟังก์ชันจัดการคิว
firestore.rules         กฎ Firestore
โครงสร้างข้อมูล (Firestore)

queues/{id}

date, seq, number ("A01"), name,
serviceId, serviceName, duration (นาที), barber,
status: "waiting" | "serving" | "done" | "skipped",
createdAt, startedAt, finishedAt

counters/{YYYY-MM-DD} → { last: <เลขคิวล่าสุดของวัน> }

การติดตั้งและใช้งาน
Environment Variables (.env.local)
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=
NEXT_PUBLIC_ADMIN_PIN=1234
ตั้งค่า Firebase
สร้างโปรเจกต์ที่ Firebase Console → เปิด Firestore Database (production mode)
แท็บ Rules → วางเนื้อหาจาก firestore.rules → Publish
Project settings → Your apps → Web (</>) → คัดลอกค่า config ไปใส่ .env.local
รันในเครื่อง
bash
npm install
npm run dev

เปิด http://localhost:3000

ทดสอบ QR บนมือถือ: เปิดแอดมินผ่าน IP ของเครื่อง เช่น http://192.168.x.x:3000/admin หรือทดสอบหลัง Deploy

Deploy บน Vercel
Push โค้ดขึ้น GitHub
Vercel → Add New → Project → Import repo
ใส่ Environment Variables ทั้ง 7 ตัวข้างต้น → Deploy
แก้ env ภายหลังต้อง Redeploy (ค่า NEXT_PUBLIC_* ถูกฝังตอน build)
ปรับแต่งบริการและช่าง

แก้ที่ lib/queue.js → SERVICES และ BARBERS
