export enum Ethnicity {
  NORDIC = "Nordic (นอร์ดิก)",
  ALPINE = "Alpine (แอลไพน์)",
  MEDITERRANEAN = "Mediterranean (เมดิเตอร์เรเนียน)",
  NON_EUROPEAN = "Non-European (ไม่ใช่ชาวยุโรป)"
}

export interface Suspect {
  id: string;
  name: string;
  thaiName: string;
  caseNo: string;
  phone: string;
  status: string;
  religion: string;
  address: string;
  country: string;
  nationality: string; // The "Sanyachat"
  thaiNationality: string;
  dob: string;
  age: number;
  weight: number;
  height: number;
  gender: string;
  occupation: string;
  skinColor: string;
  eyeColor: string;
  hairColor: string;
  distinguishingMarks: string; // "Tamni"
  handedness: string; // "Mu thi thanat"
  tattoo: string; // "Roi sak"
  description: string; // The long text from the PDF
  sketchUrl: string; 
  correctEthnicity: Ethnicity;
  isTheOutlier: boolean;
}

export interface Message {
  role: 'user' | 'model';
  text: string;
}

export interface GameState {
  currentView: 'INTRO' | 'DASHBOARD' | 'INTERROGATION' | 'CONCLUSION';
  selectedSuspectId: string | null;
  questionsRemaining: Record<string, number>;
  suspectClassifications: Record<string, Ethnicity | null>; // User's guess per suspect
  chatHistory: Record<string, Message[]>;
  gameResult: 'WIN' | 'LOSE' | null;
}