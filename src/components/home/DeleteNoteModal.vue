<script setup lang="ts">
const props = defineProps({
    isOpen: Boolean
});

const emit = defineEmits(['close', 'confirm']);

const close = () => emit('close');
const confirm = () => emit('confirm');
</script>

<template>
    <div v-if="isOpen" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
        <div class="bg-[var(--color-surface)] rounded-2xl shadow-xl w-full max-w-sm p-6 transform transition-all scale-100 border border-[var(--color-card-border)]">
            <h3 class="text-lg font-bold text-[var(--color-text-primary)] mb-2">Delete Note?</h3>
            <p class="text-[var(--color-text-secondary)] mb-6">This action cannot be undone.</p>
            
            <div class="flex gap-3 justify-end">
                <button 
                    @click="close" 
                    class="px-5 py-2 rounded-lg font-medium text-[var(--color-text-primary)] bg-[var(--color-bg)] hover:bg-[var(--color-border)] transition-colors"
                >
                    Cancel
                </button>
                <button 
                    @click="confirm" 
                    class="px-5 py-2 rounded-lg font-medium text-white bg-red-500 hover:bg-red-600 shadow-md transition-colors"
                >
                    Delete
                </button>
            </div>
        </div>
    </div>
</template>
