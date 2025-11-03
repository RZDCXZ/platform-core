import { Feedback as BaseFeedback } from "@haivivi/pal-sdk-ts-fetch";

import { Feedback } from "./type";

export const toFeedback = (feedback: BaseFeedback): Feedback => {
  return {
    id: feedback.id,
    type: feedback.type,
    uid: feedback.uid,
    content: feedback.content,
    createAt: feedback.createAt,
    updateAt: feedback.updateAt,
  };
};
