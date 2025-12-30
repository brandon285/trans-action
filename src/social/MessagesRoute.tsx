import { useSearchParams } from "react-router-dom";
import { MessagesView } from "./MessagesView";
import { ConversationList } from "@/messaging";

export default function MessagesRoute() {
  const [searchParams] = useSearchParams();
  const userId = searchParams.get("userId") || "";

  // If no conversation selected, show the conversation list
  if (!userId) {
    return (
      <div style={{ padding: 24 }}>
        <ConversationList />
      </div>
    );
  }

  // Map partner userId to conversation id (1:1 convs use partner id as convo id)
  const conversationId = userId;
  return (
    <div style={{ display: 'flex', gap: 16, padding: 16 }}>
      <div style={{ width: 320 }}>
        <ConversationList activeUserId={userId} />
      </div>
      <div style={{ flex: 1 }}>
        <MessagesView conversationId={conversationId} userId={userId} />
      </div>
    </div>
  );
}
