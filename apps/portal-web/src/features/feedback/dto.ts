import { Feedback as BaseFeedback } from "@haivivi/pal-sdk-ts-fetch";

import { Feedback } from "./type";

export const toFeedback = (feedback: BaseFeedback): Feedback => {
  let name: string | undefined;
  let animation: string | undefined;
  try {
    const parsed = JSON.parse(feedback.content ?? "{}") as {
      name?: string;
      animation?: string;
    };
    name = parsed?.name;
    animation = parsed?.animation;
  } catch {
    // ignore parse errors; leave fields undefined
  }

  return {
    id: feedback.id,
    type: feedback.type,
    uid: feedback.uid,
    content: feedback.content,
    name,
    animation,
    createAt: feedback.createAt,
    updateAt: feedback.updateAt,
  };
};
