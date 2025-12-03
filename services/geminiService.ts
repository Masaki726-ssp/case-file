import { GoogleGenAI, Chat } from "@google/genai";
import { SYSTEM_INSTRUCTION_TEMPLATE, SUSPECTS } from '../constants';
import { Message } from '../types';

let client: GoogleGenAI | null = null;

const getClient = (): GoogleGenAI => {
  if (!client) {
    client = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }
  return client;
};

export const createChatSession = (suspectId: string, history: Message[]) => {
  const suspect = SUSPECTS.find(s => s.id === suspectId);
  if (!suspect) throw new Error("Suspect not found");

  const ai = getClient();
  
  const systemInstruction = SYSTEM_INSTRUCTION_TEMPLATE
    .replace('{{THAI_NAME}}', suspect.thaiName)
    .replace('{{AGE}}', suspect.age.toString())
    .replace('{{DESCRIPTION}}', suspect.description)
    .replace('{{NATIONALITY}}', suspect.thaiNationality)
    .replace('{{RESIDENCE}}', suspect.address + " " + suspect.country);

  const chat: Chat = ai.chats.create({
    model: 'gemini-2.5-flash',
    config: {
      systemInstruction: systemInstruction,
      temperature: 0.7,
      maxOutputTokens: 150, 
    },
    history: history.map(h => ({
      role: h.role,
      parts: [{ text: h.text }]
    }))
  });

  return chat;
};

export const sendMessageToSuspect = async (suspectId: string, message: string, history: Message[]): Promise<string> => {
  try {
    const chat = createChatSession(suspectId, history);
    const result = await chat.sendMessage({ message });
    return result.text || "...";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "เกิดข้อผิดพลาดในการติดต่อ...";
  }
};