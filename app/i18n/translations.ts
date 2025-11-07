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
  enterYourName: string;
  eggCollection: string;
  sizeEggs: string;
  feedVolume: string;
  feedVolumeKg: string;
  deadChickenCount: string;
  sickChickenCount: string;
  sickChickenCause: string;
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
    enterYourName: 'Enter your name',
    eggCollection: 'Egg Collection',
    sizeEggs: 'Size {size} Eggs',
    feedVolume: 'Feed Volume',
    feedVolumeKg: 'Feed Volume (kg)',
    deadChickenCount: 'Dead Chicken Count',
    sickChickenCount: 'Sick Chicken Count',
    sickChickenCause: 'Cause of Sick Chickens (if known)',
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
    enterYourName: 'กรอกชื่อของคุณ',
    eggCollection: 'จำนวนไข่แต่ละไซส์',
    sizeEggs: '🐣ไข่ไซส์ {size}',
    feedVolume: 'ปริมาณอาหาร',
    feedVolumeKg: 'ปริมาณอาหาร (กก.)',
    deadChickenCount: '☠️จำนวนไก่ตาย',
    sickChickenCount: 'จำนวนไก่ป่วย',
    sickChickenCause: 'สาเหตุไก่ป่วย (ถ้าทราบ)',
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
