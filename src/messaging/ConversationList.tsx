import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "../contexts/AuthContext";
import { isBlocked } from "../utils/safetyActions";

interface Conversation {
  id: string;
  otherUserId: string;
  lastMessage: string;
  otherUserName: string;
  otherUserAvatar?: string;
}

export const ConversationList: React.FC<{ activeUserId?: string }> = ({ activeUserId }) => {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchConversations() {
      if (!user?.id) {
        setLoading(false);
        return;
      }

      // Fetch distinct conversation_id from messages where sender_id = user.id
      // Assume conversation_id is the other user id
      const { data: msgData } = await supabase
        .from('messages')
        .select('conversation_id')
        .eq('sender_id', user.id);

      if (msgData) {
        // Unique conversation IDs where the current user has sent messages
        const uniqueConvoIds = [...new Set(msgData.map((d: any) => d.conversation_id))] as string[];

        const convs: Conversation[] = [];
        for (const convoId of uniqueConvoIds) {
          // Fetch last two messages in the conversation to infer the other participant
          const { data: lastTwo } = await supabase
            .from('messages')
            .select('sender_id, content')
            .eq('conversation_id', convoId)
            .order('created_at', { ascending: false })
            .limit(2);

          if (!lastTwo || lastTwo.length === 0) continue;

          // Try to find a sender that's not the current user
          let otherUserId = lastTwo.find((m: any) => m.sender_id !== user.id)?.sender_id;
          // Fallback: if not found, use the most recent sender (could be self if only you have messages)
          if (!otherUserId) otherUserId = lastTwo[0].sender_id;

          // Exclude blocked users
          const blocked = await isBlocked(user.id, otherUserId);
          if (blocked) continue;

          const lastMessage = lastTwo[0].content || 'No messages yet';

          // Get other user profile if available
          const { data: profileData } = await supabase
            .from('profiles')
            .select('name, photo_url')
            .eq('id', otherUserId)
            .maybeSingle();

          const otherUserName = profileData?.name || 'Conversation';
          const otherUserAvatar = profileData?.photo_url;

          convs.push({
            id: convoId,
            otherUserId,
            lastMessage,
            otherUserName,
            otherUserAvatar
          });
        }

        setConversations(convs);
      }

      setLoading(false);
    }

    fetchConversations();
  }, [user?.id]);

  if (loading) {
    return <div>Loading conversations...</div>;
  }

  if (conversations.length === 0) {
    return <div>No conversations yet.</div>;
  }

  return (
    <div>
      <h2>Conversations</h2>
      <ul>
        {conversations.map((conv) => {
          const isActive = activeUserId && activeUserId === conv.otherUserId;
          return (
            <li key={conv.otherUserId} onClick={() => navigate(`/messages?userId=${conv.otherUserId}`)} style={{ cursor: 'pointer', marginBottom: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', background: isActive ? '#eef7ff' : undefined, padding: isActive ? '8px' : undefined, borderRadius: isActive ? 8 : undefined }}>
                {conv.otherUserAvatar ? (
                  <img src={conv.otherUserAvatar} alt={conv.otherUserName} style={{ width: 40, height: 40, borderRadius: '50%', marginRight: 10 }} />
                ) : (
                  <div style={{ width: 40, height: 40, borderRadius: '50%', background: '#ccc', marginRight: 10 }} />
                )}
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 'bold' }}>{conv.otherUserName}{isActive ? ' (active)' : ''}</div>
                  <div style={{ fontSize: 12, color: '#666' }}>{conv.lastMessage}</div>
                </div>
                {isActive && <div style={{ marginLeft: 8, fontSize: 12, color: '#1976d2' }}>Open</div>}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
};