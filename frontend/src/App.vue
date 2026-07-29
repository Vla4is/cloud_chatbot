<script setup>
import { ref, reactive, watch, onMounted } from 'vue';
import CharacterPicker from './components/CharacterPicker.vue';
import ChatWindow from './components/ChatWindow.vue';
import { fetchCharacters } from './api.js';

const STORAGE_KEY = 'chatConversations';

const characters = ref([]);
const selectedCharacter = ref(null);
const pickerOpen = ref(false);
const loadError = ref('');

let storedConversations = {};
try {
  storedConversations = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || '{}');
} catch {
  storedConversations = {};
}
const conversations = reactive(storedConversations);

watch(
  conversations,
  () => {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(conversations));
  },
  { deep: true }
);

function messagesFor(characterId) {
  if (!conversations[characterId]) conversations[characterId] = [];
  return conversations[characterId];
}

onMounted(async () => {
  try {
    characters.value = await fetchCharacters();
    selectedCharacter.value = characters.value[0] ?? null;
  } catch (err) {
    loadError.value = 'Could not load characters from the backend.';
  }
});

function selectCharacter(character) {
  selectedCharacter.value = character;
  pickerOpen.value = false;
}

function openPicker() {
  pickerOpen.value = true;
}

function closePicker() {
  pickerOpen.value = false;
}
</script>

<template>
  <main v-if="loadError" class="error">{{ loadError }}</main>
  <CharacterPicker
    v-else-if="pickerOpen"
    :characters="characters"
    :can-close="!!selectedCharacter"
    @select="selectCharacter"
    @close="closePicker"
  />
  <ChatWindow
    v-else-if="selectedCharacter"
    :character="selectedCharacter"
    :messages="messagesFor(selectedCharacter.id)"
    @change-character="openPicker"
  />
</template>

<style scoped>
.error {
  text-align: center;
  margin-top: 3rem;
  color: #b91c1c;
}
</style>
