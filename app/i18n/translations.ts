// Translation system for Thai and English

export type Language = 'en' | 'th';

export interface Translations {
  // Header
  appTitle: string;
  devMode: string;
  visitorMode: string;
  logout: string;
  login: string;

  // Welcome Message
  dailyFarmReport: string;
  welcomeMessage: string;
  loggedInAs: string;

  // User Profile
  userProfile: string;
  displayName: string;
  userId: string;
  statusMessage: string;
  pictureUrl: string;

  // LIFF Info
  liffInfo: string;
  liffVersion: string;
  language: string;
  inClient: string;
  os: string;
  lineVersion: string;
  isApiAvailable: string;
  yes: string;
  no: string;

  // Report Form
  fromtitle: string;
  reporterName: string;
  farmName: string;
  enterYourName: string;
  enterFarmName: string;
  editFarmName: string;
  saveFarmName: string;
  cancelEdit: string;
  eggInfoTitle: string;
  eggCollectionTitle: string;
  eggCollection: string;
  sizeEggs: string;
  damagedEggs: string;
  chickenInfoTitle: string;
  feedVolume: string;
  feedVolumeKg: string;
  deadChickenCount: string;
  sickChickenCount: string;
  sickChickenCause: string;
  sickChickenCauses: string;
  sickChickenCauseOptions: {
    respiratory: string;
    digestive: string;
    behavioral: string;
    neurological: string;
    unknown: string;
  };
  currentChickenPopulation: string;
  submitReport: string;
  submitting: string;
  testSubmit: string;
  testing: string;

  // Actions
  liffActions: string;
  sendMessageToChat: string;
  enterYourMessage: string;
  sendMessage: string;
  sending: string;
  openLineApp: string;
  closeLiffWindow: string;

  // Status
  status: string;
  liffReady: string;
  loggedIn: string;

  // Messages
  loading: string;
  pleaseWait: string;
  liffError: string;
  retry: string;

  // Success popup
  successTitle: string;
  consecutiveDaysMessage: string;
  submitAnotherReport: string;
  close: string;
}

