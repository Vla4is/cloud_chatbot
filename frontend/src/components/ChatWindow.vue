<script setup>
import { ref, nextTick } from 'vue';
import { streamChat } from '../api.js';

const props = defineProps({
  character: {
    type: Object,
    required: true,
  },
  messages: {
    type: Array,
    required: true,
  },
});

const emit = defineEmits(['change-character']);

const draft = ref('');
const isStreaming = ref(false);
const messagesEl = ref(null);

function scrollToBottom() {
  nextTick(() => {
    messagesEl.value?.scrollTo({ top: messagesEl.value.scrollHeight });
  });
}

async function send() {
  const text = draft.value.trim();
  if (!text || isStreaming.value) return;

  props.messages.push({ role: 'user', content: text });
  draft.value = '';
  scrollToBottom();

  const historyForRequest = props.messages.map((m) => ({ role: m.role, content: m.content }));

  props.messages.push({ role: 'assistant', content: '' });
  const assistantMessage = props.messages[props.messages.length - 1];
  isStreaming.value = true;

  await streamChat({
    characterId: props.character.id,
    messages: historyForRequest,
    onDelta: (delta) => {
      assistantMessage.content += delta;
      scrollToBottom();
    },
    onDone: () => {
      isStreaming.value = false;
    },
    onError: (err) => {
      assistantMessage.content = `⚠️ ${err.message}`;
      isStreaming.value = false;
    },
  });
}

function clearChat() {
  if (props.messages.length === 0) return;
  if (!confirm('Clear this conversation? This cannot be undone.')) return;
  props.messages.splice(0, props.messages.length);
}
</script>

<template>
  <div class="chat">
    <header class="chat-header">
      <img :src="character.avatar" :alt="character.name" class="avatar" />
      <div class="header-text">
        <div class="name">{{ character.name }}</div>
        <div class="description">{{ character.description }}</div>
      </div>
      <button class="clear-btn" @click="clearChat">Clear chat</button>
      <button class="change-btn" @click="emit('change-character')">Change character</button>
    </header>

    <div ref="messagesEl" class="messages">
      <div
        v-for="(message, i) in messages"
        :key="i"
        class="message"
        :class="message.role"
      >
        <div class="bubble">{{ message.content || '…' }}</div>
      </div>
    </div>

    <form class="composer" @submit.prevent="send">
      <input
        v-model="draft"
        type="text"
        placeholder="Type a message…"
        :disabled="isStreaming"
        autofocus
      />
      <button type="submit" :disabled="isStreaming || !draft.trim()">Send</button>
    </form>
  </div>
</template>

<style scoped>
.chat {
  max-width: 720px;
  margin: 0 auto;
  height: 100vh;
  display: flex;
  flex-direction: column;
}

.chat-header {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 1rem;
  border-bottom: 1px solid #ddd;
}

.chat-header .avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
}

.header-text {
  flex: 1;
  text-align: left;
}

.header-text .name {
  font-weight: 600;
}

.header-text .description {
  font-size: 0.8rem;
  color: #666;
}

.change-btn,
.clear-btn {
  font-size: 0.8rem;
  padding: 0.4rem 0.75rem;
  border-radius: 8px;
  border: 1px solid #ccc;
  background: #fff;
  cursor: pointer;
}

.clear-btn {
  color: #b91c1c;
  border-color: #f3c6c6;
}

.clear-btn:hover {
  background: #fef2f2;
}

.messages {
  flex: 1;
  overflow-y: auto;
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}

.message {
  display: flex;
}

.message.user {
  justify-content: flex-end;
}

.message.assistant {
  justify-content: flex-start;
}

.bubble {
  max-width: 75%;
  padding: 0.6rem 0.9rem;
  border-radius: 14px;
  white-space: pre-wrap;
  text-align: left;
}

.message.user .bubble {
  background: #2563eb;
  color: #fff;
}

.message.assistant .bubble {
  background: #f1f1f1;
  color: #222;
}

.composer {
  display: flex;
  gap: 0.5rem;
  padding: 1rem;
  border-top: 1px solid #ddd;
}

.composer input {
  flex: 1;
  padding: 0.6rem 0.8rem;
  border-radius: 8px;
  border: 1px solid #ccc;
  font: inherit;
}

.composer button {
  padding: 0.6rem 1.1rem;
  border-radius: 8px;
  border: none;
  background: #2563eb;
  color: #fff;
  cursor: pointer;
}

.composer button:disabled {
  background: #93b4ec;
  cursor: not-allowed;
}
</style>
