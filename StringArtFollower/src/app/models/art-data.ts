export interface ArtData {
  fileName: string;
  pinCount: number;
  lineCount: number;
  thickness: number;
  threadLength: string;
  generatedDate: string;
  savedDate: string;
  lastCompletedStep: number;
  totalSteps: number;
  pins: number[];
  instructions: string[];
  tips: string[];
}
