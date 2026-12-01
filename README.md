# ระบบจัดการคิวร้านตัดผม (Walk-in Queue & Status Tracker)

Next.js 14 (App Router) + Tailwind CSS + Firebase Firestore (Real-time `onSnapshot`) + Deploy บน Vercel

## โครงสร้างโปรเจกต์
```
app/
  layout.jsx            ฟอนต์ไทย + metadata
  page.jsx              หน้าแรก: สถานะคิวรวม
  admin/page.jsx        หน้าร้าน (PIN, เพิ่มคิว, ควบคุมคิว, QR, ล้างคิว)
  queue/[id]/page.jsx   หน้าลูกค้า (ไม่ต้องล็อกอิน)
  display/page.jsx      จอทีวี/ไอแพดหน้าร้าน
components/             QRModal, QueueOverview
hooks/useTodayQueues.js Real-time listener
lib/firebase.js         เริ่มต้น Firebase (lazy)
lib/queue.js            บริการ/ช่าง + ฟังก์ชันจัดการคิว
firestore.rules         กฎ Firestore
```

## 1) สร้าง Firebase (ฟรี)
1. เข้า https://console.firebase.google.com → **Add project** → ตั้งชื่อ → สร้างโปรเจกต์
2. เมนู **Build → Firestore Database → Create database** → เลือก **Start in production mode** → เลือก location (เช่น `asia-southeast1` สิงคโปร์)
3. แท็บ **Rules** → วางเนื้อหาจากไฟล์ `firestore.rules` → **Publish**
4. **Project settings (ไอคอนเฟือง) → General → Your apps → Web (`</>`)** → ตั้งชื่อแอป → จะได้ `firebaseConfig`
5. นำค่าไปใส่ใน `.env.local` ตามตัวอย่าง `.env.example`

## 2) รันบนเครื่อง
```bash
npm install
cp .env.example .env.local   # แล้วแก้ค่าให้ครบ
npm run dev
```
เปิด http://localhost:3000 — หน้าร้านอยู่ที่ `/admin` (PIN ตาม `NEXT_PUBLIC_ADMIN_PIN`)
ทดสอบ build: `npm run build`

> ทดสอบ QR บนมือถือ: เปิดผ่าน IP เครื่อง เช่น `http://192.168.x.x:3000/admin` เพื่อให้ QR ชี้ไปที่ที่มือถือเข้าถึงได้ (หรือทดสอบหลัง Deploy)

## 3) Push ขึ้น GitHub
```bash
git init
git add .
git commit -m "init barber queue"
git branch -M main
git remote add origin https://github.com/<user>/<repo>.git
git push -u origin main
```

## 4) Deploy บน Vercel
1. https://vercel.com → **Add New → Project** → Import repo
2. Framework จะตรวจเป็น Next.js อัตโนมัติ
3. เปิด **Environment Variables** แล้วเพิ่มทั้ง 7 ตัวตาม `.env.example`
   (`NEXT_PUBLIC_FIREBASE_*` 6 ตัว + `NEXT_PUBLIC_ADMIN_PIN`)
4. กด **Deploy** — ได้ URL เช่น `https://your-shop.vercel.app`
5. ถ้าแก้ env ภายหลัง ต้อง **Redeploy** เพราะค่า `NEXT_PUBLIC_*` ถูกฝังตอน build

## วิธีใช้งานจริง
- พนักงานเปิด `/admin` → กรอกชื่อ/บริการ/ช่าง → กด **เพิ่มคิว** → QR Code ขึ้นให้ลูกค้าสแกนทันที
- ลูกค้าสแกนแล้วเห็นสถานะคิวของตัวเองแบบ Real-time (ฟ้า → เหลือง → เขียว)
- เปิด `/display` บนทีวีหน้าร้าน
- เริ่มวันใหม่ กด **ล้างคิวประจำวัน** (เลขคิวกลับไปเริ่มที่ A01)

## ปรับแต่ง
แก้รายการบริการและชื่อช่างที่ `lib/queue.js` (`SERVICES`, `BARBERS`)

## ความปลอดภัย (ควรทราบ)
- `NEXT_PUBLIC_ADMIN_PIN` ถูกฝังในโค้ดฝั่งเบราว์เซอร์ จึงเป็นเพียงด่านกันลูกค้าเผลอเข้าเท่านั้น ไม่ใช่ความปลอดภัยจริง
- Rules ที่ให้ไว้เปิดเขียนได้ทุกคน เพื่อให้ทำงานได้โดยไม่ต้องมีระบบล็อกอิน ซึ่งเหมาะกับร้านเล็กๆ ถ้าต้องการเข้มงวดขึ้น ให้เปลี่ยนไปใช้ Firebase Authentication ให้ฝั่งร้าน แล้วแก้ rules เป็น `allow write: if request.auth != null;` ส่วน `read` ให้ลูกค้ายังเปิดอ่านได้
- ตั้ง **Budget alert** ใน Google Cloud เพื่อกันค่าใช้จ่ายเกินคาด (แผนฟรี Spark มีโควตาเพียงพอสำหรับร้านเดียว)
