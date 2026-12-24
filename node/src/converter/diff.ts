import { convertString } from "../utils/values.js";

export type TranscriptionDiff = {
  mistakeWord: string;
  correctWord: string;
  beforeContext: string;
  afterContext: string;
};

export type TranscriptionCorrection = {
  diff: TranscriptionDiff[];
};

export function convertToTranscriptionDiff(
  data: any
) {
  return {
    mistakeWord: convertString(data.mistakeWord),
    correctWord: convertString(data.correctWord),
    beforeContext: convertString(data.beforeContext),
    afterContext: convertString(data.afterContext),
  }
}

export function convertToTranscriptionCorrection(
  data: any
): TranscriptionCorrection {
  return {
    diff: Array.isArray(data.diff)
      ? data.diff.map(convertToTranscriptionDiff)
      : [],
  };
}

export function applyTranscriptionDiff(
  text: string,
  diffs: TranscriptionDiff[]
): string {
  const edits: {
    start: number;
    end: number;
    replacement: string;
  }[] = [];

  for (const diff of diffs) {
    const {
      mistakeWord,
      correctWord,
      beforeContext,
      afterContext,
    } = diff;

    if (!mistakeWord || mistakeWord === correctWord) {
      continue;
    }

    const target =
      beforeContext + mistakeWord + afterContext;

    const index = text.indexOf(target);

    // 完全一致しない場合はスキップ
    if (index === -1) {
      console.warn("Target not found:", diff);
      continue;
    }

    // 複数箇所に一致する場合はスキップ
    if (text.indexOf(target, index + 1) !== -1) {
      console.warn("Ambiguous target:", diff);
      continue;
    }

    const start = index + beforeContext.length;
    const end = start + mistakeWord.length;

    // 他の修正箇所と重複する場合はスキップ
    if (edits.some(e => start < e.end && end > e.start)) {
      console.warn("Overlapping edit:", diff);
      continue;
    }

    edits.push({
      start,
      end,
      replacement: correctWord,
    });
  }

  // 後方から置換することでインデックスのずれを防ぐ
  edits.sort((a, b) => b.start - a.start);

  let result = text;

  for (const edit of edits) {
    result =
      result.slice(0, edit.start) +
      edit.replacement +
      result.slice(edit.end);
  }

  return result;
}