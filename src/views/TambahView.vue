<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useNotesStore } from '@/stores/notes';

const router = useRouter();
const notesStore = useNotesStore();

const title = ref(''); // Large title input prop
const content = ref('');

const saveNote = async () => {
    if (!title.value.trim() && !content.value.trim()) return;
    
    await notesStore.addNote({
        title: title.value,
        content: content.value
    });
    
    router.push('/home');
};

const cancel = () => {
    router.push('/home');
};
</script>

<template>
    <div class="min-h-screen bg-[var(--color-bg)] flex flex-col font-sans transition-colors duration-300">
        <!-- Top Nav -->
        <div class="px-6 py-4 flex justify-between items-center bg-[var(--color-surface)]/80 backdrop-blur-md sticky top-0 z-30 border-b border-[var(--color-border)]">
            <button @click="cancel" class="p-2 -ml-2 rounded-full hover:bg-[var(--color-bg)] transition-colors text-[var(--color-text-primary)]">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-6 h-6">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
                </svg>
            </button>
            <div class="flex items-center gap-4">
                 <button 
                    @click="saveNote" 
                    class="text-[var(--color-primary)] font-semibold text-base hover:text-[#3a5bd9] transition-colors"
                >
                    Save
                </button>
            </div>
        </div>

        <div class="flex-1 max-w-3xl mx-auto w-full p-6 pb-24">
            <!-- Title Input -->
            <input 
                type="text" 
                v-model="title"
                placeholder="Title"
                class="w-full text-4xl font-bold bg-transparent border-none outline-none placeholder-[var(--color-text-secondary)] text-[var(--color-text-primary)] mb-6"
            >
            
            <div class="w-full h-px bg-[var(--color-border)] mb-6"></div>

            <!-- Editor Container -->
            <div class="quill-wrapper min-h-[50vh]">
                 <QuillEditor 
                    theme="snow" 
                    v-model:content="content" 
                    contentType="html" 
                    toolbar="minimal" 
                    placeholder="Start typing..."
                />
            </div>
        </div>

        <!-- Bottom Toolbar (simulated) -->
        <div class="fixed bottom-0 left-0 w-full bg-[var(--color-surface)] border-t border-[var(--color-border)] p-4 flex justify-between items-center px-8 pb-8 z-20">
             <div class="flex gap-6 text-[var(--color-text-secondary)]">
                 <button class="hover:text-[var(--color-text-primary)] transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-6 h-6">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                    </svg>
                 </button>
                 <button class="hover:text-[var(--color-text-primary)] transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-6 h-6">
                        <path stroke-linecap="round" stroke-linejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H3.75A1.5 1.5 0 0 0 2.25 6v12a1.5 1.5 0 0 0 1.5 1.5Zm10.5-11.25h.008v.008h-.008V8.25Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />
                    </svg>
                 </button>
                 <button class="hover:text-[var(--color-text-primary)] transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-6 h-6">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M9.53 16.122a3 3 0 0 0-5.78 1.128 2.25 2.25 0 0 1-2.4 2.245 4.5 4.5 0 0 0 8.4-2.245c0-.399-.078-.78-.22-1.128Zm0 0a15.998 15.998 0 0 0 3.388-1.62m-5.043-.025a15.994 15.994 0 0 1 1.622-3.395m3.42 3.42a15.995 15.995 0 0 0 4.764-4.648l3.876-5.814a1.151 1.151 0 0 0-1.597-1.597L14.146 6.32a16.084 16.084 0 0 0-4.649 4.763m3.42 3.42a6.776 6.776 0 0 0-3.42-3.42" />
                    </svg>
                 </button>
             </div>
             <div class="text-xs text-[var(--color-text-secondary)] font-medium">Synced</div>
        </div>
    </div>
</template>

<style>
/* Quill Clean Theme Overrides interact with scoped if not global, but here standard style block */
.quill-wrapper .ql-toolbar {
    border: none !important;
    padding: 0 0 20px 0 !important;
}
.quill-wrapper .ql-container {
    border: none !important;
    font-family: 'Inter', sans-serif;
    font-size: 1.1rem;
    color: var(--color-text-secondary); /* Dynamic color */
}
.quill-wrapper .ql-editor {
    padding: 0 !important;
    line-height: 1.8;
}
.quill-wrapper .ql-editor.ql-blank::before {
    font-style: normal;
    color: var(--color-text-secondary);
    opacity: 0.5;
    left: 0;
}
/* Ensure strokes stroke properties in dark mode if SVG icons are present in editor, though usually they are text */
</style>
