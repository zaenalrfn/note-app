<script setup lang="ts">
import { ref, watch } from 'vue';

const props = defineProps({
    isOpen: Boolean,
    note: Object,
});

const emit = defineEmits(['close', 'save']);

const title = ref('');
const content = ref('');

// Watch for note prop changes to pre-fill data
watch(() => props.note, (newNote) => {
    if (newNote) {
        title.value = newNote.title || '';
        content.value = newNote.content || '';
    } else {
        title.value = '';
        content.value = '';
    }
}, { immediate: true });

const save = () => {
    // We emit the data to HomeView, which calls the store
    // Alternatively, we could call the store here directly.
    // The previous implementation emitted 'save', HomeView handled it.
    // Let's stick to that pattern for consistency with the HomeView logic I just wrote.
    emit('save', { title: title.value, content: content.value });
};

const close = () => {
    emit('close');
};
</script>

<template>
    <div v-if="isOpen" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 transition-all">
        <div class="bg-[var(--color-surface)] rounded-[24px] shadow-2xl w-full max-w-3xl overflow-hidden flex flex-col h-[85vh] transform transition-all border border-[var(--color-card-border)]">
            <!-- Top Nav -->
            <div class="px-6 py-4 flex justify-between items-center border-b border-[var(--color-border)]">
                <button @click="close" class="p-2 -ml-2 rounded-full hover:bg-[var(--color-bg)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-6 h-6">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M6 18 18 6M6 6l12 12" />
                    </svg>
                </button>
                <div class="flex items-center gap-4">
                     <button 
                        @click="save" 
                        class="px-4 py-1.5 bg-[var(--color-primary)] text-white rounded-full font-medium text-sm hover:bg-[#3a5bd9] shadow-md shadow-blue-500/20 transition-all"
                    >
                        Save Changes
                    </button>
                </div>
            </div>
            
            <div class="flex-1 overflow-y-auto p-8">
                 <!-- Title Input -->
                <input 
                    type="text" 
                    v-model="title"
                    placeholder="Title"
                    class="w-full text-3xl font-bold bg-transparent border-none outline-none placeholder-[var(--color-text-secondary)] text-[var(--color-text-primary)] mb-6"
                >
                
                <div class="w-full h-px bg-[var(--color-border)] mb-6"></div>

                <!-- Quill Editor -->
                <div class="quill-wrapper">
                    <QuillEditor 
                        theme="snow" 
                        v-model:content="content"
                        contentType="html"
                        toolbar="minimal"
                        placeholder="Edit your thoughts..."
                    />
                </div>
            </div>
        </div>
    </div>
</template>

<style scoped>
.quill-wrapper :deep(.ql-editor) {
    min-height: 300px;
    font-size: 1.05rem;
}
</style>
