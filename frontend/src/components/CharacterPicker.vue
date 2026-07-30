<script setup>
defineProps({
  characters: {
    type: Array,
    required: true,
  },
  canClose: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(['select', 'close']);
</script>

<template>
  <div class="picker">
    <button v-if="canClose" class="close-btn" aria-label="Close" @click="emit('close')">
      ✕
    </button>
    <h1>Choose a character</h1>
    <div class="picker-grid">
      <button
        v-for="character in characters"
        :key="character.id"
        class="character-card"
        @click="emit('select', character)"
      >
        <img :src="character.avatar" :alt="character.name" class="avatar" />
        <div class="name">{{ character.name }}</div>
        <div class="description">{{ character.description }}</div>
      </button>
    </div>
  </div>
</template>

<style scoped>
.picker {
  position: relative;
  max-width: 720px;
  margin: 0 auto;
  height: 100%;
  overflow-y: auto;
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;
  padding: 2rem 1rem;
  text-align: center;
}

.close-btn {
  position: absolute;
  top: 1.25rem;
  right: 1rem;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: 1px solid #ddd;
  background: #fff;
  cursor: pointer;
  font-size: 0.9rem;
  line-height: 1;
  color: #444;
}

.close-btn:hover {
  background: #f3f4f6;
}

.picker-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 1rem;
  margin-top: 1.5rem;
}

.character-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  padding: 1.25rem 1rem;
  border: 1px solid #ddd;
  border-radius: 12px;
  background: #fff;
  cursor: pointer;
  font: inherit;
  text-align: center;
  transition: box-shadow 0.15s, transform 0.15s;
}

.character-card:hover {
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.avatar {
  width: 64px;
  height: 64px;
  border-radius: 50%;
}

.name {
  font-weight: 600;
}

.description {
  font-size: 0.85rem;
  color: #666;
}
</style>
