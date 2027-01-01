
import API_URL from "../api/api";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

export default function Messages() {
  const token =
    localStorage.getItem("token") ||
    sessionStorage.getItem("token");

  const [user, setUser] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [messageText, setMessageText] = useState("");
  const [loading, setLoading] = useState(true);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const headers = {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };

  const loadConversations = async () => {
    const response = await fetch(`${API_URL}/messages`, {
      headers,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to load conversations");
    }

    setConversations(data.data || []);
    return data.data || [];
  };

  useEffect(() => {
    const loadPage = async () => {
      try {
        if (!token) {
          throw new Error("Please log in to access your messages.");
        }

        const response = await fetch(`${API_URL}/auth/me`, {
          headers,
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load account");
        }

        setUser(data.user);

        if (!["tenant", "landlord"].includes(data.user.role)) {
          throw new Error("Messaging is available to tenants and landlords.");
        }

        const items = await loadConversations();

        if (items.length > 0) {
          setSelectedId(items[0].id);
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadPage();
  }, []);

  useEffect(() => {
    if (!selectedId || !token) {
      setMessages([]);
      return;
    }

    let cancelled = false;

    const loadMessages = async () => {
      try {
        setMessagesLoading(true);
        setError("");

        const response = await fetch(
          `${API_URL}/messages/${selectedId}`,
          { headers }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load messages");
        }

        if (cancelled) return;

        setMessages(data.data || []);

        await fetch(`${API_URL}/messages/${selectedId}/read`, {
          method: "PATCH",
          headers,
        });

        if (!cancelled) {
          await loadConversations();
        }
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setMessagesLoading(false);
      }
    };

    loadMessages();

    return () => {
      cancelled = true;
    };
  }, [selectedId]);

  const sendMessage = async (event) => {
    event.preventDefault();

    const text = messageText.trim();

    if (!text || !selectedId || sending) return;

    try {
      setSending(true);
      setError("");

      const response = await fetch(
        `${API_URL}/messages/${selectedId}/messages`,
        {
          method: "POST",
          headers,
          body: JSON.stringify({ message_text: text }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to send message");
      }

      setMessageText("");

      const messagesResponse = await fetch(
        `${API_URL}/messages/${selectedId}`,
        { headers }
      );

      const messagesData = await messagesResponse.json();

      if (!messagesResponse.ok) {
        throw new Error(messagesData.message || "Unable to refresh messages");
      }

      setMessages(messagesData.data || []);
      await loadConversations();
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  };

  const selectedConversation = conversations.find(
    (conversation) => conversation.id === selectedId
  );

  const getOtherParticipant = (conversation) => {
    if (!user) return "";

    return Number(user.id) === Number(conversation.tenant_id)
      ? conversation.landlord_name
      : conversation.tenant_name;
  };

  const formatDate = (date) =>
    new Date(date).toLocaleString([], {
      dateStyle: "medium",
      timeStyle: "short",
    });

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#F7F5ED]">
        <p className="font-medium text-[#315E4B]">
          Loading your messages...
        </p>
      </div>
    );
  }

  if (error && !user) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#F7F5ED] px-5">
        <div className="rounded-2xl bg-white p-8 text-center shadow-sm">
          <p className="text-red-600">{error}</p>
          <Link
            to="/"
            className="mt-5 inline-block rounded-xl bg-[#173F35] px-6 py-3 font-semibold text-white"
          >
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <section className="min-h-screen bg-[#F7F5ED] px-4 py-8 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-7xl">
        <header className="mb-7">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#557665]">
            Smart Rent
          </p>

          <h1 className="mt-2 text-3xl font-bold text-[#173F35] sm:text-4xl">
            Messages
          </h1>

          <p className="mt-2 text-[#748176]">
            Communicate directly with tenants and landlords.
          </p>
        </header>

        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="grid min-h-[600px] overflow-hidden rounded-3xl border border-[#E4E7DC] bg-white shadow-sm md:grid-cols-[320px_1fr]">
          {/* Conversation list */}
          <aside className="border-b border-[#E4E7DC] md:border-b-0 md:border-r">
            <div className="border-b border-[#E4E7DC] p-5">
              <h2 className="text-lg font-bold text-[#173F35]">
                Your Conversations
              </h2>
              <p className="mt-1 text-sm text-[#879087]">
                {conversations.length} conversations
              </p>
            </div>

            {conversations.length === 0 ? (
              <div className="p-6 text-center">
                <p className="font-semibold text-[#315E4B]">
                  No conversations yet
                </p>
                <p className="mt-2 text-sm leading-6 text-[#879087]">
                  Open a property and contact its landlord to start a conversation.
                </p>
                <Link
                  to="/properties"
                  className="mt-5 inline-block rounded-xl bg-[#173F35] px-5 py-3 text-sm font-semibold text-white hover:bg-[#315E4B]"
                >
                  Explore Properties
                </Link>
              </div>
            ) : (
              <div className="max-h-[520px] overflow-y-auto">
                {conversations.map((conversation) => (
                  <button
                    key={conversation.id}
                    type="button"
                    onClick={() => setSelectedId(conversation.id)}
                    className={`w-full border-b border-[#EDF0E9] p-5 text-left transition hover:bg-[#F7F8F2] ${
                      selectedId === conversation.id
                        ? "bg-[#EAF0E7]"
                        : "bg-white"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate font-bold text-[#173F35]">
                          {getOtherParticipant(conversation)}
                        </p>
                        <p className="mt-1 truncate text-sm text-[#748176]">
                          {conversation.property_title}
                        </p>
                      </div>

                      {conversation.unread_count > 0 && (
                        <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-[#173F35] px-2 text-xs font-bold text-white">
                          {conversation.unread_count}
                        </span>
                      )}
                    </div>

                    <p className="mt-3 truncate text-sm text-[#879087]">
                      {conversation.last_message || "No messages yet"}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </aside>

          {/* Message area */}
          <main className="flex min-w-0 flex-col">
            {selectedConversation ? (
              <>
                <header className="border-b border-[#E4E7DC] p-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#879087]">
                    Property Conversation
                  </p>
                  <h2 className="mt-1 text-lg font-bold text-[#173F35]">
                    {selectedConversation.property_title}
                  </h2>
                  <p className="mt-1 text-sm text-[#748176]">
                    Conversation with {getOtherParticipant(selectedConversation)}
                  </p>
                </header>

                <div className="flex-1 space-y-4 overflow-y-auto bg-[#FAFAF6] p-5 sm:p-7">
                  {messagesLoading ? (
                    <p className="text-center text-sm text-[#748176]">
                      Loading messages...
                    </p>
                  ) : messages.length === 0 ? (
                    <div className="flex h-full min-h-48 items-center justify-center text-center">
                      <div>
                        <h3 className="font-bold text-[#173F35]">
                          Start the conversation
                        </h3>
                        <p className="mt-2 text-sm text-[#879087]">
                          Send your first message below.
                        </p>
                      </div>
                    </div>
                  ) : (
                    messages.map((message) => {
                      const isMine =
                        Number(message.sender_id) === Number(user.id);

                      return (
                        <div
                          key={message.id}
                          className={`flex ${isMine ? "justify-end" : "justify-start"}`}
                        >
                          <div
                            className={`max-w-[85%] rounded-2xl px-4 py-3 shadow-sm sm:max-w-[70%] ${
                              isMine
                                ? "rounded-br-sm bg-[#173F35] text-white"
                                : "rounded-bl-sm border border-[#E4E7DC] bg-white text-[#173F35]"
                            }`}
                          >
                            <p className="mb-1 text-xs font-semibold opacity-75">
                              {isMine ? "You" : message.sender_name}
                            </p>

                            <p className="whitespace-pre-wrap break-words text-sm leading-6">
                              {message.message_text}
                            </p>

                            <p className="mt-2 text-right text-[10px] opacity-65">
                              {formatDate(message.created_at)}
                            </p>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                <form
                  onSubmit={sendMessage}
                  className="flex gap-3 border-t border-[#E4E7DC] bg-white p-4 sm:p-5"
                >
                  <input
                    type="text"
                    value={messageText}
                    onChange={(event) => setMessageText(event.target.value)}
                    maxLength={5000}
                    placeholder="Write your message..."
                    className="min-w-0 flex-1 rounded-xl border border-[#DDE3D8] bg-[#FAFAF6] px-4 py-3 text-sm text-[#173F35] outline-none focus:border-[#315E4B] focus:ring-2 focus:ring-[#E5EBDD]"
                  />

                  <button
                    type="submit"
                    disabled={!messageText.trim() || sending}
                    className="rounded-xl bg-[#173F35] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#315E4B] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {sending ? "Sending..." : "Send"}
                  </button>
                </form>
              </>
            ) : (
              <div className="flex flex-1 items-center justify-center p-8 text-center">
                <div>
                  <h2 className="text-xl font-bold text-[#173F35]">
                    Select a conversation
                  </h2>
                  <p className="mt-2 text-sm text-[#879087]">
                    Choose a conversation to view its messages.
                  </p>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>
    </section>
  );
}