export const translations: Record<Language, Translations> = {
  en: {
    // Header
    appTitle: 'LIFF Demo App',
    devMode: '🔧 Dev',
    visitorMode: '👁️ Visitor',
    logout: 'Logout',
    login: 'Login with LINE',

    // Welcome Message
    dailyFarmReport: 'Daily Farm Report',
    welcomeMessage: 'Welcome! Please submit your daily chicken farm report below.',
    loggedInAs: 'Logged in as:',

    // User Profile
    userProfile: 'User Profile',
    displayName: 'Display Name',
    userId: 'User ID',
    statusMessage: 'Status Message',
    pictureUrl: 'Picture URL',

    // LIFF Info
    liffInfo: 'LIFF Information',
    liffVersion: 'LIFF Version',
    language: 'Language',
    inClient: 'In LINE Client',
    os: 'Operating System',
    lineVersion: 'LINE Version',
    isApiAvailable: 'API Available',
    yes: 'Yes',
    no: 'No',

    // Report Form
    fromtitle: 'Chicken Farm Daily Report',
    reporterName: 'Reporter Name',
    farmName: 'Farm Name',
    enterYourName: 'Enter your name',
    enterFarmName: 'Enter farm name',
    editFarmName: 'Edit Farm Name',
    saveFarmName: 'Save',
    cancelEdit: 'Cancel',
    eggInfoTitle: 'Egg Information',
    eggCollectionTitle: 'Number of Eggs Collected by Size (pieces)',
    eggCollection: 'Egg Collection',
    sizeEggs: 'Size {size} Eggs',
    damagedEggs: 'Damaged Eggs',
    chickenInfoTitle: 'Chicken Information',
    feedVolume: 'Feed Volume',
    feedVolumeKg: 'Feed Volume Today (kg)',
    deadChickenCount: 'Number of Dead Chickens Today',
    sickChickenCount: 'Number of Sick Chickens Today',
    sickChickenCause: 'Cause of Sick Chickens (if known)',
    sickChickenCauses: 'Cause of Sick Chickens (observable symptoms)',
    sickChickenCauseOptions: {
      respiratory: 'Respiratory system (e.g., cold, swollen eyes)',
      digestive: 'Digestive system (e.g., diarrhea, loose droppings)',
      behavioral: 'Behavior (e.g., lethargic, not eating, separated from flock)',
      neurological: 'Nervous system (e.g., twisted neck, abnormal walking)',
      unknown: 'Unknown cause',
    },
    currentChickenPopulation: 'Current Chicken Population',
    submitReport: 'Submit Report',
    submitting: 'Submitting...',
    testSubmit: 'Test Submit',
    testing: 'Testing...',

    // Actions
    liffActions: 'LIFF Actions',
    sendMessageToChat: 'Send Message to Chat',
    enterYourMessage: 'Enter your message...',
    sendMessage: 'Send Message',
    sending: 'Sending...',
    openLineApp: 'Open LINE App',
    closeLiffWindow: 'Close LIFF Window',

    // Status
    status: 'Status',
    liffReady: 'LIFF Ready',
    loggedIn: 'Logged In',

    // Messages
    loading: 'Loading...',
    pleaseWait: 'Please wait...',
    liffError: 'LIFF Error',
    retry: 'Retry',

    // Success popup
    successTitle: '🎉 Success! 🎉',
    consecutiveDaysMessage: 'You have submitted for {days} consecutive days!',
    submitAnotherReport: 'Submit Another Report',
    close: 'Close',
  },
  th: {
    // Header
    appTitle: 'แอป LIFF สาธิต',
    devMode: '🔧 นักพัฒนา',
    visitorMode: '👁️ ผู้เยี่ยมชม',
    logout: 'ออกจากระบบ',
    login: 'เข้าสู่ระบบด้วย LINE',

    // Welcome Message
    dailyFarmReport: 'รายงานฟาร์มไก่ประจำวัน',
    welcomeMessage: 'ยินดีต้อนรับ! กรุณากรอกรายงานฟาร์มไก่ประจำวันด้านล่าง',
    loggedInAs: 'เข้าสู่ระบบในชื่อ:',

    // User Profile
    userProfile: 'โปรไฟล์ผู้ใช้',
    displayName: 'ชื่อที่แสดง',
    userId: 'รหัสผู้ใช้',
    statusMessage: 'ข้อความสถานะ',
    pictureUrl: 'URL รูปภาพ',

    // LIFF Info
    liffInfo: 'ข้อมูล LIFF',
    liffVersion: 'เวอร์ชัน LIFF',
    language: 'ภาษา',
    inClient: 'ใน LINE Client',
    os: 'ระบบปฏิบัติการ',
    lineVersion: 'เวอร์ชัน LINE',
    isApiAvailable: 'API พร้อมใช้งาน',
    yes: 'ใช่',
    no: 'ไม่',

    // Report Form
    fromtitle: 'แบบฟอร์มรายงาน',
    reporterName: 'ชื่อผู้รายงาน',
    farmName: 'ชื่อฟาร์ม',
    enterYourName: 'กรอกชื่อของคุณ',
    enterFarmName: 'กรอกชื่อฟาร์ม',
    editFarmName: 'แก้ไขชื่อฟาร์ม',
    saveFarmName: 'บันทึก',
    cancelEdit: 'ยกเลิก',
    eggInfoTitle: 'ข้อมูลไข่',
    eggCollectionTitle: 'จำนวนไข่แต่ละไซส์ที่เก็บได้ (ฟอง)',
    eggCollection: 'จำนวนไข่แต่ละไซส์',
    sizeEggs: 'ไซส์ {size}',
    damagedEggs: 'ไข่เสีย',
    chickenInfoTitle: 'ข้อมูลไก่',
    feedVolume: 'ปริมาณอาหาร',
    feedVolumeKg: 'ปริมาณอาหารที่ให้ไก่วันนี้ (กิโลกรัม)',
    deadChickenCount: 'จำนวนไก่ตายวันนี้ (ตัว)',
    sickChickenCount: 'จำนวนไก่ป่วยวันนี้ (ตัว)',
    sickChickenCause: 'สาเหตุไก่ป่วย (ถ้าทราบ)',
    sickChickenCauses: 'สาเหตุไก่ป่วย (สังเกตจากอาการ)',
    sickChickenCauseOptions: {
      respiratory: '1. ระบบทางเดินหายใจ เช่น หวัด, ตาบวม',
      digestive: '2. ระบบทางเดินอาหาร เช่น ท้องเสีย, ถ่ายเหลว',
      behavioral: '3. พฤติกรรม เช่น ซึม, ไม่กินอาหาร, แยกออกจากฝูง',
      neurological: '4. ระบบประสาท เช่น คอบิด, เดินเซ',
      unknown: '5. ไม่ทราบสาเหตุ',
    },
    currentChickenPopulation: 'จำนวนไก่ปัจจุบัน',
    submitReport: 'ส่งรายงาน',
    submitting: 'กำลังส่ง...',
    testSubmit: 'ทดสอบส่ง',
    testing: 'กำลังทดสอบ...',

    // Actions
    liffActions: 'การกระทำ LIFF',
    sendMessageToChat: 'ส่งข้อความไปยังแชท',
    enterYourMessage: 'กรอกข้อความของคุณ...',
    sendMessage: 'ส่งข้อความ',
    sending: 'กำลังส่ง...',
    openLineApp: 'เปิดแอป LINE',
    closeLiffWindow: 'ปิดหน้าต่าง LIFF',

    // Status
    status: 'สถานะ',
    liffReady: 'LIFF พร้อม',
    loggedIn: 'เข้าสู่ระบบแล้ว',

    // Messages
    loading: 'กำลังโหลด...',
    pleaseWait: 'กรุณารอสักครู่...',
    liffError: 'ข้อผิดพลาด LIFF',
    retry: 'ลองอีกครั้ง',

    // Success popup
    successTitle: '🎉 สำเร็จ! 🎉',
    consecutiveDaysMessage: 'คุณบันทึกติดกันได้ {days} วันแล้ว',
    submitAnotherReport: 'ส่งรายงานอีกครั้ง',
    close: 'ปิด',
  },
};

export function useTranslation(language: Language): Translations {
  return translations[language];
}
